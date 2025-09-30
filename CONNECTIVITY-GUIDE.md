# EduCloud ERP - Connectivity Guide

## 🔗 System Connectivity Overview

This guide explains how all components of the EduCloud ERP system are connected and how to test the connectivity.

## 📋 System Architecture

```
Frontend (HTML/CSS/JS) ↔ Express.js Server ↔ API Routes ↔ Authentication Middleware
                                ↓
                        Static File Serving
                                ↓
                        Database (Mock/Memory)
```

## 🧪 Testing Connectivity

### 1. Startup Test (Automatic)
The system automatically runs connectivity tests when you start the server:

```bash
npm start
```

This will:
- ✅ Check server status
- ✅ Verify file structure
- ✅ Test static file serving
- ✅ Test API endpoints
- ✅ Verify authentication flow

### 2. Manual Connectivity Test
Run comprehensive connectivity tests:

```bash
npm run test-connectivity
```

### 3. Individual Component Tests
Test specific components:

```bash
# Test only startup components
npm test

# Test with detailed logging
DEBUG=* npm start
```

## 🔌 Connection Points

### Frontend ↔ Backend Connections

#### 1. Authentication Flow
```javascript
// Frontend (auth.js)
fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, role })
})

// Backend (routes/auth.js)
router.post('/login', async (req, res) => {
    // Authentication logic
    res.json({ token, user });
});
```

#### 2. API Endpoints
```javascript
// Frontend (connectivity.js)
window.connectivity.get('/api/fees/structure')

// Backend (routes/fees.js)
router.get('/structure', authenticated, async (req, res) => {
    // Fee structure logic
});
```

#### 3. Static File Serving
```javascript
// Server (server.js)
app.use(express.static('public'));

// Frontend (HTML)
<link rel="stylesheet" href="/css/styles.css">
<script src="/js/main.js"></script>
```

## 🛡️ Authentication Middleware

All API routes are protected by authentication middleware:

```javascript
// middleware/auth.js
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    // Token verification logic
};

// Usage in routes
router.get('/protected-route', authenticated, handler);
```

## 📊 Connection Status Monitoring

### Real-time Connectivity Monitoring
The frontend includes a connectivity manager that:

- ✅ Monitors online/offline status
- ✅ Automatically retries failed requests
- ✅ Handles authentication errors
- ✅ Provides user feedback

```javascript
// Automatic connectivity check
window.connectivity.checkConnectivity();

// Manual API request with retry logic
window.connectivity.get('/api/endpoint');
```

## 🔧 Troubleshooting Connection Issues

### Common Issues and Solutions

#### 1. Server Not Starting
```bash
# Check if port is in use
lsof -i :3000

# Kill process using port
kill -9 <PID>

# Start server
npm start
```

#### 2. Static Files Not Loading
- ✅ Check `public` folder structure
- ✅ Verify `express.static('public')` in server.js
- ✅ Check file paths in HTML

#### 3. API Endpoints Not Working
- ✅ Verify route files exist in `routes/` folder
- ✅ Check middleware imports
- ✅ Verify authentication tokens

#### 4. Authentication Issues
- ✅ Check JWT secret in `.env` file
- ✅ Verify token storage in localStorage
- ✅ Check token expiration

## 📁 File Structure for Connectivity

```
project/
├── server.js                 # Main server file
├── middleware/
│   └── auth.js               # Authentication middleware
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── admission.js         # Admission API
│   ├── fees.js              # Fee management API
│   ├── hostel.js            # Hostel management API
│   ├── library.js           # Library management API
│   └── admin.js             # Admin API
├── public/
│   ├── *.html               # Frontend pages
│   ├── css/
│   │   ├── styles.css       # Main styles
│   │   ├── components.css   # Component styles
│   │   └── animations.css   # Animation styles
│   └── js/
│       ├── main.js          # Main JavaScript
│       ├── auth.js          # Authentication logic
│       ├── connectivity.js  # Connection manager
│       └── *.js             # Page-specific scripts
├── startup-test.js          # Startup connectivity test
└── test-connectivity.js     # Comprehensive connectivity test
```

## 🚀 Quick Start Verification

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Server with Tests**
   ```bash
   npm start
   ```

3. **Verify in Browser**
   - Open `http://localhost:3000`
   - Check browser console for connectivity status
   - Test login with demo credentials

4. **Run Full Connectivity Test**
   ```bash
   npm run test-connectivity
   ```

## 📈 Connection Health Monitoring

### Frontend Monitoring
```javascript
// Check connection status
console.log('Online:', navigator.onLine);

// Test API connectivity
window.connectivity.testConnectivity().then(results => {
    console.log('API Test Results:', results);
});
```

### Backend Monitoring
```javascript
// Server health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
```

## 🔍 Debug Mode

Enable debug mode for detailed connection logging:

```bash
# Linux/Mac
DEBUG=* npm start

# Windows
set DEBUG=* && npm start
```

## 📞 Support

If you encounter connectivity issues:

1. Run the startup test: `npm test`
2. Check the generated report: `startup-test-report.json`
3. Review browser console for errors
4. Check server logs for backend issues

## ✅ Connection Checklist

- [ ] Server starts without errors
- [ ] All static files load correctly
- [ ] Authentication flow works
- [ ] API endpoints respond correctly
- [ ] Frontend can communicate with backend
- [ ] Error handling works properly
- [ ] Offline/online detection works
- [ ] Token refresh mechanism works

---

🎉 **Your EduCloud ERP system is fully connected and ready to use!**