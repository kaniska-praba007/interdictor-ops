export default function IncidentTimeline({ incidents }) {
    if (!incidents || incidents.length === 0) {
        return (
            <div className="p-6 bg-gray-900 border border-gray-800 rounded-lg mt-8 hidden md:block">
                <h2 className="text-xl font-bold text-slate-100 mb-4 uppercase tracking-wide">Incident Timeline</h2>
                <p className="text-gray-500 text-sm">No recent incidents detected. All systems operating optimally.</p>
            </div>
        );
    }

    return (
        <div className="p-6 bg-gray-900 border border-gray-800 rounded-lg mt-8">
            <h2 className="text-xl font-bold text-slate-100 mb-6 uppercase tracking-wide">Incident Timeline</h2>

            <div className="relative border-l border-gray-700 ml-3 space-y-6">
                {incidents.map((incident) => (
                    <div key={incident.id} className="pl-6 relative">
                        {/* Timeline dot */}
                        <div className={`absolute w-3 h-3 rounded-full -left-1.5 top-1.5 ${incident.status === 'active' ? 'bg-red-500 animate-pulse' : 'bg-green-500'
                            }`}></div>

                        <div className="bg-gray-800 p-4 rounded-md border border-gray-700">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-slate-200">{incident.serviceName}</h3>
                                <span className={`text-xs px-2 py-1 rounded uppercase font-semibold ${incident.status === 'active' ? 'bg-red-950 text-red-400 border border-red-900' : 'bg-green-950 text-green-400 border border-green-900'
                                    }`}>
                                    {incident.status}
                                </span>
                            </div>

                            <p className="text-sm text-gray-400 mb-3">{incident.description}</p>

                            <div className="flex text-xs text-gray-500 gap-4">
                                <div>
                                    <span className="font-semibold">Opened:</span> {new Date(incident.openedAt).toLocaleString()}
                                </div>
                                {incident.resolvedAt && (
                                    <div>
                                        <span className="font-semibold text-green-600">Resolved:</span> {new Date(incident.resolvedAt).toLocaleString()}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
