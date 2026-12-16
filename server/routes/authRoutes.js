import express, { json } from 'express'
import { connectToDatabase  } from '../lib/db.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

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

router.post('/login', async (req, res) => {
   const {email, password} = req.body ?? {} 
   if (!email || !password) {
    return res.status(400).json({message:'กรุณากรอกอีเมลและรหัสผ่าน'})
   }

   const normalizedEmail = email.trim().toLowerCase()
   try {

    const db = await connectToDatabase()
    const [rows] = await db.query(
        "SELECT id, firstname, lastname, email, password FROM users WHERE email =? ",[normalizedEmail])
     
        if (rows.length === 0) {
            return res.status(404).json({message: "ไม่พบบัญชีนี้"})
        }

        const user = rows[0];

        const isPasswordValid = await bcrypt.compare(password,user.password)

        if (!isPasswordValid) {
            return res.status(401).json({message: "รหัสผ่านไม่ถูกต้อง"})
        }

        const token = jwt.sign(
            {
                id: user.id,email:user.email
            },
            process.env.JWT_SECRET || "Your_secret_key",
            { expiresIn: '1d'}
        )
        return res.status(200).json({
            message: "เข้าสู่ระบบสำเร็จ",
            token: token,
            user:{
                id:user.id,
                firstname:user.firstname,
                lastname:user.lastname,
                email:user.email,
                role:user.role
            }

        })
   }catch(err) {
    console.log ("login failed : ",err)
    return res.status(500).json({message:"เกิดข้อผิดพลาดในการเข้าสู่ระบบ"})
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