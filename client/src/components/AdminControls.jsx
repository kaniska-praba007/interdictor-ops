import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

export default function AdminControls({ regions, selectedRegion, onRegionChange, hiddenServices, onToggleService, services, onRefresh }) {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleAddMonitor = async (e) => {
        e.preventDefault();
        if (!name.trim() || !url.trim()) return;
        setLoading(true);
        try {
            await api.post('/monitor/add', { name, url });
            setName('');
            setUrl('');
            showToast(`Monitor added: ${name}`);
            if (onRefresh) onRefresh();
        } catch (err) {
            showToast(err.response?.data?.error || 'Failed to add monitor', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 space-y-6 relative">
            {/* Toast */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`absolute top-2 right-2 text-xs font-bold px-3 py-2 rounded border z-50 ${toast.type === 'error'
                                ? 'bg-red-950 text-red-300 border-red-700'
                                : 'bg-green-950 text-green-300 border-green-700'
                            }`}
                    >
                        {toast.msg}
                    </motion.div>
                )}
            </AnimatePresence>

            <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-3 flex items-center gap-2">
                    <span>⌨</span> Admin Controls
                </h3>
            </div>

            {/* Add Website Monitor */}
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Add Website Monitor</p>
                <form onSubmit={handleAddMonitor} className="space-y-2">
                    <input
                        type="text"
                        placeholder="Service Name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                    />
                    <input
                        type="url"
                        placeholder="https://example.com"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-600 focus:outline-none focus:border-blue-500"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2 text-xs font-bold uppercase tracking-wider bg-blue-900/60 border border-blue-700 text-blue-300 rounded hover:bg-blue-800/60 transition disabled:opacity-40"
                    >
                        {loading ? 'Deploying probe...' : '+ Deploy Monitor'}
                    </button>
                </form>
            </div>

            {/* Region Filter */}
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Sector Filter</p>
                <select
                    value={selectedRegion}
                    onChange={e => onRegionChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-800 border border-gray-700 rounded text-white focus:outline-none focus:border-blue-500"
                >
                    <option value="all">All Sectors</option>
                    {(regions || []).map(r => (
                        <option key={r} value={r}>{r}</option>
                    ))}
                </select>
            </div>

            {/* Service Toggle */}
            <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Service Visibility</p>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {(services || []).map(svc => (
                        <label key={svc.id} className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="checkbox"
                                checked={!hiddenServices.has(svc.id)}
                                onChange={() => onToggleService(svc.id)}
                                className="accent-blue-500"
                            />
                            <span className="text-xs text-gray-400 group-hover:text-gray-200 transition truncate">{svc.name}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
