// packages/0_api-gateway/src/server.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { initializeDb }G from '../2_core/infrastructure/persistence/database.js';
import { loadApiModules } from './moduleLoader.js';
import { healthCheckRoutes } from './routes/health.js';

// Load environment variables from the root .env file
dotenv.config({ path: '../../.env' }); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- Core Middleware ---
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Global JSON parser
app.use(express.urlencoded({ extended: true }));

// --- Core Routes ---
app.get('/api', (req, res) => res.send('WDMMGV2 API Gateway is running!'));
app.use('/api/health', healthCheckRoutes); // Health check endpoint

// --- Dynamic Module Loading ---
// This function will load all routes from the modules
loadApiModules(app);

// --- Static Frontend Server ---
// Serve the web-client files (adjust path as needed)
app.use(express.static('../../packages/web-client'));

// --- Start Server ---
app.listen(PORT, async () => {
    console.log(`✅ WDMMGV2 API Gateway listening on port ${PORT}`);
    // Test DB connection on startup
    await initializeDb();
}); 
