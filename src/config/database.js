import 'dotenv/config';
import pg from 'pg';

const {Pool} = pg;

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

export async function checkDatabaseConnection() {
    const client = await pool.connect();

    try {
        const result = await client.query('SELECT NOW()');

        return result.rows[0];
    } finally {
        client.release();
    }
}