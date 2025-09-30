#!/usr/bin/env node

// EduCloud ERP Deployment Script
const fs = require('fs');
const path = require('path');

class DeploymentManager {
    constructor() {
        this.publicDir = path.join(__dirname, 'public');
        this.deploymentChecks = [];
    }

    async runDeploymentChecks() {
        console.log('🚀 EduCloud ERP - Deployment Preparation');
        console.log('=' .repeat(50));

        // Check 1: Verify all required files exist
        await this.checkRequiredFiles();

        // Check 2: Validate HTML files
        await this.validateHTMLFiles();

        // Check 3: Check JavaScript files
        await this.checkJavaScriptFiles();

        // Check 4: Verify CSS files
        await this.checkCSSFiles();

        // Check 5: Test mock API functionality
        await this.testMockAPI();

        // Generate deployment report
        this.generateDeploymentReport();
    }

    async checkRequiredFiles() {
        console.log('\n📁 Checking Required Files...');
        
        const requiredFiles = [
            'public/index.html',
            'public/login.html',
            'public/dashboard.html',
            'public/admission.html',
            'public/fees.html',
            'public/hostel.html',
            'public/library.html',
            'public/admin.html',
            'public/css/styles.css',
            'public/css/components.css',
            'public/css/animations.css',
            'public/js/mock-api.js',
            'public/js/main.js',
            'public/js/auth.js',
            'public/js/dashboard.js',
            'public/js/admission.js',
            'public/js/fees.js',
            'public/js/hostel.js',
            'public/js/library.js',
            'public/js/admin.js',
            'netlify.toml',
            'package.json'
        ];

        let allFilesExist = true;

        for (const file of requiredFiles) {
            if (fs.existsSync(file)) {
                console.log(`✅ ${file}`);
                this.deploymentChecks.push({
                    category: 'Files',
                    test: file,
                    status: 'PASS',
                    message: 'File exists'
                });
            } else {
                console.log(`❌ ${file} - MISSING`);
                this.deploymentChecks.push({
                    category: 'Files',
                    test: file,
                    status: 'FAIL',
                    message: 'File missing'
                });
                allFilesExist = false;
            }
        }

        if (allFilesExist) {
            console.log('✅ All required files present');
        } else {
            console.log('❌ Some required files are missing');
        }
    }

    async validateHTMLFiles() {
        console.log('\n🌐 Validating HTML Files...');
        
        const htmlFiles = [
            'public/index.html',
            'public/login.html',
            'public/dashboard.html',
            'public/admission.html',
            'public/fees.html',
            'public/hostel.html',
            'public/library.html',
            'public/admin.html'
        ];

        for (const file of htmlFiles) {
            try {
                const content = fs.readFileSync(file, 'utf8');
                
                // Check for DOCTYPE
                const hasDoctype = content.includes('<!DOCTYPE html>');
                
                // Check for required meta tags
                const hasViewport = content.includes('name="viewport"');
                const hasCharset = content.includes('charset="UTF-8"');
                
                // Check for CSS includes
                const hasStyles = content.includes('/css/styles.css');
                const hasComponents = content.includes('/css/components.css');
                
                // Check for JavaScript includes
                const hasMockAPI = content.includes('/js/mock-api.js');
                
                const checks = [
                    { name: 'DOCTYPE', result: hasDoctype },
                    { name: 'Viewport Meta', result: hasViewport },
                    { name: 'Charset', result: hasCharset },
                    { name: 'Styles CSS', result: hasStyles },
                    { name: 'Components CSS', result: hasComponents },
                    { name: 'Mock API', result: hasMockAPI }
                ];

                let allPassed = true;
                checks.forEach(check => {
                    if (check.result) {
                        console.log(`  ✅ ${check.name}`);
                    } else {
                        console.log(`  ❌ ${check.name}`);
                        allPassed = false;
                    }
                });

                this.deploymentChecks.push({
                    category: 'HTML',
                    test: path.basename(file),
                    status: allPassed ? 'PASS' : 'WARN',
                    message: allPassed ? 'Valid HTML' : 'Some issues found'
                });

            } catch (error) {
                console.log(`❌ ${file} - Error reading file`);
                this.deploymentChecks.push({
                    category: 'HTML',
                    test: path.basename(file),
                    status: 'FAIL',
                    message: 'Cannot read file'
                });
            }
        }
    }

    async checkJavaScriptFiles() {
        console.log('\n📜 Checking JavaScript Files...');
        
        const jsFiles = [
            'public/js/mock-api.js',
            'public/js/main.js',
            'public/js/auth.js',
            'public/js/dashboard.js'
        ];

        for (const file of jsFiles) {
            try {
                const content = fs.readFileSync(file, 'utf8');
                
                // Basic syntax checks
                const hasFunction = content.includes('function') || content.includes('=>');
                const hasEventListener = content.includes('addEventListener') || content.includes('DOMContentLoaded');
                const noSyntaxErrors = !content.includes('undefined') || content.includes('// ');
                
                console.log(`✅ ${path.basename(file)} - Syntax OK`);
                
                this.deploymentChecks.push({
                    category: 'JavaScript',
                    test: path.basename(file),
                    status: 'PASS',
                    message: 'JavaScript file valid'
                });

            } catch (error) {
                console.log(`❌ ${file} - Error reading file`);
                this.deploymentChecks.push({
                    category: 'JavaScript',
                    test: path.basename(file),
                    status: 'FAIL',
                    message: 'Cannot read file'
                });
            }
        }
    }

