const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admission', require('./routes/admission'));
app.use('/api/fees', require('./routes/fees'));
app.use('/api/hostel', require('./routes/hostel'));
app.use('/api/library', require('./routes/library'));
app.use('/api/admin', require('./routes/admin'));

// Serve main pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/admission', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admission.html'));
});

app.get('/fees', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'fees.html'));
});

app.get('/hostel', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'hostel.html'));
});

app.get('/library', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'library.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.listen(PORT, () => {
    console.log(`College ERP Server running on port ${PORT}`);
    console.log(`Visit http://localhost:${PORT} to access the system`);
});