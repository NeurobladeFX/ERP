// Simple setup verification script
const fs = require('fs');
const path = require('path');

console.log('🔍 EduCloud ERP - Setup Verification');
console.log('=' .repeat(40));

// Check Node.js version
console.log('Node.js Version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);

// Check required files
const requiredFiles = [
    'server.js',
    'package.json',
    'routes/auth.js',
    'middleware/auth.js',
    'public/index.html',
    'public/js/main.js',
    'public/css/styles.css'
];

console.log('\n📁 Checking Required Files:');
let allFilesExist = true;

requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
        console.log(`✅ ${file}`);
    } else {
        console.log(`❌ ${file} - MISSING`);
        allFilesExist = false;
    }
});

// Check package.json
if (fs.existsSync('package.json')) {
    try {
        const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
        console.log('\n📦 Package Information:');
        console.log(`Name: ${packageJson.name}`);
        console.log(`Version: ${packageJson.version}`);
        console.log(`Main: ${packageJson.main}`);
        
        console.log('\n🔧 Available Scripts:');
        Object.keys(packageJson.scripts || {}).forEach(script => {
            console.log(`- ${script}: ${packageJson.scripts[script]}`);
        });
    } catch (error) {
        console.log('❌ Error reading package.json:', error.message);
    }
}

// Check environment
console.log('\n🌍 Environment:');
console.log(`PORT: ${process.env.PORT || '3000 (default)'}`);
console.log(`NODE_ENV: ${process.env.NODE_ENV || 'development (default)'}`);

// Final status
console.log('\n🎯 Setup Status:');
if (allFilesExist) {
    console.log('✅ All required files are present');
    console.log('🚀 Ready to start the server with: npm start');
} else {
    console.log('❌ Some required files are missing');
    console.log('📝 Please ensure all files are created properly');
}

console.log('\n📋 Next Steps:');
console.log('1. Install dependencies: npm install');
console.log('2. Start the server: npm start');
console.log('3. Open browser: http://localhost:3000');
console.log('4. Login with demo credentials:');
console.log('   - Student: student123 / password');
console.log('   - Staff: staff123 / password');
console.log('   - Admin: admin123 / password');

console.log('\n🎉 EduCloud ERP setup verification completed!');