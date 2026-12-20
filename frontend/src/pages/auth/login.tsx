import { useEffect } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
// import { GoogleLogin , googleLogout  } from "@react-oauth/google"
// import { jwtDecode } from 'jwt-decode';

import { useNavigate } from 'react-router-dom';
///icons
import { MoveLeft } from 'lucide-react';

import liff from '@line/liff';
import { FaLine } from "react-icons/fa";
import { FaGoogle } from "react-icons/fa";
import { loginUser } from '../../services/authservice';




export default function Login() {
    const navigate = useNavigate()

     const [values , setValues] = useState({
            email: '',
            password: '',
        })

    const [errorMessage, setErrorMessage] = useState('')
    const [isLoading, setLoading] = useState(false)

    const handleChanges = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValues({...values,[e.target.name]: e.target.value})
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
            e.preventDefault();
            setErrorMessage('')
            setLoading(true)

        try {
            const response = await loginUser(values)

            console.log("login Response" ,response.data)
            const {token , role ,user } = response.data;
            console.log(token)
            console.log(role)
            console.log(user)

            if (!token) {
                setErrorMessage('ไม่พบ Token')
                return;
            }

            if (!role) {
                setErrorMessage('ไม่พบ role จาก backend')
                return;
            }

            const roleUser = role.trim().toLowerCase();

            localStorage.setItem("token" , token);
            localStorage.setItem("role" , roleUser);
            localStorage.setItem("user" , JSON.stringify(user));

                switch (roleUser) {
                    case "admin":
                    navigate('/admin/dashboard');
                    break;
                    case "tech":
                    navigate('/technician/home');
                    break;
                    case "user":
                    navigate("/users/userpage");
                    break;
                    default: 
                    navigate('/auth/login')
                    break;
                }

        }catch(err: any){
            const msg = err.response?.data?.message || "อีเมลหรือรหัสไม่ถูกต้อง"
            setErrorMessage(msg)
        }finally{
            setLoading(false)
        }
    }

    useEffect(()=>{
        liff.init({liffId:'2013127574-bhOWanTg'})
    },[])

    const handleLoginLiff = ()=> {
        try {
            liff.login()
            navigate("/auth/login")

        }catch(err){
            console.log(err)
        }
    }

    return (
        <>
         <form  onSubmit={handleSubmit}
                className="space-y-6 mt-4 max-w-md mx-auto border border-gray-300 rounded-2xl p-3 ">
                <Link to="/"><MoveLeft className='hover:bg-gray-400 rounded-2xl text-[#6D28D9]'/></Link>
                <h1 className="font-bold text-2xl text-center text-[#6D28D9]">ลงชื่อเข้าใช้</h1>
                <div className="grid gap-2">                
                <label htmlFor="email">อีเมล:</label>
                <input type="email" name="email" id="email" onChange={handleChanges} value={values.email}
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2"
                placeholder="Enter Email"/>
                

                <label htmlFor="password">รหัสผ่าน:</label>
                <input type="password" name="password" id="password" onChange={handleChanges} value={values.password}
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2 mb-3"
                placeholder="Enter Password"/>         
                <div className="text-end">

                <a href="" className=' text-[#6D28D9] '>ลืมรหัสผ่าน?</a>
                </div>

                {errorMessage && <p role='alert' className='text-red-600'>{errorMessage}</p>}

                <button type="submit" className="bg-[#6D28D9] hover:bg-[#a185ce] text-white font-bold py-2 px-4 rounded-2xl" disabled={isLoading}>
                    {isLoading ? "กำลังเข้าสู่ระบบ... ": "เข้าสู่ระบบ" }
                </button>
                <p className='text-center'>ยังไม่มีบัญชีผู้ใช้? <Link to="/auth/register" className="underline text-blue-600">สมัครสมาชิก</Link></p>

                <div className="relative flex py-5 items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="flex-shrink mx-4 text-gray-500 text-sm">Or sign in with </span>
                <div className="flex-grow border-t border-gray-300"></div>
                </div>
                {/* <span className='flex justify-center'>
                    <GoogleLogin 
                    onSuccess={(credentialResponse) => {
                        console.log(credentialResponse)
                        navigate("/auth/login")
                    }} 
                    
                    onError={()=> console.log("เข้าสู่ระบบไม่สำเร็จ")}
                    />

                </span> */}
                <div className='flex flex-row md:flex-col justify-center gap-2'>
                    <button type='button' onClick={handleLoginLiff}
                    className=" hover:bg-[#cec8c8] border border-black-300  text- py-2 px-8 rounded-2xl  md:flex gap-30 "
                    >
                    <FaGoogle size={30} className='text-blue-400'/>
                    <span className='hidden md:flex'><span className='text-blue-400'>G</span><span className='text-red-500'>o</span><span className='text-orange-300'>o</span><span className='text-blue-500'>g</span><span className='text-green-500'>l</span><span className='text-red-500'>e</span></span>
                    </button>
                    
                    

                    <button type='button' onClick={handleLoginLiff}
                    className="bg-green-400 hover:bg-green-600 text-white py-2 px-8 rounded-2xl md:flex gap-32"
                    >
                    <FaLine size={30}/>
                    <span className='hidden md:flex'>LINE</span>
                    </button>

                </div>
                
                </div>
            </form>
        </>
    );
}

