import mysql from 'mysql2/promise'

let connectionPromise;

export const connectToDatabase = async () => {
    if(!connectionPromise) {
        const { DB_HOST, DB_USER,DB_PASSWORD,DB_NAME} = process.env
        if (!DB_HOST || !DB_USER || !DB_NAME)
            throw new Error('Database configuration is incomplete')
        connectionPromise = mysql.createConnection({
            host: DB_HOST,
            user: DB_USER,
            password: DB_PASSWORD || '',
            database: DB_NAME,
        }).catch((error)=>{
            connectionPromise = undefined
            throw error
        })
    }
    return connectionPromise
}