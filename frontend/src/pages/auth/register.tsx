import React, { useState } from "react"
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import axios from "axios";
///icons
import { MoveLeft } from "lucide-react";
///line and google
import liff from '@line/liff';
import { FaLine } from "react-icons/fa";
import { FaGoogle } from "react-icons/fa";

import { useNavigate } from 'react-router-dom';
import { registerUser } from "../../services/authservice";




export default function Register() {
    const [values , setValues] = useState({
        firstname: '',
        lastname: '',
        email: '',
        password: '',
        confirmpassword:'' ,
    })
    const [errorMessage, setErrorMessage] = useState('')
    const [isLoading, setLoading] = useState(false)

    const handleChanges = (e: React.ChangeEvent<HTMLInputElement>) => {
            setValues({ ...values, [e.target.name]: e.target.value})
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) =>{
        e.preventDefault();
        setErrorMessage('')
        
        if (values.password !== values.confirmpassword) {  
            setErrorMessage('รหัสไม่ตรงกันกรุณาลองอีกครั้ง')
            return;
        }

        if (values.password.length < 8 ) {
            setErrorMessage('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร')
            return;
        }
        setLoading(true)

        try{
            await registerUser({
                firstname:values.firstname,
                lastname:values.lastname,
                email:values.email,
                password:values.password,
            })
            alert("สมัครสมาชิกสำเร็จ")
            navigate('/auth/login')
        }catch(err) {
            if (axios.isAxiosError<{ message?: string}>(err)) {
                setErrorMessage(err.response?.data?.message || 'สมัครสมาชิกไม่สำเร็จ กรุณาลองอีกครั้ง')
            }else{
                setErrorMessage('เกิดข้อผิดพลาด กรุณาลองอีกครั้ง')
            }
        }finally {
            setLoading(false)
        }
    }
    

    const navigate = useNavigate()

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
            <form onSubmit={handleSubmit} className="space-y-6 mt-4 max-w-md mx-auto border border-gray-300 rounded-2xl p-3 ">
                <Link to="/"><MoveLeft className='hover:bg-gray-400 rounded-2xl text-[#6D28D9]'/></Link>

                <h1 className="font-bold text-2xl text-center text-[#6D28D9]">สมัครสมาชิก</h1>
                <div className="grid gap-2">

                <label htmlFor="firstname">ชื่อ:</label>
                <input type="text" name="firstname" id="firstname" required
                 value={values.firstname} onChange={handleChanges}
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2"
                placeholder=" ชื่อ"/>

                <label htmlFor="lastname">นามสกุล:</label>
                <input type="text" name="lastname" id="lastname" required
                value={values.lastname} onChange={handleChanges}
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2"
                placeholder="นามสกุล"/>
                
                <label htmlFor="email">อีเมล:</label>
                <input type="email" name="email" id="email" required
                value={values.email} onChange={handleChanges}
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2"
                placeholder="Enter Email"/>

                <label htmlFor="password">รหัสผ่าน:</label>
                <input type="password" name="password" id="password" autoComplete="new-password" required
                value={values.password} onChange={handleChanges}
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2"
                placeholder="Enter Password"/>

                <label htmlFor="confirmpassword">ยืนยันรหัสผ่าน:</label>
                <input type="password" name="confirmpassword" id="confirmpassword" autoComplete="new-password" 
                value={values.confirmpassword} onChange={handleChanges} required
                className="mt-1 block w-full rounded-md border border-gray-300 px-2 p-2 mb-2"
                placeholder="Enter Confirm password"/>

                {errorMessage && <p role="alert" className="text-red-600">{errorMessage}</p>}

                <button type="submit" name="submit" disabled={isLoading}
                className="bg-[#6D28D9] hover:bg-[#a185ce] text-white font-bold py-2 px-4 rounded-2xl">
                    {isLoading ? "กำลังสมัครสมาชิก...": "สมัครสมาชิก"}
                </button>
                <p className="text-center">มีบัญชีผู้ใช้แล้ว? <Link to="/auth/login" className="underline text-blue-600">ลงชื่อเข้าใช้</Link></p>

                <div className="relative flex py-5 items-center">
                <div className="flex-grow border-t border-gray-300"></div>
                <span className="flex-shrink mx-4 text-gray-500 text-sm">Or sign up with </span>
                <div className="flex-grow border-t border-gray-300"></div>

                </div>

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
