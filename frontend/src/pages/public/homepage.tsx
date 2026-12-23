import { Link } from 'react-router-dom' 
import img from '../../assets/homepage.png'
import {
  Headset,
  Monitor,
  Wifi,
  Printer,
} from "lucide-react";


export default function Homepage() {
    return(
        <>
        <div className=""id='home'></div>
        <nav className='bg-[#EDE9FE]'>
            <div className="container mx-auto px-4 my-5 bg-[#EDE9FE] md:p-2">
                <div className="flex flex-col md:flex-row  justify-between md:items-center">
                    <h1 className="font-bold text-2xl cursor-pointer mb-4 md:m-0 text-[#6D28D9]">College Care</h1>
                    <ul className='flex flex-col mb-2 md:flex-row md:gap-5  md:items-center md:mb-0'>
                        <li className='hover:text-[#6D28D9] md:hover:text-[#6D28D9] transition delay-50'><a href='#home'>หน้าแรก</a></li>
                        <li className='hover:text-[#6D28D9] md:hover:text-[#6D28D9] transition delay-50'><a href='#report'>แจ้งปัญหา</a></li>
                        <li className='hover:text-[#6D28D9] md:hover:text-[#6D28D9] transition delay-50'><a href='#sevices'>การบริการ</a></li>
                    </ul>
                    <ul className='flex flex-row gap-2 mb-2 md:flex-row md:gap-2 md:items-center md:m-0 '>
                        <li className='rounded-sm px-2 py-1  hover:text-[#6D28D9] transition delay-50 mb-2 md:mb-0 bg-[#EDE9FE] border hover:bg-[gray] hover:text-white text-[#1F2937]'><Link to="../auth/login">เข้าสู่ระบบ</Link></li>
                        <li className='rounded-sm px-2 py-1   hover:text-[#6D28D9]transition delay-50  hover:text-white mb-2 md:mb-0 bg-[#6D28D9] hover:bg-[#a185ce] text-white'><Link to="../auth/register">สมัครสมาชิก</Link></li>
                    </ul> 
                </div>
            </div>
        </nav>
        <div className="container mx-auto px-4 my-5 md:p-2 md:my-0">
            <div className="">
                <div className="flex flex-col md:flex-row md:justify-between rounded-xl bg-[#dfd8fc]" id='report'>
                    <div className="mb-5 px-5 md:px-5 md:py-10 md:mb-0">
                        <h4 className='font-bold text-[#9667e2] mb-2'>IT SUPPORT SYSTEM</h4>
                        <h1 className='font-bold text-2xl text-[#6D28D9] mb-2'>แจ้งปัญหา IT ภายในวิทยาลัย</h1>
                        <p className=' mb-5 md:mb-10'>ระบบการแจ้งปัญหาและติดตามผลงานบริการด้านเทคโนโลยีสารสนเทศภายในวิทยาลัย <br />เช่น ปริ้นเตอร์ คอมพิวเตอร์ มีปัญหาและแก้ปัญหาไม่ได้</p>
                        <Link to="" className='bg-[#6D28D9] hover:bg-[#a185ce] text-white font-bold px-5 py-2 mb-2 rounded-xl' >แจ้งปัญหา →</Link>
                    </div>
                    <div className="mb-5 ">
                        <img src={img} className='md:w-150' alt=""/>
                    </div>
                </div>
            </div>
        </div>
        
        <div className="container mx-auto px-4 md:p-2">
            <div className="bg-[#dfd8fc] rounded-xl">
                <h2 className='font-bold text-2xl px-5 mb-5 md:pt-10 text-[#6D28D9]'id='sevices'>การบริการ</h2>
            <div className="mb-5 px-5 md:px-5 md:py-10 md:mb-0 text-center" >
                <div className="flex flex-col md:flex-row justify-between px-2 items-center">
                    <div className="flex flex-col justify-center items-center mb-2 hover:text-[#6D28D9]">
                        <Monitor size="60" className=''/>
                        <p className='font-bold '>คอมพิวเตอร์</p>
                    </div>
                    <div className="flex flex-col justify-center items-center mb-2  hover:text-[#6D28D9]">
                        <Printer size="60" className=''/>
                        <p className='font-bold '>ปริ้นเตอร์</p>

                    </div>
                    <div className="flex flex-col justify-center items-center mb-2 hover:text-[#6D28D9]">
                        <Wifi size="60" className=''/>
                        <p className='font-bold '>เครือข่าย Internet</p>

                    </div>
                    <div className="flex flex-col justify-center items-center  mb-2 hover:text-[#6D28D9]">
                        <Headset size="60"/>
                        <p className='font-bold '>ให้ความช่วยเหลือ</p>

                    </div>
                </div>
            </div>
            </div>
        </div>

        

        


        </>
    )
}