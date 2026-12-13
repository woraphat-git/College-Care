import express from 'express'
import { connectToDatabase  } from '../lib/db.js'
import bcrypt from 'bcrypt'
import { useNavigate } from 'react-router-dom';


const router = express.Router()

router.post('/register', async (req, res) => {
    const {firstname ,lastname,email,password} = req.body
    try{
        const db = await connectToDatabase()
        const [rows] = await db.query('SELECT * FROM users WHERE ')
        if (rows.length > 0 ) {
            return res.status(409).json({message : "user already existed"})
        }

        const hashPassword = await bcrypt.hash(password, 10)
        await db.query("INSERT INTO users (firstname,lastname,email,password) VALUES(?,?,?,?)",
                        [firstname,lastname,email,hashPassword])
        res.status(201).json({message: "user created successfully"})
    }catch(err) {
        res.status(500).json(err)
    }
})

export default router;