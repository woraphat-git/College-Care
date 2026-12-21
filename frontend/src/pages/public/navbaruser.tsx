import { Link } from "react-router-dom"
import {
    CircleUser,
    Home,
    CirclePlus,
    ClipboardCheck,
    CalendarDays,
    Bell
} from "lucide-react";
export default function Navbar() {
    return(
        <>
        <nav className='bg-[#EDE9FE]'>
    
            <div className="container mx-auto md:px-4 my-5 bg-[#EDE9FE] md:p-2">
                <div className="flex  md:flex-row  justify-between md:items-center">
                <div className="flex md:flex-row  justify-between container mx-auto px-4 my-5 ">
                <h1 className="font-bold text-xl md:text-2xl cursor-pointer mb-4 md:m-0">College Care</h1>
                <ul className=' hidden md:flex mb-2 md:gap-5 items-center'>
                    <Link to=""><Home size={30}/></Link>
                    <Link to=""><ClipboardCheck size={30}/></Link>
                    <Link to=""><CirclePlus size={30}/></Link>
                    <Link to=""><CalendarDays size={30}/></Link>
                    </ul>
                    <ul className=" hidden md:flex mb-2 md:gap-5 items-center justify-between">
                    <Link to=""><Bell size={30}/></Link>
                    <span>วรภาส เลิศปรีชา</span>
                    <Link to=""><CircleUser size={30}/></Link>
                    </ul>

                    
                </div>
                </div>
            </div>
        </nav>

             <div className=" fixed bottom-0 left-0 z-50 w-full md:hidden">
                <div className="flex flex-col md:flex-row  justify-between container mx-auto px-4 my-5">
                    <ul className='flex flex-row mb-2 md:gap-5 items-center justify-between'>
                    <Link to=""><Home/></Link>
                    <Link to=""><ClipboardCheck/></Link>
                    <Link to=""><CirclePlus size={40}/></Link>
                    <Link to=""><CalendarDays/></Link>
                    <Link to=""><CircleUser/></Link>
                   
                    </ul>
                    
                </div>
            </div>
        </>
    )
}