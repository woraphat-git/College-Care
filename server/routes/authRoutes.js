import express from 'express'
import { connectToDatabase  } from '../lib/db.js'
import bcrypt from 'bcrypt'


const router = express.Router()

router.post('/register', async (req, res) => {
    const {firstname,lastname,email,password} = req.body ?? {}
    if (![firstname, lastname, email,password].every(
        (value) => typeof value === 'string' && value.trim().length > 0
    )) {
        return res.status(400).json({ message: 'All registration fields are required'})
    }
    const normalizedEmail = email.trim().toLowerCase()

    try{
        const db = await connectToDatabase()
        const [rows] = await db.query('SELECT id FROM users WHERE email = ? LIMIT 1 ',[normalizedEmail])
        if (rows.length > 0 ) {
            return res.status(409).json({message : "user already existed"})
        }

        const hashPassword = await bcrypt.hash(password, 10)

        await db.query("INSERT INTO users (firstname,lastname,email,password) VALUES(?,?,?,?)",
                        [firstname.trim(), lastname.trim(), normalizedEmail, hashPassword])
        res.status(201).json({message: "user created successfully"})
    }catch(err) {
        if (err && typeof err === 'object' && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({message: "User already exists"})
        }
        console.error('Register failed:', err)
        return res.status(500).json({message:"Unable to register user"})
    }
})



export default router;