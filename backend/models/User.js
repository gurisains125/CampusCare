const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      default: 'password123' // default password for seeded accounts
    },
    role: {
      type: String,
      enum: ['student', 'staff', 'admin'],
      default: 'student'
    },
    department: {
      type: String,
      enum: [
        'Computer Science',
        'Electrical Engg',
        'Mechanical Engg',
        'Hostel & Facilities',
        'Campus WiFi & IT',
        'Infrastructure & Maintenance',
        'Academic & Exams',
        'Student Affairs',
        'Administration'
      ]
    },
    rollNo: {
      type: String,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    avatar: {
      type: String,
      default: '👤'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', UserSchema);
