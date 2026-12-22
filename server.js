const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const path = require('path');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Serve uploaded images and documents
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Student Community Platform API is running' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/clubs', require('./routes/clubRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Seed default super_admin if not present
const seedAdmin = async () => {
    try {
        const adminExists = await User.findOne({ email: 'admin@college.edu' });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await User.create({
                name: 'Campus Admin',
                email: 'admin@college.edu',
                password: hashedPassword,
                role: 'super_admin',
                department: 'Administration'
            });
            console.log('Default Admin created -> admin@college.edu / admin123');
        }
    } catch (error) {
        console.error('Admin seed error:', error.message);
    }
};

const startServer = async () => {
    await connectDB();
    await seedAdmin();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

startServer();