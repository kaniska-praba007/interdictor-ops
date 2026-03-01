const express = require('express');
const router = express.Router();
const websiteScheduler = require('../scheduler/website');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Add a website to the monitor pool (admin only)
router.post('/add', authenticateToken, requireRole('admin'), (req, res) => {
    const { url, name } = req.body;
    if (!url || !name) {
        return res.status(400).json({ error: 'url and name are required' });
    }
    const id = websiteScheduler.addWebsite(url, name);
    res.json({ message: 'Website added to monitor list', id, url, name });
});

// Delete a website monitor by id (admin only)
router.delete('/remove/:id', authenticateToken, requireRole('admin'), (req, res) => {
    const { id } = req.params;
    const removed = websiteScheduler.removeWebsite(id);
    if (!removed) {
        return res.status(404).json({ error: 'Monitor not found' });
    }
    res.json({ message: 'Website monitor removed', id });
});

// List all monitored websites (public)
router.get('/status', (req, res) => {
    res.json({ monitored: websiteScheduler.getMonitoredWebsites() });
});

module.exports = router;
