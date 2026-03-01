export default function SystemOverview({ healthScore, activeIncidentsCount }) {
    // Determine color based on threshold
    const scoreColor =
        healthScore >= 90 ? 'text-green-500' :
            healthScore >= 70 ? 'text-orange-500' : 'text-red-500';

    return (
        <div className="flex flex-col md:flex-row gap-6 mb-8">
            <div className="flex-1 p-6 bg-gray-900 border border-gray-800 rounded-lg shadow flex items-center justify-between">
                <div>
                    <h2 className="text-gray-400 font-semibold mb-1 uppercase tracking-wider text-sm">System Health Score</h2>
                    <div className="text-sm text-gray-500 mt-2">Weighted Availability</div>
                </div>
                <div className={`text-5xl font-bold ${scoreColor}`}>
                    {healthScore || 0}%
                </div>
            </div>

            <div className="flex-1 p-6 bg-gray-900 border border-gray-800 rounded-lg shadow flex items-center justify-between">
                <div>
                    <h2 className="text-gray-400 font-semibold mb-1 uppercase tracking-wider text-sm">Active Incidents</h2>
                    <div className="text-sm text-gray-500 mt-2">Open Issues</div>
                </div>
                <div className={`text-5xl font-bold ${activeIncidentsCount > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    {activeIncidentsCount || 0}
                </div>
            </div>
        </div>
    );
}
