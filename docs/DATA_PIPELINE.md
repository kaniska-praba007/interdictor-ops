# Data Pipeline

All services must return normalized data:

{
  id: string,
  name: string,
  status: string,
  metrics: object,
  region: string,
  lastUpdated: timestamp
}

Adapters convert external APIs into this format.

Polling interval: 60 seconds.
Alerts triggered on status change.