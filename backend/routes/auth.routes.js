const express = require('express');
const { login, register, refreshToken } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.post('/refresh-token', refreshToken);

module.exports = router;
