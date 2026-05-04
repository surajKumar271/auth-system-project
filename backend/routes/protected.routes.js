const express = require('express');
const { verifyToken, checkRole } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/dashboard', verifyToken, (req, res) => {
    // Determine login time based on token issue time (iat)
    const loginTime = req.user.iat ? new Date(req.user.iat * 1000).toLocaleString() : 'Unknown';
    
    res.status(200).json({
        message: 'Welcome to the protected dashboard! This secure message is fetched live.',
        user: req.user,
        loginTime: loginTime,
        status: 'Active'
    });
});

// Admin-only route
router.get('/admin', verifyToken, checkRole(['admin']), (req, res) => {
    res.status(200).json({
        message: 'Admin Control Panel Access Granted.',
        systemStats: {
            usersOnline: 42,
            serverUptime: '99.99%',
            activeConnections: 15
        },
        user: req.user
    });
});

module.exports = router;
