import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

export default function MetricChart({ history }) {
    if (!history || history.length === 0) {
        return <div className="h-32 flex items-center justify-center text-sm text-gray-500">Awaiting metrics...</div>;
    }

    // Parse data for charting
    const chartData = history.map(point => {
        // Convert '45ms' string to 45 integer
        const latencyVal = parseInt(point.latency.replace('ms', ''), 10) || 0;

        // Convert status to stepped value for availability area chart
        const statusVal = point.status === 'operational' ? 1
            : point.status === 'degraded' ? 0.5
                : 0;

        return {
            time: new Date(point.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            latency: latencyVal,
            statusLevel: statusVal,
            rawStatus: point.status
        };
    });

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-gray-900 border border-gray-700 p-2 rounded shadow-lg text-xs z-50">
                    <p className="text-gray-300 font-bold mb-1">{label}</p>
                    <p className="text-blue-400">Latency: {payload[0].value}ms</p>
                    <p className="text-green-400">Status: {payload[1].payload.rawStatus}</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="h-40 w-full mt-4 bg-gray-950/50 rounded p-2 border border-gray-800/50">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorStatus" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} minTickGap={30} />
                    <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} width={35} />
                    <YAxis yAxisId="right" orientation="right" hide domain={[0, 1.2]} />
                    <Tooltip content={<CustomTooltip />} />

                    {/* Latency Line */}
                    <Area yAxisId="left" type="monotone" dataKey="latency" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLatency)" isAnimationActive={false} />

                    {/* Status Overlay (Stepped) */}
                    <Area yAxisId="right" type="stepAfter" dataKey="statusLevel" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorStatus)" isAnimationActive={false} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
