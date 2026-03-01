require('dotenv').config();
const aggregator = require('./services/aggregator');

console.log('Initialising test simulation...');

// 1. Setup the initial state as operational
aggregator.upsertService({
    id: 'svc-broken-test',
    name: 'User Test Website',
    status: 'operational',
    region: 'us-east-1',
    metrics: { uptime: '100%', latency: '40ms' }
});

console.log('Simulated website is now Operational. Simulating an outage in 2 seconds...');

// 2. Change the state to down to trigger the existingSlack alert logic
setTimeout(() => {
    console.log('Triggering outage...');
    aggregator.upsertService({
        id: 'svc-broken-test',
        name: 'User Test Website',
        status: 'down',
        region: 'us-east-1',
        metrics: { uptime: '0%', latency: 'timeout' }
    });
}, 2000);
