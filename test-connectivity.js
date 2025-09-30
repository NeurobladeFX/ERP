// EduCloud ERP Connectivity Test
const http = require('http');
const fs = require('fs');
const path = require('path');

class ERPConnectivityTest {
    constructor() {
        this.baseURL = 'http://localhost:3000';
        this.results = [];
        this.authTokens = {};
    }

    async runTests() {
        console.log('🚀 Starting EduCloud ERP Connectivity Tests...\n');
        
        // Test 1: Server Response
        await this.testServerResponse();
        
        // Test 2: Static Files
        await this.testStaticFiles();
        
        // Test 3: HTML Pages
        await this.testHTMLPages();
        
        // Test 4: Authentication
        await this.testAuthentication();
        
        // Test 5: API Endpoints
        await this.testAPIEndpoints();
        
        // Test 6: Frontend-Backend Integration
        await this.testIntegration();
        
        this.generateReport();
    }

    async testServerResponse() {
        console.log('🌐 Testing Server Response...');
        try {
            const response = await this.makeRequest('GET', '/');
            if (response.statusCode === 200) {
                console.log('✅ Server is running and responding');
                this.addResult('server_response', 'PASS', 'Server responding correctly');
            } else {
                throw new Error(`Server returned status ${response.statusCode}`);
            }
        } catch (error) {
            console.log('❌ Server not responding:', error.message);
            this.addResult('server_response', 'FAIL', error.message);
        }
    }

    async testStaticFiles() {
        console.log('📁 Testing Static Files...');
        const staticFiles = [
            '/css/styles.css',
            '/css/components.css', 
            '/css/animations.css',
            '/js/main.js',
            '/js/auth.js',
            '/js/dashboard.js',
            '/js/admission.js',
            '/js/fees.js',
            '/js/hostel.js',
            '/js/library.js',
            '/js/admin.js'
        ];

        for (const file of staticFiles) {
            try {
                const response = await this.makeRequest('GET', file);
                if (response.statusCode === 200) {
                    console.log(`✅ ${file} - OK`);
                    this.addResult(`static_${file.replace(/[\/\.]/g, '_')}`, 'PASS', 'File accessible');
                } else {
                    throw new Error(`Status ${response.statusCode}`);
                }
            } catch (error) {
                console.log(`❌ ${file} - FAIL: ${error.message}`);
                this.addResult(`static_${file.replace(/[\/\.]/g, '_')}`, 'FAIL', error.message);
            }
        }
    }

    async testHTMLPages() {
        console.log('🌍 Testing HTML Pages...');
        const pages = [
            { path: '/', name: 'Home Page' },
            { path: '/login', name: 'Login Page' },
            { path: '/dashboard', name: 'Dashboard' },
            { path: '/admission', name: 'Admission Page' },
            { path: '/fees', name: 'Fees Page' },
            { path: '/hostel', name: 'Hostel Page' },
            { path: '/library', name: 'Library Page' },
            { path: '/admin', name: 'Admin Page' }
        ];

        for (const page of pages) {
            try {
                const response = await this.makeRequest('GET', page.path);
                if (response.statusCode === 200 && response.data.includes('<!DOCTYPE html>')) {
                    console.log(`✅ ${page.name} - OK`);
                    this.addResult(`page_${page.name.toLowerCase().replace(' ', '_')}`, 'PASS', 'Page accessible');
                } else {
                    throw new Error('Invalid HTML response');
                }
            } catch (error) {
                console.log(`❌ ${page.name} - FAIL: ${error.message}`);
                this.addResult(`page_${page.name.toLowerCase().replace(' ', '_')}`, 'FAIL', error.message);
            }
        }
    }

    async testAuthentication() {
        console.log('🔐 Testing Authentication...');
        const testUsers = [
            { role: 'student', username: 'student123', password: 'password' },
            { role: 'staff', username: 'staff123', password: 'password' },
            { role: 'admin', username: 'admin123', password: 'password' }
        ];

        for (const user of testUsers) {
            try {
                const response = await this.makeRequest('POST', '/api/auth/login', {
                    username: user.username,
                    password: user.password,
                    role: user.role
                });

                if (response.statusCode === 200) {
                    const data = JSON.parse(response.data);
                    if (data.token) {
                        console.log(`✅ ${user.role} authentication - OK`);
                        this.authTokens[user.role] = data.token;
                        this.addResult(`auth_${user.role}`, 'PASS', 'Authentication successful');
                    } else {
                        throw new Error('No token received');
                    }
                } else {
                    throw new Error(`Status ${response.statusCode}`);
                }
            } catch (error) {
                console.log(`❌ ${user.role} authentication - FAIL: ${error.message}`);
                this.addResult(`auth_${user.role}`, 'FAIL', error.message);
            }
        }
    }

