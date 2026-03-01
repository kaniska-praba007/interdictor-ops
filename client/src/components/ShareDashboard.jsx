import { useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function ShareDashboard() {
    const [publicUrl, setPublicUrl] = useState('');
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/share/create');
            const url = `${window.location.origin}/public/${res.data.token}`;
            setPublicUrl(url);
            setCopied(false);
        } catch (err) {
            setError('Failed to generate link — check your admin session.');
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (!publicUrl) return;
        navigator.clipboard.writeText(publicUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 3000);
        });
    };

    return (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-purple-400 flex items-center gap-2">
                <span>🔗</span> Viewer Share Link
            </h3>

            <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full py-2 text-xs font-bold uppercase tracking-wider bg-purple-900/40 border border-purple-700 text-purple-300 rounded hover:bg-purple-800/50 transition disabled:opacity-40"
            >
                {loading ? 'Generating...' : 'Generate Viewer Link'}
            </button>

            {error && <p className="text-xs text-red-400">{error}</p>}

            {publicUrl && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2"
                >
                    <div className="flex items-center gap-2 bg-gray-800 border border-gray-700 rounded px-3 py-2">
                        <p className="text-xs text-gray-300 truncate flex-1 font-mono">{publicUrl}</p>
                    </div>
                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleCopy}
                        className={`w-full py-2 text-xs font-bold uppercase tracking-wider rounded border transition ${copied
                                ? 'bg-green-950/40 border-green-600 text-green-400'
                                : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500'
                            }`}
                    >
                        {copied ? 'Copied ✓' : 'Copy to Clipboard'}
                    </motion.button>
                </motion.div>
            )}
        </div>
    );
}
