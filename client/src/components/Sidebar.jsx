import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
    { id: 'overview', label: 'Command Overview', icon: '⬡' },
    { id: 'websites', label: 'Website Monitor', icon: '🌐' },
    { id: 'backends', label: 'Backend Tools', icon: '⚙' },
    { id: 'alerts', label: 'Active Alerts', icon: '⚠' },
    { id: 'timeline', label: 'Incident Log', icon: '📋' },
    { id: 'share', label: 'Share Dashboard', icon: '🔗' },
];

export default function Sidebar({ activeView, onNavigate, role, username }) {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <motion.aside
            animate={{ width: collapsed ? 56 : 220 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="h-screen bg-gray-950 border-r border-gray-800 flex flex-col sticky top-0 flex-shrink-0 overflow-hidden z-20"
        >
            {/* Logo + collapse button */}
            <div className="flex items-center justify-between px-3 py-4 border-b border-gray-800 min-h-[57px]">
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2 overflow-hidden"
                        >
                            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse flex-shrink-0" />
                            <span className="text-xs font-bold tracking-[0.25em] text-blue-400 uppercase whitespace-nowrap">
                                Interdictor
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={() => setCollapsed(c => !c)}
                    className="text-gray-500 hover:text-gray-300 transition text-base w-8 h-8 flex items-center justify-center rounded hover:bg-gray-800 flex-shrink-0"
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {collapsed ? '›' : '‹'}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto overflow-x-hidden">
                {NAV_ITEMS.map(item => {
                    const isActive = activeView === item.id;
                    return (
                        <div key={item.id} className="relative group px-2">
                            <button
                                onClick={() => onNavigate(item.id)}
                                className={`w-full flex items-center gap-3 px-2 py-2.5 rounded-md transition text-left ${isActive
                                        ? 'bg-blue-950/50 text-blue-400 border border-blue-800/50'
                                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                                    }`}
                            >
                                <span className="text-base flex-shrink-0 w-6 text-center">{item.icon}</span>
                                <AnimatePresence>
                                    {!collapsed && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -8 }}
                                            className="text-xs font-medium whitespace-nowrap overflow-hidden"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </button>

                            {/* Tooltip when collapsed */}
                            {collapsed && (
                                <div className="absolute left-14 top-1/2 -translate-y-1/2 bg-gray-800 border border-gray-700 text-gray-200 text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-50 shadow-lg">
                                    {item.label}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Profile section */}
            <div className="border-t border-gray-800 p-2 space-y-1">
                {/* Role badge */}
                <div className="relative group px-2">
                    <div className={`flex items-center gap-3 px-2 py-2 rounded-md ${role === 'admin' ? 'bg-blue-950/30' : 'bg-gray-900'
                        }`}>
                        <span className="text-base flex-shrink-0 w-6 text-center">
                            {role === 'admin' ? '★' : '○'}
                        </span>
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <p className="text-xs font-bold text-slate-200 whitespace-nowrap truncate">
                                        {username || 'Operator'}
                                    </p>
                                    <p className={`text-xs font-bold uppercase tracking-wider ${role === 'admin' ? 'text-blue-400' : 'text-gray-500'
                                        }`}>
                                        {role || 'viewer'}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    {collapsed && (
                        <div className="absolute left-14 bottom-0 bg-gray-800 border border-gray-700 text-gray-200 text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-50 shadow-lg">
                            {username || 'Operator'} · {role || 'viewer'}
                        </div>
                    )}
                </div>

                {/* Logout */}
                <div className="relative group px-2">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-2 py-2 rounded-md text-gray-500 hover:text-red-400 hover:bg-red-950/20 transition text-left"
                    >
                        <span className="text-base flex-shrink-0 w-6 text-center">⏻</span>
                        <AnimatePresence>
                            {!collapsed && (
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-xs font-medium whitespace-nowrap"
                                >
                                    Disconnect
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                    {collapsed && (
                        <div className="absolute left-14 bottom-0 bg-gray-800 border border-gray-700 text-gray-200 text-xs px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-50 shadow-lg">
                            Disconnect
                        </div>
                    )}
                </div>
            </div>
        </motion.aside>
    );
}
