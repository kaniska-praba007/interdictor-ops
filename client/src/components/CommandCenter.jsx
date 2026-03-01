import { motion } from 'framer-motion';

const RISK_LEVELS = [
    { threshold: 90, label: 'NOMINAL', color: 'text-green-400', border: 'border-green-500/30', bg: 'bg-green-950/20' },
    { threshold: 70, label: 'ELEVATED', color: 'text-yellow-400', border: 'border-yellow-500/30', bg: 'bg-yellow-950/20' },
    { threshold: 0, label: 'CRITICAL', color: 'text-red-400', border: 'border-red-500/30', bg: 'bg-red-950/20' },
];

function getRisk(score) {
    return RISK_LEVELS.find(r => score >= r.threshold) || RISK_LEVELS[2];
}

export default function CommandCenter({ insights }) {
    if (!insights) {
        return (
            <div className="w-full h-40 flex items-center justify-center rounded-lg bg-gray-900 border border-gray-800 mb-6 animate-pulse">
                <p className="text-gray-600 tracking-widest uppercase text-sm">Establishing uplink...</p>
            </div>
        );
    }

    const { healthScore, activeIncidents, averageLatencyAcrossServices } = insights;
    const risk = getRisk(healthScore ?? 100);

    return (
        <div className={`w-full rounded-xl border ${risk.border} ${risk.bg} backdrop-blur-sm mb-6 p-6 shadow-lg`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-xs font-bold text-blue-400 tracking-[0.3em] uppercase">Interdictor Command Net</span>
                </div>
                <span className={`text-xs font-bold tracking-widest uppercase px-3 py-1 rounded border ${risk.border} ${risk.color}`}>
                    Risk: {risk.label}
                </span>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-6">
                {/* Health Score */}
                <div className="text-center">
                    <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Fleet Integrity</p>
                    <motion.div
                        key={healthScore}
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                        className={`text-6xl font-black tabular-nums ${risk.color}`}
                    >
                        {healthScore ?? '—'}
                        <span className="text-3xl font-bold text-gray-500">%</span>
                    </motion.div>
                </div>

                {/* Active Incidents */}
                <div className="text-center flex flex-col items-center justify-center border-x border-gray-800">
                    <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Active Incidents</p>
                    <motion.div
                        key={activeIncidents}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className={`text-5xl font-black ${activeIncidents > 0 ? 'text-red-400' : 'text-green-400'}`}
                    >
                        {activeIncidents ?? 0}
                    </motion.div>
                    <p className="text-xs text-gray-600 mt-1">{activeIncidents > 0 ? 'Sectors under alert' : 'All clear'}</p>
                </div>

                {/* Avg Latency */}
                <div className="text-center flex flex-col items-center justify-center">
                    <p className="text-gray-500 text-xs uppercase tracking-widest mb-2">Avg Latency</p>
                    <motion.div
                        key={averageLatencyAcrossServices}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="text-5xl font-black text-blue-400"
                    >
                        {averageLatencyAcrossServices ?? 'N/A'}
                    </motion.div>
                    <p className="text-xs text-gray-600 mt-1">System-wide avg</p>
                </div>
            </div>
        </div>
    );
}
