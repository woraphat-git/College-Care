import mysql from 'mysql2/promise'

let pool;

export const connectToDatabase = async () => {
    if (!pool) {
        const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env
        if (!DB_HOST || !DB_USER || !DB_NAME) {
            throw new Error('Database configuration is incomplete')
        }
        pool = mysql.createPool({
            host: DB_HOST,
            port: Number(DB_PORT) || 3306,
            user: DB_USER,
            password: DB_PASSWORD || '',
            database: DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0,
            charset: 'utf8mb4',
        })
    }
    return pool
}

export const checkDatabaseConnection = async () => {
    const db = await connectToDatabase()
    await db.query('SELECT 1')
    return true
}