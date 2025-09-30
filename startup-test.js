#!/usr/bin/env node

// EduCloud ERP Startup Test
const fs = require('fs');
const path = require('path');
const http = require('http');

class StartupTest {
    constructor() {
        this.results = [];
        this.port = process.env.PORT || 3000;
        this.baseURL = `http://localhost:${this.port}`;
    }

    async runStartupTests() {
        console.log('🚀 EduCloud ERP - Startup Connectivity Test');
        console.log('=' .repeat(50));
        console.log(`Testing server at: ${this.baseURL}`);
        console.log('=' .repeat(50));

        // Test 1: Check if server is running
        await this.testServerStatus();

        // Test 2: Verify file structure
        await this.testFileStructure();

        // Test 3: Test static file serving
        await this.testStaticFiles();

        // Test 4: Test API endpoints
        await this.testAPIEndpoints();

        // Test 5: Test authentication flow
        await this.testAuthenticationFlow();

        // Generate final report
        this.generateStartupReport();
    }

    async testServerStatus() {
        console.log('\n🌐 Testing Server Status...');
        
        try {
            const response = await this.makeRequest('GET', '/');
            if (response.statusCode === 200) {
                console.log('✅ Server is running and responding');
                this.addResult('server_status', 'PASS', 'Server responding on port ' + this.port);
            } else {
                throw new Error(`Server returned status ${response.statusCode}`);
            }
        } catch (error) {
            console.log('❌ Server not responding:', error.message);
            this.addResult('server_status', 'FAIL', error.message);
            console.log('\n💡 To start the server, run: npm start');
            process.exit(1);
        }
    }

    async testFileStructure() {
        console.log('\n📁 Testing File Structure...');
        
        const requiredFiles = [
            'server.js',
            'package.json',
            'routes/auth.js',
            'routes/admission.js',
            'routes/fees.js',
            'routes/hostel.js',
            'routes/library.js',
            'routes/admin.js',
            'middleware/auth.js',
            'public/index.html',
            'public/login.html',
            'public/dashboard.html',
            'public/css/styles.css',
            'public/js/main.js',
            'public/js/auth.js'
        ];

        let missingFiles = [];

        for (const file of requiredFiles) {
            if (fs.existsSync(file)) {
                console.log(`✅ ${file}`);
                this.addResult(`file_${file.replace(/[\/\.]/g, '_')}`, 'PASS', 'File exists');
            } else {
                console.log(`❌ ${file} - MISSING`);
                this.addResult(`file_${file.replace(/[\/\.]/g, '_')}`, 'FAIL', 'File missing');
                missingFiles.push(file);
            }
        }

        if (missingFiles.length > 0) {
            console.log(`\n⚠️  Missing ${missingFiles.length} required files`);
        } else {
            console.log('\n✅ All required files present');
        }
    }

    async testStaticFiles() {
        console.log('\n📄 Testing Static File Serving...');
        
        const staticFiles = [
            '/css/styles.css',
            '/css/components.css',
            '/js/main.js',
            '/js/auth.js',
            '/js/connectivity.js'
        ];

        for (const file of staticFiles) {
            try {
                const response = await this.makeRequest('GET', file);
                if (response.statusCode === 200) {
                    console.log(`✅ ${file} - Served correctly`);
                    this.addResult(`static_${file.replace(/[\/\.]/g, '_')}`, 'PASS', 'File served');
                } else {
                    throw new Error(`Status ${response.statusCode}`);
                }
            } catch (error) {
                console.log(`❌ ${file} - ${error.message}`);
                this.addResult(`static_${file.replace(/[\/\.]/g, '_')}`, 'FAIL', error.message);
            }
        }
    }

    async testAPIEndpoints() {
        console.log('\n🔌 Testing API Endpoints...');
        
        // Test public endpoints (no auth required)
        const publicEndpoints = [
            { path: '/api/auth/login', method: 'POST', name: 'Login Endpoint' }
        ];

        for (const endpoint of publicEndpoints) {
            try {
                // For login endpoint, we expect a 400 (bad request) without data, which means it's working
                const response = await this.makeRequest(endpoint.method, endpoint.path);
                if (response.statusCode === 400 || response.statusCode === 200) {
                    console.log(`✅ ${endpoint.name} - Accessible`);
                    this.addResult(`api_${endpoint.name.toLowerCase().replace(' ', '_')}`, 'PASS', 'Endpoint accessible');
                } else {
                    console.log(`⚠️  ${endpoint.name} - Unexpected status ${response.statusCode}`);
                    this.addResult(`api_${endpoint.name.toLowerCase().replace(' ', '_')}`, 'WARN', `Status ${response.statusCode}`);
                }
            } catch (error) {
                console.log(`❌ ${endpoint.name} - ${error.message}`);
                this.addResult(`api_${endpoint.name.toLowerCase().replace(' ', '_')}`, 'FAIL', error.message);
            }
        }
    }

