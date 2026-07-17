const Storage = require('../services/storage');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'campuscare_secret_key_2026';

const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Get all users (for demo switching & assigning)
// @route   GET /api/users
exports.getUsers = async (req, res) => {
  try {
    const users = await Storage.getUsers();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
exports.getUserById = async (req, res) => {
  try {
    const user = await Storage.getUserById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Login user / switch persona
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, userId } = req.body;
    let user;
    if (userId) {
      user = await Storage.getUserById(userId);
    } else if (email) {
      const all = await Storage.getUsers();
      user = all.find(u => u.email === email);
    }

    if (!user) {
      return res.status(404).json({ success: false, error: 'Invalid user credentials' });
    }

    const token = generateToken(user._id || user.id);

    res.status(200).json({
      success: true,
      token,
      data: {
        id: user._id || user.id,
        _id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        rollNo: user.rollNo,
        avatar: user.avatar
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// @desc    Register a new student/user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, role, department, rollNo, phone } = req.body;
    const user = {
      _id: String(Date.now()),
      name,
      email,
      role: role || 'student',
      department,
      rollNo,
      phone,
      avatar: role === 'student' ? '👨‍🎓' : '🛡️'
    };

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      data: user
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
