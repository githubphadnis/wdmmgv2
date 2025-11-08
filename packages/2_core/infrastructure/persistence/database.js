// packages/2_core/infrastructure/persistence/database.js
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../../.env' }); // Ensure .env is loaded

const dbPool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    // You might need SSL config for a production DB
    // ssl: {
    //   rejectUnauthorized: false 
    // }
});

export const initializeDb = async () => {
    try {
        const client = await dbPool.connect();
        const res = await client.query('SELECT NOW() AS current_time');
        console.log('✅ Successfully connected to PostgreSQL! DB time:', res.rows[0].current_time);
        client.release();
    } catch (err) {
        console.error('❌ Database connection failed on startup:', err.message);
        console.error('Check your DATABASE_URL in the .env file.');
        process.exit(1); // Exit if DB connection fails
    }
};

// This pool is the default export, used by all repositories
export default dbPool; 