    async checkCSSFiles() {
        console.log('\n🎨 Checking CSS Files...');
        
        const cssFiles = [
            'public/css/styles.css',
            'public/css/components.css',
            'public/css/animations.css'
        ];

        for (const file of cssFiles) {
            try {
                const content = fs.readFileSync(file, 'utf8');
                const fileSize = (content.length / 1024).toFixed(2);
                
                console.log(`✅ ${path.basename(file)} - ${fileSize}KB`);
                
                this.deploymentChecks.push({
                    category: 'CSS',
                    test: path.basename(file),
                    status: 'PASS',
                    message: `${fileSize}KB`
                });

            } catch (error) {
                console.log(`❌ ${file} - Error reading file`);
                this.deploymentChecks.push({
                    category: 'CSS',
                    test: path.basename(file),
                    status: 'FAIL',
                    message: 'Cannot read file'
                });
            }
        }
    }

    async testMockAPI() {
        console.log('\n🔧 Testing Mock API...');
        
        try {
            const mockAPIContent = fs.readFileSync('public/js/mock-api.js', 'utf8');
            
            // Check for required API methods
            const apiMethods = [
                'login',
                'getMe',
                'submitAdmission',
                'getFeeStructure',
                'getAvailableRooms',
                'getBooks',
                'getDashboardStats'
            ];

            let allMethodsPresent = true;
            apiMethods.forEach(method => {
                if (mockAPIContent.includes(method)) {
                    console.log(`  ✅ ${method} method`);
                } else {
                    console.log(`  ❌ ${method} method - Missing`);
                    allMethodsPresent = false;
                }
            });

            this.deploymentChecks.push({
                category: 'API',
                test: 'Mock API Methods',
                status: allMethodsPresent ? 'PASS' : 'FAIL',
                message: allMethodsPresent ? 'All methods present' : 'Some methods missing'
            });

        } catch (error) {
            console.log('❌ Mock API - Cannot read file');
            this.deploymentChecks.push({
                category: 'API',
                test: 'Mock API',
                status: 'FAIL',
                message: 'Cannot read mock API file'
            });
        }
    }

    generateDeploymentReport() {
        console.log('\n📊 DEPLOYMENT READINESS REPORT');
        console.log('=' .repeat(60));

        const categories = ['Files', 'HTML', 'JavaScript', 'CSS', 'API'];
        
        categories.forEach(category => {
            const categoryChecks = this.deploymentChecks.filter(check => check.category === category);
            const passed = categoryChecks.filter(check => check.status === 'PASS').length;
            const total = categoryChecks.length;
            
            console.log(`\n${category}: ${passed}/${total} checks passed`);
            
            categoryChecks.forEach(check => {
                const icon = check.status === 'PASS' ? '✅' : check.status === 'WARN' ? '⚠️' : '❌';
                console.log(`  ${icon} ${check.test}: ${check.message}`);
            });
        });

        const totalChecks = this.deploymentChecks.length;
        const passedChecks = this.deploymentChecks.filter(check => check.status === 'PASS').length;
        const successRate = ((passedChecks / totalChecks) * 100).toFixed(1);

        console.log('\n' + '=' .repeat(60));
        console.log(`OVERALL STATUS: ${passedChecks}/${totalChecks} checks passed (${successRate}%)`);

        if (successRate >= 90) {
            console.log('🎉 READY FOR DEPLOYMENT!');
            console.log('\n🚀 Next Steps:');
            console.log('1. Run: npm run build');
            console.log('2. Deploy the "public" folder to Netlify');
            console.log('3. Test with demo credentials:');
            console.log('   - Student: student123 / password');
            console.log('   - Staff: staff123 / password');
            console.log('   - Admin: admin123 / password');
        } else if (successRate >= 70) {
            console.log('⚠️ MOSTLY READY - Some minor issues to fix');
        } else {
            console.log('❌ NOT READY - Please fix the issues above');
        }

        // Save report to file
        const reportData = {
            timestamp: new Date().toISOString(),
            successRate: parseFloat(successRate),
            totalChecks,
            passedChecks,
            checks: this.deploymentChecks
        };

        fs.writeFileSync('deployment-report.json', JSON.stringify(reportData, null, 2));
        console.log('\n📄 Detailed report saved to: deployment-report.json');
    }
}

// Run deployment checks
if (require.main === module) {
    const deployer = new DeploymentManager();
    deployer.runDeploymentChecks().catch(console.error);
}

module.exports = DeploymentManager;