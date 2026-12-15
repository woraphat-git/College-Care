import express from 'express'
import { connectToDatabase  } from '../lib/db.js'
import bcrypt from 'bcrypt'


const router = express.Router()


////                    register
router.post('/auth/register', async (req, res) => {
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

/////                   login

router.post('/auth/login', async (req, res) => {
    const {email,password} = req.body ?? {}
    const normalizedEmail = email.trim().toLowerCase()

    try{
        const db = await connectToDatabase()
        const [rows] = await db.query('SELECT * FROM users WHERE email = ? LIMIT 1 ',[normalizedEmail])
        if (rows.length > 0 ) {
            return res.status(409).json({message : "user already existed"})
            if (req.body.password == req.body.hashPassword) {
                return  res.status(201).json({message: "successfully"})
            }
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


// router.post('/auth/login',(req, res) => {
//     connnection.execute(
//         'SELECT * FROM users WHERE email = ?',
//         [req.body.email],
//         function(err,users, fields) {
//             if (err) { res.json({status: 'error', message:err}); return}
//             if (users.length == 0) { res.json({satatus: 'error' , message :'no found user'}); return }
//             bcrypt.compare( req.body.password, users[0].password, function(err, isLogin){
//                 if (isLogin) {
//                     res.json({status: 'ok' , message: 'login success fully'})
//                     return
//                 }else {
//                     res.json({status:'error', message: 'Login failed'}) 
//                     return;
//                 }
                
//             })
//         }
//     )
// })


export default router;