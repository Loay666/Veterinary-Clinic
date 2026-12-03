// [SHARED] Express application shell.
const path = require('path');
const express = require('express');
const cors = require('cors');

const env = require('../Config/env');
const routes = require('../Routes');
const notFound = require('../Middleware/notFound');
const errorHandler = require('../Middleware/errorHandler');
const { success } = require('../Utils/apiResponse');

const repoRoot = path.resolve(__dirname, '../../..');

const app = express();

const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend (plain HTML/CSS/JS, no build step).
app.use('/modules/M4', express.static(path.join(repoRoot, 'M4-Medicine-Inventory/Frontend')));
app.use('/SHARED/Frontend', express.static(path.join(repoRoot, 'SHARED/Frontend')));
app.get('/', (req, res) => res.redirect('/modules/M4/Pages/MedicineList.html'));

app.get('/api/v1/health', (req, res) =>
  success(res, { status: 'ok', module: 'M4 Medicine Management' }, 'Healthy')
);

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
