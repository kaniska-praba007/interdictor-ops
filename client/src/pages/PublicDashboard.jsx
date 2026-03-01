import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function PublicDashboard() {
    const { token } = useParams();
    const [services, setServices] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchServices();
        const intervalId = setInterval(fetchServices, 5000);
        return () => clearInterval(intervalId);
    }, []);

    const fetchServices = async () => {
        try {
            const res = await api.get(`/public/services/${token}`);
            setServices(res.data.services);
        } catch (err) {
            setError('Invalid or expired access token');
        }
    };

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen text-red-500 bg-gray-950">
                <h1 className="text-2xl font-bold">{error}</h1>
            </div>
        );
    }

    return (
        <div className="p-8 min-h-screen bg-transparent text-gray-100">
            <h1 className="mb-8 text-3xl font-bold text-purple-400 text-shadow-glow">PUBLIC SYSTEMS STATUS</h1>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {services.length === 0 && <p className="text-gray-500">Loading metrics...</p>}
                {services.map(svc => (
                    <div key={svc.id} className="p-6 bg-gray-900 border border-gray-800 rounded-md shadow-md">
                        <h2 className="text-xl font-semibold mb-2">{svc.name}</h2>
                        <div className="flex items-center mb-4">
                            <span className={`px-2 py-1 text-xs font-bold uppercase rounded ${svc.status === 'operational' ? 'text-green-500 border border-green-900 bg-green-950' : svc.status === 'degraded' ? 'text-yellow-500 border border-yellow-900 bg-yellow-950' : 'text-red-500 border border-red-900 bg-red-950'}`}>
                                {svc.status}
                            </span>
                        </div>
                        <div className="text-sm text-gray-400 space-y-1">
                            <p>Region: <span className="text-gray-200">{svc.region}</span></p>
                            <p>Latency: <span className="text-gray-200">{svc.metrics?.latency || 'N/A'}</span></p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
