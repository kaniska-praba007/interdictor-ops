import { useMemo } from 'react';
import {
    AreaChart, Area, LineChart, Line,
    XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from 'recharts';

// ─── Optimization Insight Engine ───────────────────────────────────────────
function deriveInsights(service) {
    if (!service) return [];
    const { metrics, history } = service;
    const insights = [];

    // TTFB analysis
    if (metrics?.ttfb) {
        const ttfbMs = parseInt(metrics.ttfb, 10);
        if (ttfbMs > 800)
            insights.push({ level: 'critical', text: `TTFB is ${metrics.ttfb} — server response is critically slow. Investigate server-side rendering, caching, or CDN placement.` });
        else if (ttfbMs > 400)
            insights.push({ level: 'warning', text: `TTFB is ${metrics.ttfb} — above the 400ms recommended threshold. Consider adding a CDN or edge caching layer.` });
        else
            insights.push({ level: 'good', text: `TTFB is ${metrics.ttfb} — strong server response time.` });
    }

    // Compression
    if (metrics?.compressed === false)
        insights.push({ level: 'warning', text: 'No gzip/Brotli compression detected. Enable compression to reduce transfer size by 60–80%.' });
    else if (metrics?.compressed === true)
        insights.push({ level: 'good', text: 'Compression enabled (gzip/Brotli) — transfer payloads are optimised.' });

    // Cache-Control
    if (metrics?.cacheControl) {
        if (metrics.cacheControl.includes('no-store') || metrics.cacheControl.includes('no-cache'))
            insights.push({ level: 'warning', text: `Cache-Control: "${metrics.cacheControl}" — caching disabled. Static assets should use long max-age headers (e.g. max-age=31536000).` });
        else if (metrics.cacheControl.includes('max-age'))
            insights.push({ level: 'good', text: `Cache-Control: "${metrics.cacheControl}" — caching is properly configured.` });
    } else {
        insights.push({ level: 'warning', text: 'No Cache-Control header detected. Add caching headers for static assets to improve repeat-visit performance.' });
    }

    // Redirects
    if (metrics?.redirectCount > 0)
        insights.push({ level: 'warning', text: `${metrics.redirectCount} redirect(s) detected — each redirect adds ~100–200ms. Ensure canonical URLs are used directly.` });

    // Content size
    if (metrics?.contentLength) {
        const kb = parseInt(metrics.contentLength, 10);
        if (kb > 500)
            insights.push({ level: 'warning', text: `Page payload is ${metrics.contentLength} — large initial HTML. Consider code-splitting or SSG/ISR to reduce initial load.` });
        else
            insights.push({ level: 'good', text: `Payload size ${metrics.contentLength} — within recommended thresholds.` });
    }

    // Latency trend from history
    if (history && history.length >= 5) {
        const latencies = history.slice(-10)
            .map(p => parseInt((p.latency || '').replace('ms', ''), 10))
            .filter(n => !isNaN(n) && n > 0);
        if (latencies.length >= 4) {
            const half = Math.floor(latencies.length / 2);
            const early = latencies.slice(0, half).reduce((s, v) => s + v, 0) / half;
            const late = latencies.slice(half).reduce((s, v) => s + v, 0) / (latencies.length - half);
            const delta = late - early;
            if (delta > 60)
                insights.push({ level: 'critical', text: `Latency trending UP by ~${Math.round(delta)}ms over last 10 polls — investigate server load or upstream dependencies.` });
            else if (delta < -40)
                insights.push({ level: 'good', text: `Latency trending DOWN by ~${Math.abs(Math.round(delta))}ms — performance is improving.` });
            else
                insights.push({ level: 'good', text: 'Latency stable across recent polling window.' });
        }
    }

    // Outage recovery
    if (history && history.length >= 3) {
        const recent = history.slice(-5);
        const hadOutage = recent.some(p => p.status !== 'operational');
        const nowOk = recent[recent.length - 1]?.status === 'operational';
        if (hadOutage && nowOk)
            insights.push({ level: 'warning', text: 'Service recovered from a recent outage — monitor for instability in the next polling window.' });
    }

    return insights;
}

const LEVEL_STYLE = {
    critical: { icon: '✖', cls: 'border-red-800 bg-red-950/30 text-red-300' },
    warning: { icon: '⚠', cls: 'border-yellow-800 bg-yellow-950/30 text-yellow-300' },
    good: { icon: '✓', cls: 'border-green-800 bg-green-950/20 text-green-300' },
};

function MetricItem({ label, value, highlight }) {
    return (
        <div className="bg-gray-800/60 rounded p-2 border border-gray-700/50">
            <p className="text-gray-500 text-xs uppercase tracking-wider truncate">{label}</p>
            <p className={`font-semibold text-sm mt-0.5 truncate ${highlight || 'text-slate-200'}`}>{value ?? 'N/A'}</p>
        </div>
    );
}

export default function WebsiteMonitorHero({ service }) {
    const insights = useMemo(() => deriveInsights(service), [service]);

    if (!service) {
        return (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-6 h-28 flex items-center justify-center">
                <p className="text-gray-600 text-sm uppercase tracking-widest">Select a sector to monitor</p>
            </div>
        );
    }

    const { name, status, region, metrics, history } = service;

    const statusBorderCls =
        status === 'operational' ? 'border-green-700/40' :
            status === 'degraded' ? 'border-yellow-700/40' :
                'border-red-700/40';

    const dotColor =
        status === 'operational' ? 'bg-green-400' :
            status === 'degraded' ? 'bg-yellow-400' :
                'bg-red-400';

    const statusTextCls =
        status === 'operational' ? 'text-green-400' :
            status === 'degraded' ? 'text-yellow-400' :
                'text-red-400';

    // Build latency history chart data
    const chartData = (history || []).slice(-40).map((p, i) => {
        const lat = parseInt((p.latency || '').replace('ms', ''), 10);
        return {
            i,
            lat: isNaN(lat) ? null : lat,
            status: p.status,
            time: new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
    });

    const avgLat = chartData.filter(d => d.lat).reduce((s, d, _, a) => s + d.lat / a.length, 0);

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload?.length) {
            const d = payload[0].payload;
            return (
                <div className="bg-gray-900 border border-gray-700 px-3 py-2 rounded text-xs shadow-lg">
                    <p className="text-gray-400 mb-1">{d.time}</p>
                    <p className="text-blue-400 font-bold">{d.lat}ms</p>
                    <p className={d.status === 'operational' ? 'text-green-400' : 'text-red-400'}>{d.status}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className={`bg-gray-900 border ${statusBorderCls} rounded-lg p-5 mb-6`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-3 h-3 rounded-full flex-shrink-0 ${dotColor} animate-pulse`} />
                    <div className="min-w-0">
                        <h2 className="text-base font-bold text-slate-100 truncate">{name}</h2>
                        {metrics?.url && (
                            <a href={metrics.url} target="_blank" rel="noopener noreferrer"
                                className="text-xs text-gray-500 hover:text-blue-400 transition truncate block">
                                {metrics.url}
                            </a>
                        )}
                    </div>
                    {region && <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded flex-shrink-0">{region}</span>}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    {metrics?.httpStatus && (
                        <span className="text-xs font-mono text-gray-400">HTTP {metrics.httpStatus}</span>
                    )}
                    {metrics?.httpVersion && (
                        <span className="text-xs text-gray-600">{metrics.httpVersion}</span>
                    )}
                    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded border border-current ${statusTextCls}`}>
                        {status}
                    </span>
                </div>
            </div>

            {/* DevTools Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-5">
                <MetricItem label="Total Latency" value={metrics?.latency} highlight="text-blue-400" />
                <MetricItem label="TTFB" value={metrics?.ttfb} highlight={
                    metrics?.ttfb && parseInt(metrics.ttfb) > 800 ? 'text-red-400' :
                        metrics?.ttfb && parseInt(metrics.ttfb) > 400 ? 'text-yellow-400' : 'text-green-400'
                } />
                <MetricItem label="Download" value={metrics?.downloadTime} />
                <MetricItem label="Payload" value={metrics?.contentLength} />
                <MetricItem label="Compressed" value={
                    metrics?.compressed === true ? 'Yes ✓' :
                        metrics?.compressed === false ? 'No ✗' : 'N/A'
                } highlight={metrics?.compressed ? 'text-green-400' : 'text-yellow-400'} />
                <MetricItem label="Redirects" value={metrics?.redirectCount ?? 'N/A'} highlight={
                    metrics?.redirectCount > 0 ? 'text-yellow-400' : 'text-green-400'
                } />
                <MetricItem label="Server" value={metrics?.serverHeader} />
                <MetricItem label="Uptime" value={metrics?.uptimePercentage || metrics?.uptime} />
            </div>

            {/* Latency History Chart */}
            {chartData.length > 1 && (
                <div className="mb-5">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Response Latency History</p>
                    <div className="h-40 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} minTickGap={30} />
                                <YAxis tick={{ fontSize: 10, fill: '#475569' }} tickLine={false} axisLine={false} unit="ms" width={45} />
                                <Tooltip content={<CustomTooltip />} />
                                {avgLat > 0 && (
                                    <ReferenceLine y={Math.round(avgLat)} stroke="#475569" strokeDasharray="4 4"
                                        label={{ value: `avg ${Math.round(avgLat)}ms`, fill: '#64748b', fontSize: 10, position: 'right' }} />
                                )}
                                <Area type="monotone" dataKey="lat" stroke="#3b82f6" strokeWidth={2}
                                    fill="url(#latGrad)" dot={false} isAnimationActive={false} connectNulls />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Optimization Insights */}
            {insights.length > 0 && (
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Web-Dev Optimisation Insights</p>
                    <div className="space-y-2">
                        {insights.map((ins, i) => {
                            const style = LEVEL_STYLE[ins.level] || LEVEL_STYLE.good;
                            return (
                                <div key={i} className={`flex gap-2 items-start px-3 py-2 rounded border text-xs ${style.cls}`}>
                                    <span className="flex-shrink-0 font-bold">{style.icon}</span>
                                    <span>{ins.text}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
