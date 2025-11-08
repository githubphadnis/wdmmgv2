// packages/0_api-gateway/src/routes/health.js
import { Router } from 'express';
import dbPool from '../../../2_core/infrastructure/persistence/database.js';

const router = Router();

// This route checks the database connection
router.get('/db', async (req, res) => {
    try {
        const client = await dbPool.connect();
        const result = await client.query('SELECT NOW()');
        client.release();
        res.status(200).json({ 
            status: 'up', 
            message: 'Database connection successful.',
            dbTime: result.rows[0].now 
        });
    } catch (error) {
        res.status(500).json({ 
            status: 'down', 
            message: 'Database connection failed.',
            error: error.message 
        });
    }
});

export const healthCheckRoutes = router;