    async testAuthenticationFlow() {
        console.log('\n🔐 Testing Authentication Flow...');
        
        const testUser = {
            username: 'admin123',
            password: 'password',
            role: 'admin'
        };

        try {
            const response = await this.makeRequest('POST', '/api/auth/login', testUser);
            
            if (response.statusCode === 200) {
                const data = JSON.parse(response.data);
                if (data.token) {
                    console.log('✅ Authentication flow working');
                    this.addResult('auth_flow', 'PASS', 'Login successful with token');
                    
                    // Test protected endpoint
                    await this.testProtectedEndpoint(data.token);
                } else {
                    throw new Error('No token in response');
                }
            } else {
                throw new Error(`Login failed with status ${response.statusCode}`);
            }
        } catch (error) {
            console.log('❌ Authentication flow failed:', error.message);
            this.addResult('auth_flow', 'FAIL', error.message);
        }
    }

    async testProtectedEndpoint(token) {
        try {
            const response = await this.makeRequest('GET', '/api/admin/dashboard', null, {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            });

            if (response.statusCode === 200) {
                console.log('✅ Protected endpoints working');
                this.addResult('protected_endpoints', 'PASS', 'Token authentication working');
            } else {
                throw new Error(`Protected endpoint returned status ${response.statusCode}`);
            }
        } catch (error) {
            console.log('❌ Protected endpoint test failed:', error.message);
            this.addResult('protected_endpoints', 'FAIL', error.message);
        }
    }

    makeRequest(method, path, data = null, headers = {}) {
        return new Promise((resolve, reject) => {
            const url = new URL(path, this.baseURL);
            const options = {
                hostname: url.hostname,
                port: url.port || this.port,
                path: url.pathname + url.search,
                method: method,
                headers: {
                    'User-Agent': 'ERP-Startup-Test',
                    ...headers
                },
                timeout: 5000
            };

            if (data) {
                const postData = JSON.stringify(data);
                options.headers['Content-Type'] = 'application/json';
                options.headers['Content-Length'] = Buffer.byteLength(postData);
            }

            const req = http.request(options, (res) => {
                let responseData = '';
                res.on('data', (chunk) => {
                    responseData += chunk;
                });
                res.on('end', () => {
                    resolve({
                        statusCode: res.statusCode,
                        headers: res.headers,
                        data: responseData
                    });
                });
            });

            req.on('error', (error) => {
                reject(error);
            });

            req.on('timeout', () => {
                req.destroy();
                reject(new Error('Request timeout'));
            });

            if (data) {
                req.write(JSON.stringify(data));
            }

            req.end();
        });
    }

    addResult(test, status, message) {
        this.results.push({ test, status, message, timestamp: new Date().toISOString() });
    }

    generateStartupReport() {
        const totalTests = this.results.length;
        const passedTests = this.results.filter(r => r.status === 'PASS').length;
        const failedTests = this.results.filter(r => r.status === 'FAIL').length;
        const warningTests = this.results.filter(r => r.status === 'WARN').length;
        
        console.log('\n📊 STARTUP TEST REPORT');
        console.log('=' .repeat(60));
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests} ✅`);
        console.log(`Failed: ${failedTests} ❌`);
        console.log(`Warnings: ${warningTests} ⚠️`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
        console.log('=' .repeat(60));

        if (failedTests > 0) {
            console.log('\n❌ FAILED TESTS:');
            this.results
                .filter(r => r.status === 'FAIL')
                .forEach(test => {
                    console.log(`- ${test.test}: ${test.message}`);
                });
        }

        if (warningTests > 0) {
            console.log('\n⚠️  WARNINGS:');
            this.results
                .filter(r => r.status === 'WARN')
                .forEach(test => {
                    console.log(`- ${test.test}: ${test.message}`);
                });
        }

        console.log('\n🎯 SYSTEM STATUS:');
        if (failedTests === 0) {
            console.log('🟢 All systems operational - Ready for use!');
            console.log(`\n🌐 Access your ERP system at: ${this.baseURL}`);
            console.log('👤 Demo credentials:');
            console.log('   Student: student123 / password');
            console.log('   Staff: staff123 / password');
            console.log('   Admin: admin123 / password');
        } else {
            console.log('🔴 System has issues - Please fix failed tests before use');
        }

        console.log('\n🚀 EduCloud ERP startup test completed!');
        
        // Save report to file
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                total: totalTests,
                passed: passedTests,
                failed: failedTests,
                warnings: warningTests,
                successRate: (passedTests / totalTests) * 100
            },
            results: this.results
        };

        fs.writeFileSync('startup-test-report.json', JSON.stringify(reportData, null, 2));
        console.log('📄 Detailed report saved to: startup-test-report.json');

        return reportData;
    }
}

// Run startup test
if (require.main === module) {
    const tester = new StartupTest();
    tester.runStartupTests().catch(console.error);
}

module.exports = StartupTest;