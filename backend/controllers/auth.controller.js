const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Dummy database for users
const users = [
    {
        id: 1,
        username: 'admin',
        // '1234' hashed using bcrypt.hashSync('1234', 10)
        password: '$2a$10$tZ2qP.l03M8W8o3I92x6G.lR/tFqE1iBfG1h.HqD/mF828F7w7u4.',
        role: 'admin'
    },
    {
        id: 2,
        username: 'user',
        // 'password' hashed
        password: '$2a$10$pD6cE8H48.i6N.j0zZ2MvOHZ4tPqP1hG/l0y46D5E6w2l2F8l2WjC',
        role: 'user'
    }
];

const generateTokens = (user) => {
    const payload = {
        id: user.id,
        username: user.username,
        role: user.role
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

    return { accessToken, refreshToken };
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        const user = users.find(u => u.username === username);

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const tokens = generateTokens(user);

        res.status(200).json({
            message: 'Login successful',
            user: { id: user.id, username: user.username, role: user.role },
            ...tokens
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

exports.register = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        if (users.find(u => u.username === username)) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = {
            id: users.length + 1,
            username,
            password: hashedPassword,
            role: role || 'user'
        };

        users.push(newUser);

        res.status(201).json({ message: 'User registered successfully. You can now login.' });
    } catch (error) {
        res.status(500).json({ message: 'Server error during registration' });
    }
};

exports.refreshToken = (req, res) => {
    const { token } = req.body;

    if (!token) {
        return res.status(401).json({ message: 'Refresh token is required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Re-generate tokens
        const user = users.find(u => u.id === decoded.id);
        if(!user) return res.status(404).json({ message: 'User not found' });

        const tokens = generateTokens(user);
        
        res.status(200).json(tokens);
    } catch (error) {
        return res.status(403).json({ message: 'Invalid or expired refresh token' });
    }
};
