import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const METHOD_LABELS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

export default function BackendToolsPanel({ services, onRefresh, isAdmin }) {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [region, setRegion] = useState('global');
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [deleting, setDeleting] = useState(null);

    // Backend tools: anything NOT a website probe
    const backends = (services || []).filter(s =>
        s.metrics?.serviceType === 'backend' ||
        s.id.startsWith('svc-github') ||
        s.id.startsWith('svc-cloudflare') ||
        s.id.startsWith('svc-tool-')
    );

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!name.trim() || !url.trim()) return;
        setLoading(true);
        try {
            await api.post('/services/add', { name, url, region });
            setName(''); setUrl(''); setRegion('global');
            showToast(`✓ Backend tool added: ${name}`);
            if (onRefresh) onRefresh();
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to add', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (svc) => {
        if (!window.confirm(`Remove backend service "${svc.name}"?`)) return;
        setDeleting(svc.id);
        try {
            await api.delete(`/services/${svc.id}`);
            showToast(`✓ ${svc.name} removed`);
            if (onRefresh) onRefresh();
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to remove', 'error');
        } finally {
            setDeleting(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-base font-bold text-slate-100">Backend Tools</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Monitor APIs, microservices, and internal infrastructure endpoints</p>
                </div>
                <AnimatePresence>
                    {toast && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            className={`text-xs font-bold px-3 py-2 rounded border ${toast.type === 'error'
                                ? 'bg-red-950 text-red-300 border-red-700'
                                : 'bg-green-950 text-green-300 border-green-700'
                                }`}
                        >
                            {toast.msg}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Add form */}
            {isAdmin && (
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Register Backend Service</p>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                            type="text"
                            placeholder="Service name (e.g. Auth API)"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="col-span-1 sm:col-span-2 px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            placeholder="https://api.example.com/health"
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            className="col-span-1 px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            placeholder="Region (e.g. us-east-1)"
                            value={region}
                            onChange={e => setRegion(e.target.value)}
                            className="col-span-1 px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="col-span-1 sm:col-span-4 py-2 text-xs font-bold uppercase tracking-wider bg-indigo-900/60 border border-indigo-700 text-indigo-300 rounded hover:bg-indigo-800/60 transition disabled:opacity-40"
                        >
                            {loading ? 'Registering...' : '⚙ Register Service'}
                        </button>
                    </form>
                </div>
            )}

            {/* Backend list */}
            {backends.length === 0 ? (
                <div className="text-center py-16 text-gray-600">
                    <p className="text-3xl mb-3">⚙</p>
                    <p className="text-sm">No backend services registered.</p>
                    <p className="text-xs mt-1">Register an API or microservice above to track it.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {backends.map(svc => {
                        const isSystemManaged = svc.id.startsWith('svc-github') || svc.id.startsWith('svc-cloudflare');
                        const statusColor =
                            svc.status === 'operational' ? 'border-green-700/40' :
                                svc.status === 'degraded' ? 'border-yellow-700/40' :
                                    'border-red-700/40';
                        const dotColor =
                            svc.status === 'operational' ? 'bg-green-400' :
                                svc.status === 'degraded' ? 'bg-yellow-400' : 'bg-red-400';

                        const statusLabel =
                            svc.status === 'operational' ? 'OPERATIONAL' :
                                svc.status === 'degraded' ? 'PARTIAL OUTAGE' :
                                    'DOWN';
                        const statusTextColor =
                            svc.status === 'operational' ? 'text-green-400' :
                                svc.status === 'degraded' ? 'text-yellow-400' : 'text-red-400';

                        return (
                            <motion.div
                                key={svc.id}
                                layout
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`bg-gray-900 border ${statusColor} rounded-lg p-4`}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2 min-w-0">
                                        {(svc.metrics?.serviceType !== 'backend' || svc.status !== 'operational') && (
                                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dotColor} animate-pulse`} />
                                        )}
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-100 text-sm truncate">{svc.name}</p>
                                            {svc.region && (
                                                <span className="text-xs text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">{svc.region}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {(svc.metrics?.serviceType !== 'backend' || svc.status !== 'operational') && (
                                            <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded border border-current ${statusTextColor}`}>{statusLabel}</span>
                                        )}
                                        {isAdmin && !isSystemManaged && (
                                            <button
                                                onClick={() => handleDelete(svc)}
                                                disabled={deleting === svc.id}
                                                className="text-gray-400 hover:text-red-500 transition text-2xl leading-none p-1 px-2 disabled:opacity-40"
                                                title="Remove service"
                                            >
                                                {deleting === svc.id ? '…' : '×'}
                                            </button>
                                        )}
                                        {isSystemManaged && (
                                            <span className="text-xs text-gray-600 italic" title="Managed by adapter">auto</span>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-xs">
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <p className="text-gray-500 uppercase tracking-wider mb-0.5" style={{ fontSize: '9px' }}>Latency</p>
                                        <p className="text-blue-400 font-bold">{svc.metrics?.latency || svc.metrics?.avgLatency || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <p className="text-gray-500 uppercase tracking-wider mb-0.5" style={{ fontSize: '9px' }}>Uptime</p>
                                        <p className="text-slate-200 font-bold">{svc.metrics?.uptimePercentage || svc.metrics?.uptime || 'N/A'}</p>
                                    </div>
                                    <div className="bg-gray-800/50 rounded p-2">
                                        <p className="text-gray-500 uppercase tracking-wider mb-0.5" style={{ fontSize: '9px' }}>Incidents</p>
                                        <p className={`font-bold ${(svc.metrics?.incidentCount || 0) > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                            {svc.metrics?.incidentCount ?? 0}
                                        </p>
                                    </div>
                                </div>

                                {svc.metrics?.url && (
                                    <p className="text-xs text-gray-600 font-mono mt-2 truncate">{svc.metrics.url}</p>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
