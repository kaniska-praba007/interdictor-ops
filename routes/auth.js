const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

const MOCK_USERS = [
    { username: 'admin@example.com', role: 'admin' },
    { username: 'viewer@example.com', role: 'viewer' }
];

router.post('/login', (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    const user = MOCK_USERS.find(u => u.username === username);

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate a token containing the user's role and username
    const token = jwt.sign(
        { username: user.username, role: user.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '24h' }
    );

    res.json({ token, role: user.role });
});

module.exports = router;
