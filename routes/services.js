const express = require('express');
const router = express.Router();
const aggregator = require('../services/aggregator');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Get all services + incidents + health score
router.get('/', (req, res) => {
    const services = aggregator.getAllServices();
    const incidents = aggregator.getIncidents();
    const healthScore = aggregator.getHealthScore();
    res.json({ services, incidents, healthScore });
});

// Add a backend tool (API / microservice) manually — admin only
router.post('/add', authenticateToken, requireRole('admin'), (req, res) => {
    const { name, url, region } = req.body;
    if (!name || !url) {
        return res.status(400).json({ error: 'name and url are required' });
    }
    const id = `svc-tool-${Date.now()}`;
    aggregator.upsertService({
        id,
        name,
        status: 'operational',
        metrics: {
            url,
            latency: 'N/A',
            serviceType: 'backend',
        },
        region: region || 'global',
        lastUpdated: new Date().toISOString(),
    });
    res.json({ message: 'Backend tool added', id, name, url });
});

// Delete any service by id — admin only
router.delete('/:id', authenticateToken, requireRole('admin'), (req, res) => {
    const { id } = req.params;
    const removed = aggregator.removeService(id);
    if (!removed) {
        return res.status(404).json({ error: 'Service not found' });
    }
    res.json({ message: 'Service removed', id });
});

module.exports = router;
