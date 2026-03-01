# Architecture

Frontend: React + Tailwind + Framer Motion
Backend: Node.js + Express
Realtime: Socket.io

## Flow

External APIs / JSON
        ↓
Service Adapters
        ↓
Aggregator Layer
        ↓
REST + WebSocket API
        ↓
Dashboard UI

## Services
- Outage Adapter
- Website Monitor
- JSON Analytics
- Deployment Simulator
- Notification Service