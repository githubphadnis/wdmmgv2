// packages/0_api-gateway/src/server.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path'; 
import { fileURLToPath } from 'url'; 

import { initializeDb } from '../../2_core/infrastructure/persistence/database.js';
import { loadApiModules } from './moduleLoader.js';
import { healthCheckRoutes } from './routes/health.js';

// --- Build absolute paths ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootPath = path.join(__dirname, '..', '..', '..'); // This is the 'wdmmgv2' root

// Define paths to our static folders
const webClientPath = path.join(rootPath, 'packages', 'web-client');
const modulesPath = path.join(rootPath, 'packages', '3_modules');

// Load environment variables
dotenv.config({ path: path.join(rootPath, '.env') }); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- Core Middleware ---
app.use(cors());
app.use(express.json({ limit: '10mb' })); 
app.use(express.urlencoded({ extended: true }));

// --- API Routes ---
app.get('/api', (req, res) => res.send('WDMMGV2 API Gateway is running!'));
app.use('/api/health', healthCheckRoutes); 

// --- Dynamic Module Loading ---
loadApiModules(app);

// --- Static Frontend Server (THE FIX) ---
// We need to serve 3 paths:
// 1. The main web-client folder (for index.html, style.css, and src/*)
app.use(express.static(webClientPath));
// 2. The 3_modules folder (so /3_modules/dashboard/ui/index.js works)
app.use('/3_modules', express.static(modulesPath));
// 3. The web-client folder again, but at /web-client
// (This is so modules can import from /web-client/src/core/...)
app.use('/web-client', express.static(webClientPath));


// --- Start Server ---
app.listen(PORT, async () => {
    console.log(`✅ WDMMGV2 API Gateway listening on port ${PORT}`);
    console.log(`💻 Frontend served from: ${webClientPath}`);
    console.log(`📦 Modules served from: ${modulesPath}`);
    await initializeDb();
});