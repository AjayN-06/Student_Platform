const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: {
        type: String,
        enum: ['student', 'club_lead', 'faculty_moderator', 'super_admin'],
        default: 'student'
    },
    department: { type: String, default: 'General' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);