    async testAPIEndpoints() {
        console.log('🔌 Testing API Endpoints...');
        const endpoints = [
            { method: 'GET', path: '/api/admin/dashboard', role: 'admin', name: 'Admin Dashboard' },
            { method: 'GET', path: '/api/admin/students', role: 'admin', name: 'Get Students' },
            { method: 'GET', path: '/api/admission/applications', role: 'admin', name: 'Get Admissions' },
            { method: 'GET', path: '/api/fees/structure', role: 'student', name: 'Fee Structure' },
            { method: 'GET', path: '/api/hostel/rooms/available', role: 'student', name: 'Available Rooms' },
            { method: 'GET', path: '/api/library/books', role: 'student', name: 'Library Books' }
        ];

        for (const endpoint of endpoints) {
            try {
                const token = this.authTokens[endpoint.role];
                if (!token) {
                    throw new Error(`No auth token for ${endpoint.role}`);
                }

                const response = await this.makeRequest(endpoint.method, endpoint.path, null, {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                });

                if (response.statusCode === 200) {
                    console.log(`✅ ${endpoint.name} - OK`);
                    this.addResult(`api_${endpoint.name.toLowerCase().replace(/\s+/g, '_')}`, 'PASS', 'Endpoint accessible');
                } else {
                    throw new Error(`Status ${response.statusCode}`);
                }
            } catch (error) {
                console.log(`❌ ${endpoint.name} - FAIL: ${error.message}`);
                this.addResult(`api_${endpoint.name.toLowerCase().replace(/\s+/g, '_')}`, 'FAIL', error.message);
            }
        }
    }

    async testIntegration() {
        console.log('🔗 Testing Frontend-Backend Integration...');
        
        // Test CSS loading
        try {
            const cssResponse = await this.makeRequest('GET', '/css/styles.css');
            const jsResponse = await this.makeRequest('GET', '/js/main.js');
            
            if (cssResponse.statusCode === 200 && jsResponse.statusCode === 200) {
                console.log('✅ CSS and JS files loading correctly');
                this.addResult('integration_assets', 'PASS', 'Assets loading correctly');
            } else {
                throw new Error('Assets not loading');
            }
        } catch (error) {
            console.log('❌ Asset loading failed:', error.message);
            this.addResult('integration_assets', 'FAIL', error.message);
        }

        // Test API connectivity from frontend perspective
        try {
            const loginPage = await this.makeRequest('GET', '/login');
            if (loginPage.statusCode === 200 && loginPage.data.includes('auth.js')) {
                console.log('✅ Frontend-Backend connectivity established');
                this.addResult('integration_connectivity', 'PASS', 'Frontend can connect to backend');
            } else {
                throw new Error('Frontend-Backend connection issue');
            }
        } catch (error) {
            console.log('❌ Frontend-Backend connectivity failed:', error.message);
            this.addResult('integration_connectivity', 'FAIL', error.message);
        }
    }

    makeRequest(method, path, data = null, headers = {}) {
        return new Promise((resolve, reject) => {
            const url = new URL(path, this.baseURL);
            const options = {
                hostname: url.hostname,
                port: url.port || 3000,
                path: url.pathname + url.search,
                method: method,
                headers: {
                    'User-Agent': 'ERP-Connectivity-Test',
                    ...headers
                }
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

            if (data) {
                req.write(JSON.stringify(data));
            }

            req.end();
        });
    }

    addResult(test, status, message) {
        this.results.push({ test, status, message });
    }

    generateReport() {
        const totalTests = this.results.length;
        const passedTests = this.results.filter(r => r.status === 'PASS').length;
        const failedTests = totalTests - passedTests;
        
        console.log('\n📊 CONNECTIVITY TEST REPORT');
        console.log('=' .repeat(60));
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests} ✅`);
        console.log(`Failed: ${failedTests} ❌`);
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

        console.log('\n✅ PASSED TESTS:');
        this.results
            .filter(r => r.status === 'PASS')
            .forEach(test => {
                console.log(`- ${test.test}: ${test.message}`);
            });
        
        console.log('\n🎉 Connectivity test completed!');
        
        if (passedTests === totalTests) {
            console.log('🌟 All systems are connected and working perfectly!');
        } else {
            console.log('⚠️  Some issues found. Please check the failed tests above.');
        }

        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: (passedTests / totalTests) * 100,
            results: this.results
        };
    }
}

// Run the test
if (require.main === module) {
    const tester = new ERPConnectivityTest();
    tester.runTests().catch(console.error);
}

module.exports = ERPConnectivityTest;