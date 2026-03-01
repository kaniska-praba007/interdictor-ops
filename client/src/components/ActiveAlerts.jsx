import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime);

const SEVERITY_ORDER = { down: 0, degraded: 1, operational: 2 };

function severityColor(status) {
    if (status === 'down') return 'border-red-500 bg-red-950/30 text-red-400';
    if (status === 'degraded') return 'border-yellow-500 bg-yellow-950/30 text-yellow-400';
    return 'border-green-500 bg-green-950/30 text-green-400';
}

function severityBadge(status) {
    if (status === 'down') return 'bg-red-900/60 text-red-300 border-red-700';
    if (status === 'degraded') return 'bg-yellow-900/60 text-yellow-300 border-yellow-700';
    return 'bg-green-900/60 text-green-300 border-green-700';
}

function LiveTimer({ openedAt }) {
    const [elapsed, setElapsed] = useState('');

    useEffect(() => {
        const update = () => setElapsed(dayjs(openedAt).fromNow(true));
        update();
        const id = setInterval(update, 30000);
        return () => clearInterval(id);
    }, [openedAt]);

    return <span className="tabular-nums">{elapsed}</span>;
}

export default function ActiveAlerts({ incidents }) {
    const active = (incidents || [])
        .filter(i => i.status === 'active')
        .sort((a, b) => (SEVERITY_ORDER[a.status] ?? 99) - (SEVERITY_ORDER[b.status] ?? 99));

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 h-full">
            <div className="flex items-center gap-2 mb-4">
                <span className={`w-2 h-2 rounded-full ${active.length > 0 ? 'bg-red-500 animate-pulse' : 'bg-gray-600'}`} />
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Active Alerts</h2>
                {active.length > 0 && (
                    <span className="ml-auto text-xs font-bold text-red-400 bg-red-950/40 border border-red-800 rounded px-2 py-0.5">
                        {active.length}
                    </span>
                )}
            </div>

            {active.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-center">
                    <div className="text-green-500 text-3xl mb-2">✓</div>
                    <p className="text-gray-500 text-sm">No active alerts</p>
                    <p className="text-gray-700 text-xs mt-1">All sectors nominal</p>
                </div>
            ) : (
                <div className="space-y-3 overflow-y-auto max-h-96">
                    <AnimatePresence>
                        {active.map(incident => (
                            <motion.div
                                key={incident.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className={`border rounded-md p-3 ${severityColor(incident.status)}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <p className="font-bold text-sm text-slate-200 truncate pr-2">{incident.serviceName}</p>
                                    <span className={`text-xs font-bold uppercase px-1.5 py-0.5 rounded border flex-shrink-0 ${severityBadge(incident.status)}`}>
                                        {incident.status}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-400 truncate">{incident.description}</p>
                                <p className="text-xs text-gray-600 mt-1">
                                    Open for: <LiveTimer openedAt={incident.openedAt} />
                                </p>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
