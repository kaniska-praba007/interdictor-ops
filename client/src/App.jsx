import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PublicDashboard from './pages/PublicDashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#020617] text-slate-100 font-mono scanlines">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/public/:token" element={<PublicDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;