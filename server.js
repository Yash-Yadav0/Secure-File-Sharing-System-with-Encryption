const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/files');

const app = express();

// Middleware
app.use(cors({ exposedHeaders: ['Content-Disposition'] }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Create required directories if they don't exist
const dirs = ['./uploads', './data'];
dirs.forEach(dir => {
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir);
    }
});

// Create json files if they don't exist
if (!fs.existsSync('./data/users.json')) fs.writeFileSync('./data/users.json', '[]');
if (!fs.existsSync('./data/files.json')) fs.writeFileSync('./data/files.json', '[]');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
