import { useMemo } from 'react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

function computeTrendArrow(history) {
    if (!history || history.length < 2) return '→';
    const recent = history.slice(-5);
    const lats = recent.map(p => parseInt((p.latency || '').replace('ms', ''), 10)).filter(n => !isNaN(n) && n > 0);
    if (lats.length < 2) return '→';
    const delta = lats[lats.length - 1] - lats[0];
    if (delta > 20) return '↑';
    if (delta < -20) return '↓';
    return '→';
}

function stabilityLabel(incidentCount) {
    if (incidentCount === 0) return { label: 'Stable', cls: 'text-green-400 border-green-800 bg-green-950/30' };
    if (incidentCount < 3) return { label: 'Warning', cls: 'text-yellow-400 border-yellow-800 bg-yellow-950/30' };
    return { label: 'Unstable', cls: 'text-red-400 border-red-800 bg-red-950/30' };
}

function trendColor(arrow) {
    if (arrow === '↑') return 'text-red-400';
    if (arrow === '↓') return 'text-green-400';
    return 'text-gray-400';
}

export default function ServiceCard({ service }) {
    const { name, status, region, metrics, lastUpdated, history } = service;

    const statusBorderColor =
        status === 'operational' ? 'border-green-500' :
            status === 'degraded' ? 'border-yellow-500' :
                'border-red-500';

    const statusTextColor =
        status === 'operational' ? 'text-green-400' :
            status === 'degraded' ? 'text-yellow-400' :
                'text-red-400';

    const statusLabel =
        status === 'operational' ? 'OPERATIONAL' :
            status === 'degraded' ? 'PARTIAL OUTAGE' :
                'DOWN';

    const dotColor =
        status === 'operational' ? 'bg-green-400' :
            status === 'degraded' ? 'bg-yellow-400' :
                'bg-red-400';

    const trend = useMemo(() => computeTrendArrow(history), [history]);
    const stability = stabilityLabel(metrics?.incidentCount ?? 0);

    // Build sparkline data from history
    const sparkData = useMemo(() => {
        if (!history) return [];
        return history.slice(-20).map((p, i) => ({
            i,
            lat: parseInt((p.latency || '').replace('ms', ''), 10) || 0,
        }));
    }, [history]);

    return (
        <motion.div
            whileHover={{ scale: 1.01, boxShadow: '0 0 16px rgba(59,130,246,0.12)' }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className={`bg-gray-900 border border-l-4 ${statusBorderColor} border-gray-800 rounded-lg p-4 flex flex-col gap-3`}
        >
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-slate-100 text-base leading-tight">{name}</h3>
                    {region && <span className="text-xs text-gray-500">{region}</span>}
                </div>
                {(service.metrics?.serviceType !== 'backend' || status !== 'operational') && (
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`w-2 h-2 rounded-full ${dotColor} animate-pulse`} />
                        <span className={`text-xs font-bold uppercase ${statusTextColor}`}>{statusLabel}</span>
                    </div>
                )}
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                    <p className="text-gray-500 uppercase tracking-wider">Latency</p>
                    <p className="font-semibold text-slate-200 flex items-center gap-1">
                        {metrics?.latency || 'N/A'}
                        <span className={`font-bold ${trendColor(trend)}`}>{trend}</span>
                    </p>
                </div>
                <div>
                    <p className="text-gray-500 uppercase tracking-wider">Uptime</p>
                    <p className="font-semibold text-slate-200">{metrics?.uptimePercentage || metrics?.uptime || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-gray-500 uppercase tracking-wider">Stability</p>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded border ${stability.cls}`}>
                        {stability.label}
                    </span>
                </div>
            </div>

            {/* Sparkline */}
            {sparkData.length > 1 ? (
                <div className="h-12 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={sparkData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id={`spark-${name}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="lat" stroke="#3b82f6" strokeWidth={1.5} fill={`url(#spark-${name})`} dot={false} isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <div className="h-12 flex items-center">
                    <p className="text-xs text-gray-700 italic">Awaiting history data...</p>
                </div>
            )}

            {/* Footer */}
            <div className="flex justify-between text-xs text-gray-600 border-t border-gray-800 pt-2">
                <span>Incidents: <span className={metrics?.incidentCount > 0 ? 'text-red-400' : 'text-gray-400'}>{metrics?.incidentCount ?? 0}</span></span>
                <span>{new Date(lastUpdated).toLocaleTimeString()}</span>
            </div>
        </motion.div>
    );
}
