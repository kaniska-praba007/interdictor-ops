const express = require('express');
const router = express.Router();
const aggregator = require('../services/aggregator');

router.get('/insights', (req, res) => {
    const insights = aggregator.getSystemInsights();
    res.json(insights);
});

module.exports = router;
