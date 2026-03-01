const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`[Server] ${req.method} ${req.url}`);
  next();
});

// Routes
const routes = require('./routes');
app.use('/', routes);

// Schedulers
const outageScheduler = require('./scheduler/outage');
outageScheduler.startScheduler();

const websiteScheduler = require('./scheduler/website');
websiteScheduler.startScheduler();

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
