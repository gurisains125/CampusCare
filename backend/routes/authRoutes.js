const express = require('express');
const router = express.Router();
const { getUsers, getUserById, login, register } = require('../controllers/authController');

router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/auth/login', login);
router.post('/auth/register', register);

module.exports = router;
