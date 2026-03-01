import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

export default function WebsiteMonitorPanel({ services, onRefresh, isAdmin }) {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const websites = (services || []).filter(s => s.metrics?.serviceType === 'website' ||
        // Backwards compat: if serviceType not set, heuristic check
        (s.id.startsWith('svc-monitor-') || s.metrics?.url));

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!name.trim() || !url.trim()) return;
        setLoading(true);
        try {
            await api.post('/monitor/add', { name, url });
            setName(''); setUrl('');
            showToast(`✓ Monitor added: ${name}`);
            if (onRefresh) onRefresh();
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to add monitor', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (svc) => {
        if (!window.confirm(`Remove monitor for "${svc.name}"?`)) return;
        setDeleting(svc.id);
        try {
            await api.delete(`/monitor/remove/${svc.id}`);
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
                    <h2 className="text-base font-bold text-slate-100">Website Monitor</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Track availability, latency, and performance of external Web URLs</p>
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
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">Add New Monitor</p>
                    <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            placeholder="Monitor name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="flex-1 px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <input
                            type="url"
                            placeholder="https://example.com"
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            className="flex-1 px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-blue-900/60 border border-blue-700 text-blue-300 rounded hover:bg-blue-800/60 transition disabled:opacity-40 whitespace-nowrap"
                        >
                            {loading ? 'Adding...' : '+ Deploy Probe'}
                        </button>
                    </form>
                </div>
            )}

            {/* Website list */}
            {websites.length === 0 ? (
                <div className="text-center py-16 text-gray-600">
                    <p className="text-3xl mb-3">🌐</p>
                    <p className="text-sm">No websites monitored yet.</p>
                    <p className="text-xs mt-1">Deploy a probe above to begin tracking.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {websites.map(svc => {
                        const statusColor =
                            svc.status === 'operational' ? 'border-green-700/40 bg-green-950/10' :
                                svc.status === 'degraded' ? 'border-yellow-700/40 bg-yellow-950/10' :
                                    'border-red-700/40 bg-red-950/10';
                        const dotColor =
                            svc.status === 'operational' ? 'bg-green-400' :
                                svc.status === 'degraded' ? 'bg-yellow-400' : 'bg-red-400';

                        return (
                            <motion.div
                                key={svc.id}
                                layout
                                exit={{ opacity: 0, x: -20 }}
                                className={`border rounded-lg p-4 ${statusColor}`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 min-w-0">
                                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ${dotColor} animate-pulse`} />
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-100 text-sm truncate">{svc.name}</p>
                                            {svc.metrics?.url && (
                                                <a href={svc.metrics.url} target="_blank" rel="noopener noreferrer"
                                                    className="text-xs text-gray-500 hover:text-blue-400 transition font-mono truncate block">
                                                    {svc.metrics.url}
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-xs font-bold text-blue-400">{svc.metrics?.latency || 'N/A'}</p>
                                            {svc.metrics?.ttfb && (
                                                <p className="text-xs text-gray-500">TTFB: {svc.metrics.ttfb}</p>
                                            )}
                                        </div>
                                        <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded border border-current ${svc.status === 'operational' ? 'text-green-400' :
                                            svc.status === 'degraded' ? 'text-yellow-400' : 'text-red-400'
                                            }`}>{svc.status}</span>
                                        {isAdmin && (
                                            <button
                                                onClick={() => handleDelete(svc)}
                                                disabled={deleting === svc.id}
                                                className="text-gray-400 hover:text-red-500 transition text-2xl leading-none disabled:opacity-40 p-1 px-2"
                                                title="Remove monitor"
                                            >
                                                {deleting === svc.id ? '…' : '×'}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* DevTools mini-row */}
                                <div className="mt-3 grid grid-cols-4 gap-2 text-xs">
                                    {[
                                        ['TTFB', svc.metrics?.ttfb],
                                        ['Payload', svc.metrics?.contentLength],
                                        ['Compressed', svc.metrics?.compressed === true ? 'Yes ✓' : svc.metrics?.compressed === false ? 'No ✗' : 'N/A'],
                                        ['Redirects', svc.metrics?.redirectCount ?? 'N/A'],
                                    ].map(([label, val]) => (
                                        <div key={label} className="bg-gray-800/50 rounded p-1.5">
                                            <p className="text-gray-500 uppercase tracking-wider" style={{ fontSize: '9px' }}>{label}</p>
                                            <p className="text-slate-300 font-semibold">{val ?? 'N/A'}</p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
