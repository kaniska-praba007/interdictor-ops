const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const aggregator = require('../services/aggregator');

// In-memory token storage
const activeTokens = new Map();

// Generate a new public viewer token (Admin only)
router.post('/share/create', authenticateToken, requireRole('admin'), (req, res) => {
    // Generate a secure 32-character hex token
    const token = crypto.randomBytes(16).toString('hex');

    // Store token with creation timestamp
    activeTokens.set(token, {
        createdAt: new Date().toISOString(),
        createdBy: req.user.username
    });

    res.json({
        message: 'Public dashboard token generated successfully',
        token,
        publicUrl: `/public/services/${token}`
    });
});

// Access the dashboard via public token
router.get('/public/services/:token', (req, res) => {
    const { token } = req.params;

    if (!activeTokens.has(token)) {
        return res.status(401).json({ error: 'Unauthorized: Invalid or expired access token' });
    }

    // Reuse the exact same aggregator payload from GET /services
    const services = aggregator.getAllServices();
    res.json({ services });
});

module.exports = router;
