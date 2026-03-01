const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const servicesRoutes = require('./services');
const monitorRoutes = require('./monitor');
const shareRoutes = require('./share');
const systemRoutes = require('./system');

router.use('/auth', authRoutes);
router.use('/services', servicesRoutes);
router.use('/monitor', monitorRoutes);
// Mount both /share and /public routes directly on the base path 
// since the share.js file defines exactly those two top-level routes
router.use('/', shareRoutes);
router.use('/system', systemRoutes);

router.get('/health', (req, res) => {
    res.json({ status: 'operational' });
});

module.exports = router;
