const cron = require('node-cron');
const axios = require('axios');
const aggregator = require('../services/aggregator');

const monitoredWebsites = new Map();

const addWebsite = (url, name) => {
    const id = `svc-monitor-${Date.now()}`;
    monitoredWebsites.set(id, { id, url, name });
    checkSingleWebsite(monitoredWebsites.get(id));
    return id;
};

// Remove a website from monitoring and purge from aggregator
const removeWebsite = (id) => {
    if (!monitoredWebsites.has(id)) return false;
    monitoredWebsites.delete(id);
    aggregator.removeService(id);
    return true;
};

const checkSingleWebsite = async (site) => {
    const start = Date.now();
    let status = 'down';

    let richMetrics = {
        url: site.url,
        latency: 'timeout',
        ttfb: null,
        downloadTime: null,
        contentLength: null,
        contentType: null,
        httpStatus: null,
        httpVersion: null,
        redirectCount: null,
        serverHeader: null,
        cacheControl: null,
        compressed: null,
        serviceType: 'website',
    };

    try {
        const ttfbStart = Date.now();
        let headersReceivedAt = null;

        const response = await axios.get(site.url, {
            timeout: 12000,
            maxRedirects: 10,
            validateStatus: (s) => s < 600,
            onDownloadProgress: () => {
                if (headersReceivedAt === null) headersReceivedAt = Date.now();
            },
            decompress: true,
        });

        const end = Date.now();
        const totalTime = end - start;
        const httpStatus = response.status;
        richMetrics.httpStatus = httpStatus;

        if (httpStatus >= 200 && httpStatus < 400) {
            status = httpStatus >= 300 ? 'degraded' : 'operational';
        } else {
            status = 'degraded';
        }

        const ttfb = headersReceivedAt ? (headersReceivedAt - ttfbStart) : Math.round(totalTime * 0.6);
        const downloadTime = headersReceivedAt ? Math.max(0, end - headersReceivedAt) : Math.round(totalTime * 0.4);
        const headers = response.headers || {};

        const contentLenHeader = headers['content-length'];
        const contentLen = contentLenHeader
            ? parseInt(contentLenHeader, 10)
            : (response.data ? Buffer.byteLength(
                typeof response.data === 'string' ? response.data : JSON.stringify(response.data), 'utf8'
            ) : null);

        const httpVersion = response.request?.res?.httpVersion
            ? `HTTP/${response.request.res.httpVersion}`
            : 'HTTP/1.1';

        const redirectCount = response.request?._redirectable?._redirectCount || 0;

        richMetrics = {
            url: site.url,
            latency: `${totalTime}ms`,
            ttfb: `${ttfb}ms`,
            downloadTime: `${downloadTime}ms`,
            contentLength: contentLen ? `${Math.round(contentLen / 1024)}KB` : null,
            contentType: (headers['content-type'] || '').split(';')[0].trim() || null,
            httpStatus,
            httpVersion,
            redirectCount,
            serverHeader: headers['server'] || null,
            cacheControl: headers['cache-control'] || null,
            compressed: !!(headers['content-encoding'] &&
                (headers['content-encoding'].includes('gzip') || headers['content-encoding'].includes('br'))),
            serviceType: 'website',
        };

    } catch (error) {
        status = 'down';
        richMetrics.httpStatus = error.response?.status || null;
    }

    aggregator.upsertService({
        id: site.id,
        name: site.name,
        status,
        metrics: richMetrics,
        region: 'global',
        lastUpdated: new Date().toISOString(),
    });

    console.log(`[Adapter] Website Monitor: ${site.name} — ${status} | TTFB: ${richMetrics.ttfb || 'N/A'} | Total: ${richMetrics.latency}`);
};

const checkAllWebsites = async () => {
    for (const site of monitoredWebsites.values()) {
        await checkSingleWebsite(site);
    }
};

const startScheduler = () => {
    console.log('[Scheduler] Starting Website Monitor Adapter (polling every 60s)');
    checkAllWebsites();
    cron.schedule('* * * * *', checkAllWebsites);
};

module.exports = {
    addWebsite,
    removeWebsite,
    startScheduler,
    getMonitoredWebsites: () => Array.from(monitoredWebsites.values()),
};
