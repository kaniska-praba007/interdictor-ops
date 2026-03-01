import { motion } from 'framer-motion';

export default function SystemInsights({ insights }) {
    if (!insights) return null;

    const {
        healthScore,
        totalServices,
        operationalCount,
        degradedCount,
        downCount,
        activeIncidents,
        averageLatencyAcrossServices,
        mostUnstableService
    } = insights;

    // Determine health score color securely
    const scoreColor =
        healthScore >= 90 ? 'text-green-500 shadow-green-500/50' :
            healthScore >= 70 ? 'text-yellow-500 shadow-yellow-500/50' : 'text-red-500 shadow-red-500/50';

    return (
        <div className="w-full bg-gray-900 border border-gray-800 rounded-lg shadow-lg mb-8 p-6 text-slate-200">

            {/* Top Banner: Health Score & Latency */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-gray-950 p-6 rounded border border-gray-800 mb-6">
                <div className="text-center md:text-left">
                    <h2 className="text-xl text-gray-400 font-bold uppercase tracking-widest mb-2">System Health Index</h2>
                    <div className="flex items-baseline justify-center md:justify-start">
                        {/* Animated Score */}
                        <motion.span
                            key={healthScore} // Re-animates when score changes
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 200, damping: 10 }}
                            className={`text-6xl font-black ${scoreColor} drop-shadow-lg`}
                        >
                            {healthScore}
                        </motion.span>
                        <span className="text-3xl font-bold text-gray-600 ml-1">%</span>
                    </div>
                </div>

                <div className="mt-6 md:mt-0 flex gap-8 text-center md:text-right">
                    <div>
                        <p className="text-gray-500 text-sm font-semibold uppercase tracking-widest">Active Incidents</p>
                        <p className={`text-4xl font-bold ${activeIncidents > 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {activeIncidents}
                        </p>
                    </div>
                    <div>
                        <p className="text-gray-500 text-sm font-semibold uppercase tracking-widest">Avg Latency</p>
                        <p className="text-4xl font-bold text-blue-400">{averageLatencyAcrossServices}</p>
                    </div>
                </div>
            </div>

            {/* Grid Status Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-800 p-4 rounded text-center border-t-2 border-slate-700 hover:border-blue-500 transition-colors">
                    <p className="text-gray-400 text-xs uppercase mb-1">Total Monitored</p>
                    <p className="text-2xl font-semibold text-slate-300">{totalServices}</p>
                </div>
                <div className="bg-gray-800 p-4 rounded text-center border-t-2 border-slate-700 hover:border-green-500 transition-colors">
                    <p className="text-gray-400 text-xs uppercase mb-1">Operational</p>
                    <p className="text-2xl font-semibold text-green-400">{operationalCount}</p>
                </div>
                <div className="bg-gray-800 p-4 rounded text-center border-t-2 border-slate-700 hover:border-yellow-500 transition-colors">
                    <p className="text-gray-400 text-xs uppercase mb-1">Degraded</p>
                    <p className="text-2xl font-semibold text-yellow-500">{degradedCount}</p>
                </div>
                <div className="bg-gray-800 p-4 rounded text-center border-t-2 border-slate-700 hover:border-red-500 transition-colors">
                    <p className="text-gray-400 text-xs uppercase mb-1">Critical Down</p>
                    <p className="text-2xl font-semibold text-red-500">{downCount}</p>
                </div>
            </div>

            {/* Unstable Service Spotlight */}
            {mostUnstableService && mostUnstableService.metrics.incidentCount > 0 && (
                <div className="bg-red-950/20 border border-red-900/50 p-4 rounded flex justify-between items-center">
                    <div>
                        <h3 className="text-red-400 font-bold uppercase text-sm mb-1 tracking-wider">⚠️ Critical Warning - Most Unstable Sector</h3>
                        <p className="text-slate-300">
                            <span className="font-semibold text-white">{mostUnstableService.name}</span> currently holds the lowest reliability score.
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-3xl font-bold text-red-500">{mostUnstableService.metrics.incidentCount}</p>
                        <p className="text-red-800 text-xs uppercase font-bold">Incidents</p>
                    </div>
                </div>
            )}
        </div>
    );
}
