// Connectivity Test Suite for EduCloud ERP
const axios = require('axios');

class ConnectivityTester {
    constructor(baseURL = 'http://localhost:3000') {
        this.baseURL = baseURL;
        this.authToken = null;
        this.testResults = [];
    }

    // Test authentication and get token
    async testAuthentication() {
        console.log('🔐 Testing Authentication...');
        
        const testCases = [
            { role: 'student', username: 'student123', password: 'password' },
            { role: 'staff', username: 'staff123', password: 'password' },
            { role: 'admin', username: 'admin123', password: 'password' }
        ];

        for (const testCase of testCases) {
            try {
                const response = await axios.post(`${this.baseURL}/api/auth/login`, testCase);
                
                if (response.status === 200 && response.data.token) {
                    console.log(`✅ ${testCase.role} login successful`);
                    
                    // Store admin token for further tests
                    if (testCase.role === 'admin') {
                        this.authToken = response.data.token;
                    }
                    
                    this.testResults.push({
                        test: `${testCase.role}_login`,
                        status: 'PASS',
                        message: 'Login successful'
                    });
                } else {
                    throw new Error('Invalid response format');
                }
            } catch (error) {
                console.log(`❌ ${testCase.role} login failed:`, error.message);
                this.testResults.push({
                    test: `${testCase.role}_login`,
                    status: 'FAIL',
                    message: error.message
                });
            }
        }
    }

    // Test API endpoints
    async testAPIEndpoints() {
        console.log('🌐 Testing API Endpoints...');
        
        const endpoints = [
            { method: 'GET', path: '/api/admin/dashboard', name: 'Admin Dashboard' },
            { method: 'GET', path: '/api/admin/students', name: 'Get Students' },
            { method: 'GET', path: '/api/admin/staff', name: 'Get Staff' },
            { method: 'GET', path: '/api/admission/applications', name: 'Get Admissions' },
            { method: 'GET', path: '/api/fees/structure', name: 'Fee Structure' },
            { method: 'GET', path: '/api/hostel/rooms/available', name: 'Available Rooms' },
            { method: 'GET', path: '/api/library/books', name: 'Library Books' }
        ];

        const headers = this.authToken ? {
            'Authorization': `Bearer ${this.authToken}`,
            'Content-Type': 'application/json'
        } : {};

        for (const endpoint of endpoints) {
            try {
                const response = await axios({
                    method: endpoint.method,
                    url: `${this.baseURL}${endpoint.path}`,
                    headers
                });

                if (response.status === 200) {
                    console.log(`✅ ${endpoint.name} - OK`);
                    this.testResults.push({
                        test: endpoint.name,
                        status: 'PASS',
                        message: 'Endpoint accessible'
                    });
                } else {
                    throw new Error(`Unexpected status: ${response.status}`);
                }
            } catch (error) {
                console.log(`❌ ${endpoint.name} - FAIL:`, error.response?.status || error.message);
                this.testResults.push({
                    test: endpoint.name,
                    status: 'FAIL',
                    message: error.response?.data?.message || error.message
                });
            }
        }
    }

    // Test static file serving
    async testStaticFiles() {
        console.log('📁 Testing Static Files...');
        
        const staticFiles = [
            '/css/styles.css',
            '/css/components.css',
            '/css/animations.css',
            '/js/main.js',
            '/js/auth.js',
            '/js/dashboard.js'
        ];

        for (const file of staticFiles) {
            try {
                const response = await axios.get(`${this.baseURL}${file}`);
                
                if (response.status === 200) {
                    console.log(`✅ ${file} - OK`);
                    this.testResults.push({
                        test: `static_${file.replace(/[\/\.]/g, '_')}`,
                        status: 'PASS',
                        message: 'File accessible'
                    });
                } else {
                    throw new Error(`Unexpected status: ${response.status}`);
                }
            } catch (error) {
                console.log(`❌ ${file} - FAIL:`, error.response?.status || error.message);
                this.testResults.push({
                    test: `static_${file.replace(/[\/\.]/g, '_')}`,
                    status: 'FAIL',
                    message: error.message
                });
            }
        }
    }

    // Test HTML pages
    async testHTMLPages() {
        console.log('🌍 Testing HTML Pages...');
        
        const pages = [
            '/',
            '/login',
            '/dashboard',
            '/admission',
            '/fees',
            '/hostel',
            '/library',
            '/admin'
        ];

        for (const page of pages) {
            try {
                const response = await axios.get(`${this.baseURL}${page}`);
                
                if (response.status === 200 && response.data.includes('<!DOCTYPE html>')) {
                    console.log(`✅ ${page} - OK`);
                    this.testResults.push({
                        test: `page_${page.replace('/', 'root') || 'root'}`,
                        status: 'PASS',
                        message: 'Page accessible'
                    });
                } else {
                    throw new Error('Invalid HTML response');
                }
            } catch (error) {
                console.log(`❌ ${page} - FAIL:`, error.response?.status || error.message);
                this.testResults.push({
                    test: `page_${page.replace('/', 'root') || 'root'}`,
                    status: 'FAIL',
                    message: error.message
                });
            }
        }
    }

    // Run all tests
    async runAllTests() {
        console.log('🚀 Starting EduCloud ERP Connectivity Tests...\n');
        
        await this.testAuthentication();
        console.log('');
        
        await this.testAPIEndpoints();
        console.log('');
        
        await this.testStaticFiles();
        console.log('');
        
        await this.testHTMLPages();
        console.log('');
        
        this.generateReport();
    }

    // Generate test report
    generateReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.status === 'PASS').length;
        const failedTests = totalTests - passedTests;
        
        console.log('📊 CONNECTIVITY TEST REPORT');
        console.log('=' .repeat(50));
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests} ✅`);
        console.log(`Failed: ${failedTests} ❌`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
        console.log('=' .repeat(50));
        
        if (failedTests > 0) {
            console.log('\n❌ FAILED TESTS:');
            this.testResults
                .filter(r => r.status === 'FAIL')
                .forEach(test => {
                    console.log(`- ${test.test}: ${test.message}`);
                });
        }
        
        console.log('\n🎉 Connectivity test completed!');
        
        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: (passedTests / totalTests) * 100,
            results: this.testResults
        };
    }
}

// Export for use in other files
module.exports = ConnectivityTester;

// Run tests if called directly
if (require.main === module) {
    const tester = new ConnectivityTester();
    tester.runAllTests().catch(console.error);
}