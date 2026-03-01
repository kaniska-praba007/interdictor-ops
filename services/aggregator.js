const mockServices = [
    {
        id: 'svc-github',
        name: 'GitHub API',
        status: 'operational',
        metrics: { uptime: '99.99%', latency: '45ms', serviceType: 'backend' },
        region: 'global',
        lastUpdated: new Date().toISOString(),
        history: [],
        consecutiveFailures: 0
    },
    {
        id: 'svc-cloudflare',
        name: 'Cloudflare Status',
        status: 'degraded',
        metrics: { uptime: '99.99%', latency: '250ms', serviceType: 'backend' },
        region: 'us-east-1',
        lastUpdated: new Date().toISOString(),
        history: [],
        consecutiveFailures: 0
    }
];

const slack = require('./slack');

class ServiceAggregator {
    constructor() {
        this.services = new Map();
        this.incidents = [];

        mockServices.forEach(service => {
            this.services.set(service.id, service);
        });
    }

    getAllServices() {
        return Array.from(this.services.values()).map(svc => this._enrichServiceWithAnalytics(svc));
    }

    getService(id) {
        const svc = this.services.get(id);
        return svc ? this._enrichServiceWithAnalytics(svc) : null;
    }

    getIncidents() {
        return this.incidents;
    }

    removeService(id) {
        const existed = this.services.has(id);
        if (existed) {
            this.services.delete(id);
            // Also purge incidents for this service
            this.incidents = this.incidents.filter(inc => inc.serviceId !== id);
            console.log(`[Aggregator] Service removed: ${id}`);
        }
        return existed;
    }

    getHealthScore() {
        const all = this.getAllServices();
        if (all.length === 0) return 100;

        let totalScore = 0;
        all.forEach(svc => {
            if (svc.status === 'operational') totalScore += 1.0;
            else if (svc.status === 'degraded') totalScore += 0.5;
            // 'down' adds 0.0
        });

        // Return percentage
        return Math.round((totalScore / all.length) * 100);
    }

    getSystemInsights() {
        const all = this.getAllServices();
        const healthScore = this.getHealthScore();
        const activeIncidents = this.incidents.filter(inc => inc.status === 'active').length;

        let operationalCount = 0;
        let degradedCount = 0;
        let downCount = 0;
        let totalLatency = 0;
        let latencyDataPoints = 0;

        let mostUnstableService = null;
        let highestIncidentCount = -1;

        all.forEach(svc => {
            if (svc.status === 'operational') operationalCount++;
            else if (svc.status === 'degraded') degradedCount++;
            else if (svc.status === 'down') downCount++;

            // Sum numeric average latencies for system-wide average
            const avgLatencyStr = svc.metrics?.avgLatency || '0ms';
            const avgLatencyNum = parseInt(avgLatencyStr.replace('ms', ''), 10);
            if (!isNaN(avgLatencyNum) && avgLatencyNum > 0) {
                totalLatency += avgLatencyNum;
                latencyDataPoints++;
            }

            // Determine most unstable service
            if (svc.metrics && svc.metrics.incidentCount > highestIncidentCount) {
                highestIncidentCount = svc.metrics.incidentCount;
                mostUnstableService = { ...svc };
            }
        });

        // Strip bulky history from the unstable service reference
        if (mostUnstableService) {
            delete mostUnstableService.history;
        }

        const averageLatencyAcrossServices = latencyDataPoints > 0
            ? `${Math.round(totalLatency / latencyDataPoints)}ms`
            : 'N/A';

        return {
            healthScore,
            totalServices: all.length,
            operationalCount,
            degradedCount,
            downCount,
            activeIncidents,
            averageLatencyAcrossServices,
            mostUnstableService
        };
    }

