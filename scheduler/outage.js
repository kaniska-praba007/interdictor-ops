const cron = require('node-cron');
const axios = require('axios');
const aggregator = require('../services/aggregator');

const GITHUB_STATUS_URL = 'https://www.githubstatus.com/api/v2/status.json';

const fetchGitHubStatus = async () => {
    try {
        const response = await axios.get(GITHUB_STATUS_URL);
        const data = response.data;

        // Convert GitHub's specific status string to our normalized format
        // GitHub typically returns: 'none', 'minor', 'major', or 'critical'
        let normalizedStatus = 'operational';
        if (data.status.indicator === 'minor') normalizedStatus = 'degraded';
        if (data.status.indicator === 'major' || data.status.indicator === 'critical') normalizedStatus = 'down';

        // Update the aggregator with the real data
        aggregator.upsertService({
            id: 'svc-github',
            name: 'GitHub API',
            status: normalizedStatus,
            metrics: {
                description: data.status.description,
                serviceType: 'backend'
            },
            region: 'global',
            lastUpdated: new Date().toISOString()
        });

        console.log(`[Adapter] GitHub status updated: ${normalizedStatus}`);
    } catch (error) {
        console.error(`[Adapter] Failed to fetch GitHub status: ${error.message}`);
        // Graceful degradation: we don't update the aggregator if the fetch fails,
        // preserving the last known state.
    }
};

// Initialize the scheduler: polling every 60 seconds ('* * * * *')
const startScheduler = () => {
    console.log('[Scheduler] Starting GitHub Outage Adapter (polling every 60s)');

    // Run immediately on start
    fetchGitHubStatus();

    // Then schedule to run every minute
    cron.schedule('* * * * *', fetchGitHubStatus);
};

module.exports = {
    startScheduler
};
