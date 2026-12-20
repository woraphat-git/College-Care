import { Link } from "react-router-dom"
import {
    CircleUser,
    Home,
    CirclePlus,
    ClipboardCheck,
    CalendarDays
} from "lucide-react";
export default function Navbar() {
    return(
        <>
        <nav className='bg-[#EDE9FE]'>
        <Home/>
        <CirclePlus/>
        <CalendarDays/>
        <ClipboardCheck/>
        <CircleUser/>
        <Home/>
        <CirclePlus/>
        <CalendarDays/>
        <ClipboardCheck/>
        <CircleUser/>
            
            
            <div className="container mx-auto px-4 my-5 bg-[#EDE9FE] md:p-2">
                <div className="flex  md:flex-row  justify-between md:items-center">
                    <h1 className="font-bold text-2xl cursor-pointer mb-4 md:m-0">College Care</h1>
                    <ul className='flex gap-2 mb-2 md:gap-2 md:items-center md:m-0 '>
                    </ul> 
                </div>
            </div>
        </nav>
             <div className=" fixed bottom-0 left-0 z-50 w-full md:hidden">
                <div className="flex flex-col md:flex-row  justify-between container mx-auto px-4 my-5">
                    <h1 className="font-bold text-2xl cursor-pointer mb-4 md:m-0">College Care</h1>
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
        </>
    )
}