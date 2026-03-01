const axios = require('axios');

const sendSlackAlert = async (serviceName, newStatus, timestamp) => {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;

    if (!webhookUrl) {
        console.warn('[Slack] SLACK_WEBHOOK_URL not configured in .env. Skipping alert.');
        return;
    }

    const payload = {
        text: `🚨 *Service Status Changed* 🚨\n*Service:* ${serviceName}\n*New Status:* \`${newStatus}\`\n*Timestamp:* ${timestamp}`
    };

    try {
        await axios.post(webhookUrl, payload);
        console.log(`[Slack] Alert sent for ${serviceName} -> ${newStatus}`);
    } catch (error) {
        console.error(`[Slack] Failed to send alert: ${error.message}`);
    }
};

module.exports = {
    sendSlackAlert
};