    _enrichServiceWithAnalytics(service) {
        // Create a deep copy so we don't accidentally mutate the core map object
        const enriched = JSON.parse(JSON.stringify(service));

        // 1. Uptime Percentage
        let uptimePercentage = 100;
        if (enriched.history && enriched.history.length > 0) {
            const operationalPoints = enriched.history.filter(p => p.status === 'operational').length;
            uptimePercentage = (operationalPoints / enriched.history.length) * 100;
        }

        // 2. Average Latency (Numeric Only)
        let avgLatency = '0ms';
        if (enriched.history && enriched.history.length > 0) {
            let latencySum = 0;
            let latencyCount = 0;

            enriched.history.forEach(p => {
                // Ensure latency exists and doesn't explicitly match the string 'timeout'
                if (p.latency && typeof p.latency === 'string' && p.latency !== 'timeout') {
                    const latNum = parseInt(p.latency.replace('ms', ''), 10);
                    if (!isNaN(latNum)) {
                        latencySum += latNum;
                        latencyCount++;
                    }
                }
            });

            if (latencyCount > 0) {
                avgLatency = `${Math.round(latencySum / latencyCount)}ms`;
            }
        }

        // 3. Incident Count & Last Incident Duration
        let incidentCount = 0;
        let lastIncidentDuration = 'N/A';

        // Filter valid incidents for this service
        const serviceIncidents = this.incidents.filter(inc => inc.serviceId === service.id);
        incidentCount = serviceIncidents.length;

        // Find the most recent resolved incident to calculate duration
        if (incidentCount > 0) {
            const resolvedIncidents = serviceIncidents.filter(inc => inc.resolvedAt !== null);
            if (resolvedIncidents.length > 0) {
                // The first item is the newest because we unshift() the timeline
                const latestResolved = resolvedIncidents[0];
                const start = new Date(latestResolved.openedAt).getTime();
                const end = new Date(latestResolved.resolvedAt).getTime();
                const diffMins = Math.round((end - start) / 60000);
                lastIncidentDuration = `${diffMins} mins`;
            }
        }

        // Attach metrics payload while preserving backward compatibility for existing metrics
        enriched.metrics = {
            ...enriched.metrics, // Preserve existing metrics like the raw description/uptime if adapter set them
            uptimePercentage: `${uptimePercentage.toFixed(2)}%`,
            avgLatency: avgLatency,
            incidentCount: incidentCount,
            lastIncidentDuration: lastIncidentDuration
        };

        return enriched;
    }

    upsertService(serviceData) {
        const now = new Date();
        const existingService = this.services.get(serviceData.id);

        // 1. Base default structure
        let finalService = {
            id: `svc-${Date.now()}`,
            name: 'Unknown Service',
            status: 'unknown',
            metrics: {},
            region: 'global',
            lastUpdated: now.toISOString(),
            history: [],
            consecutiveFailures: 0
        };

        if (existingService) {
            finalService = { ...existingService, ...serviceData, lastUpdated: now.toISOString() };
        } else {
            finalService = { ...finalService, ...serviceData, lastUpdated: now.toISOString() };
        }

        // 2. Rolling Time-Series History (60 minutes)
        // Clean up data older than 60 mins (3600000 ms)
        const cutoffTime = now.getTime() - 60 * 60 * 1000;
        finalService.history = finalService.history.filter(point => {
            return new Date(point.timestamp).getTime() > cutoffTime;
        });

        // Add current point
        finalService.history.push({
            timestamp: finalService.lastUpdated,
            status: finalService.status,
            latency: finalService.metrics?.latency || '0ms'
        });

        // 3. Flapping Protection & Incident Detection
        const isFailing = finalService.status === 'degraded' || finalService.status === 'down';

        if (isFailing) {
            finalService.consecutiveFailures += 1;
        } else {
            // Recovered
            if (existingService && existingService.consecutiveFailures >= 3) {
                this._resolveIncident(finalService);
            }
            finalService.consecutiveFailures = 0;
        }

        // Open incident only after 3 consecutive failures
        if (finalService.consecutiveFailures === 3) {
            this._openIncident(finalService);
        }

        this.services.set(finalService.id, finalService);
        return finalService;
    }

    _openIncident(service) {
        const incidentId = `inc-${Date.now()}`;
        const newIncident = {
            id: incidentId,
            serviceId: service.id,
            serviceName: service.name,
            status: 'active',
            severity: service.status,
            openedAt: new Date().toISOString(),
            resolvedAt: null,
            description: `${service.name} is currently ${service.status}`
        };

        // Add to front of timeline
        this.incidents.unshift(newIncident);

        console.log(`[Aggregator] Incident Opened for ${service.name} (${service.status})`);
        slack.sendSlackAlert(service.name, `Incident Opened: ${service.status}`, newIncident.openedAt);
    }

    _resolveIncident(service) {
        // Find the active incident for this service
        let resolvedCount = 0;
        this.incidents.forEach(inc => {
            if (inc.serviceId === service.id && inc.status === 'active') {
                inc.status = 'resolved';
                inc.resolvedAt = new Date().toISOString();
                resolvedCount++;
            }
        });

        if (resolvedCount > 0) {
            console.log(`[Aggregator] Incident Resolved for ${service.name}`);
            slack.sendSlackAlert(service.name, 'Resolved / Operational', new Date().toISOString());
        }
    }
}

// Export singleton
const aggregator = new ServiceAggregator();
module.exports = aggregator;
