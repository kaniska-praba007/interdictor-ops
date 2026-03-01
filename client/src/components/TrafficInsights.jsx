import {
    AreaChart, Area, LineChart, Line, BarChart, Bar,
    XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import dayjs from 'dayjs';

const CustomTooltip = ({ active, payload, label, unit }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-gray-900 border border-gray-700 px-3 py-2 rounded shadow text-xs">
                <p className="text-gray-400 mb-1">{label}</p>
                <p className="text-blue-400 font-bold">{payload[0].value}{unit}</p>
            </div>
        );
    }
    return null;
};

export default function TrafficInsights({ services }) {
    // Aggregate history from ALL services
    const allHistory = (services || []).flatMap(s => s.history || []);

    // Group by minute bucket
    const byMinute = {};
    allHistory.forEach(p => {
        const key = dayjs(p.timestamp).format('HH:mm');
        if (!byMinute[key]) byMinute[key] = { time: key, latencies: [], statuses: [] };
        const lat = parseInt((p.latency || '').replace('ms', ''), 10);
        if (!isNaN(lat) && lat > 0) byMinute[key].latencies.push(lat);
        byMinute[key].statuses.push(p.status);
    });

    const chartData = Object.entries(byMinute)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-30)
        .map(([time, v]) => {
            const avgLat = v.latencies.length
                ? Math.round(v.latencies.reduce((s, x) => s + x, 0) / v.latencies.length)
                : 0;
            const upPct = v.statuses.length
                ? Math.round((v.statuses.filter(s => s === 'operational').length / v.statuses.length) * 100)
                : 100;
            // Simulated volume = proportional to number of data points captured that minute
            const volume = v.latencies.length;
            return { time, avgLat, upPct, volume };
        });

    if (chartData.length === 0) {
        return (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-6">
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Traffic & Performance</h2>
                <p className="text-gray-600 text-sm text-center py-8">Awaiting telemetry — charts will populate after first poll cycle.</p>
            </div>
        );
    }

    const axisStyle = { fontSize: 10, fill: '#475569' };

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Traffic & Performance Analytics</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Latency Trend */}
                <div>
                    <p className="text-xs text-gray-500 uppercase mb-3">Latency Trend (ms)</p>
                    <ResponsiveContainer width="100%" height={120}>
                        <LineChart data={chartData} margin={{ left: -15, right: 5 }}>
                            <XAxis dataKey="time" tick={axisStyle} tickLine={false} axisLine={false} minTickGap={20} />
                            <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
                            <Tooltip content={<CustomTooltip unit="ms" />} />
                            <Line type="monotone" dataKey="avgLat" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Uptime */}
                <div>
                    <p className="text-xs text-gray-500 uppercase mb-3">Availability (%)</p>
                    <ResponsiveContainer width="100%" height={120}>
                        <AreaChart data={chartData} margin={{ left: -15, right: 5 }}>
                            <defs>
                                <linearGradient id="upGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="time" tick={axisStyle} tickLine={false} axisLine={false} minTickGap={20} />
                            <YAxis domain={[0, 100]} tick={axisStyle} tickLine={false} axisLine={false} />
                            <Tooltip content={<CustomTooltip unit="%" />} />
                            <Area type="monotone" dataKey="upPct" stroke="#22c55e" fill="url(#upGrad)" strokeWidth={2} dot={false} isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Simulated Volume */}
                <div>
                    <p className="text-xs text-gray-500 uppercase mb-3">Request Volume (est.)</p>
                    <ResponsiveContainer width="100%" height={120}>
                        <BarChart data={chartData} margin={{ left: -15, right: 5 }}>
                            <XAxis dataKey="time" tick={axisStyle} tickLine={false} axisLine={false} minTickGap={20} />
                            <YAxis tick={axisStyle} tickLine={false} axisLine={false} />
                            <Tooltip content={<CustomTooltip unit="" />} />
                            <Bar dataKey="volume" fill="#6366f1" radius={[2, 2, 0, 0]} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
