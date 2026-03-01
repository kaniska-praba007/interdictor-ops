import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

// Layout
import Sidebar from '../components/Sidebar';

// Views / Panels
import CommandCenter from '../components/CommandCenter';
import WebsiteMonitorHero from '../components/WebsiteMonitorHero';
import TrafficInsights from '../components/TrafficInsights';
import ServiceCard from '../components/ServiceCard';
import ActiveAlerts from '../components/ActiveAlerts';
import IncidentTimeline from '../components/IncidentTimeline';
import ShareDashboard from '../components/ShareDashboard';
import WebsiteMonitorPanel from '../components/WebsiteMonitorPanel';
import BackendToolsPanel from '../components/BackendToolsPanel';

export default function Dashboard() {
    const [services, setServices] = useState([]);
    const [incidents, setIncidents] = useState([]);
    const [insights, setInsights] = useState(null);
    const [error, setError] = useState('');
    const [activeView, setActiveView] = useState('overview');
    const [featuredServiceId, setFeaturedServiceId] = useState(null);
    const navigate = useNavigate();

    const role = localStorage.getItem('role') || 'viewer';
    const username = localStorage.getItem('username') || localStorage.getItem('role') || 'Operator';
    const isAdmin = role === 'admin';

    const fetchData = useCallback(async () => {
        try {
            const [servicesRes, insightsRes] = await Promise.all([
                api.get('/services'),
                api.get('/system/insights'),
            ]);
            setServices(servicesRes.data.services || []);
            setIncidents(servicesRes.data.incidents || []);
            setInsights(insightsRes.data);
            setError('');
        } catch (err) {
            setError(`Connection error: ${err.message}`);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/login'); return; }
        fetchData();
        const intervalId = setInterval(fetchData, 30000);
        return () => clearInterval(intervalId);
    }, []);

    const featuredService = useMemo(() =>
        services.find(s => s.id === featuredServiceId) || services[0] || null,
        [services, featuredServiceId]);

    const renderView = () => {
        switch (activeView) {
            case 'overview':
                return (
                    <div className="space-y-6">
                        <CommandCenter insights={insights} />

                        {/* Sector Monitor Hero */}
                        {services.length > 0 && (
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Sector Monitor</p>
                                    <div className="flex gap-2 flex-wrap justify-end">
                                        {services.map(s => (
                                            <button
                                                key={s.id}
                                                onClick={() => setFeaturedServiceId(s.id)}
                                                className={`text-xs px-3 py-1 rounded border transition ${featuredService?.id === s.id
                                                        ? 'border-blue-600 text-blue-400 bg-blue-950/30'
                                                        : 'border-gray-700 text-gray-500 hover:border-gray-500'
                                                    }`}
                                            >
                                                {s.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <WebsiteMonitorHero service={featuredService} />
                            </div>
                        )}

                        <TrafficInsights services={services} />

                        {/* Service grid */}
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-3">
                                All Sectors
                                <span className="ml-2 text-gray-700">({services.length})</span>
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {services.map(svc => (
                                    <ServiceCard key={svc.id} service={svc} />
                                ))}
                            </div>
                        </div>
                    </div>
                );

            case 'websites':
                return <WebsiteMonitorPanel services={services} onRefresh={fetchData} isAdmin={isAdmin} />;

            case 'backends':
                return <BackendToolsPanel services={services} onRefresh={fetchData} isAdmin={isAdmin} />;

            case 'alerts':
                return (
                    <div>
                        <h2 className="text-base font-bold text-slate-100 mb-4">Active Alerts</h2>
                        <ActiveAlerts incidents={incidents} />
                    </div>
                );

            case 'timeline':
                return (
                    <div>
                        <h2 className="text-base font-bold text-slate-100 mb-4">Incident Log</h2>
                        <IncidentTimeline incidents={incidents} />
                    </div>
                );

            case 'share':
                return (
                    <div className="max-w-md">
                        <h2 className="text-base font-bold text-slate-100 mb-1">Share Dashboard</h2>
                        <p className="text-xs text-gray-500 mb-6">Generate a public read-only link to share with stakeholders.</p>
                        <ShareDashboard />
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="flex h-screen bg-[#020617] text-slate-200 font-mono overflow-hidden">
            {/* Sidebar */}
            <Sidebar
                activeView={activeView}
                onNavigate={setActiveView}
                role={role}
                username={username}
            />

            {/* Main content */}
            <div className="flex-1 min-w-0 overflow-y-auto">
                {/* Top bar */}
                <header className="sticky top-0 z-10 border-b border-gray-800 bg-[#020617]/90 backdrop-blur px-6 py-3 flex items-center justify-between min-h-[57px]">
                    <div className="flex items-center gap-2">
                        {featuredService && activeView === 'overview' && (
                            <>
                                <span className="text-xs text-gray-500">Monitoring:</span>
                                <span className="text-xs font-bold text-slate-300">{featuredService.name}</span>
                                {featuredService.metrics?.url && (
                                    <a href={featuredService.metrics.url} target="_blank" rel="noopener noreferrer"
                                        className="text-xs text-gray-600 hover:text-blue-400 transition font-mono">
                                        {featuredService.metrics.url.replace(/^https?:\/\//, '').split('/')[0]}
                                    </a>
                                )}
                            </>
                        )}
                        {activeView !== 'overview' && (
                            <span className="text-xs text-gray-400 uppercase tracking-widest">
                                {{
                                    websites: '🌐 Website Monitor',
                                    backends: '⚙ Backend Tools',
                                    alerts: '⚠ Active Alerts',
                                    timeline: '📋 Incident Log',
                                    share: '🔗 Share Dashboard',
                                }[activeView]}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        {insights && (
                            <span className="text-xs text-gray-500 hidden sm:block">
                                Health: <span className={insights.healthScore >= 90 ? 'text-green-400' : insights.healthScore >= 70 ? 'text-yellow-400' : 'text-red-400'}>
                                    {insights.healthScore}%
                                </span>
                            </span>
                        )}
                        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" title="Live" />
                    </div>
                </header>

                {/* Page content */}
                <main className="p-6">
                    {error && (
                        <div className="mb-4 p-3 bg-red-950/30 border border-red-800 rounded text-red-400 text-sm">
                            {error}
                        </div>
                    )}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeView}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.15 }}
                        >
                            {renderView()}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
}
