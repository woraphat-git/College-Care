import { useEffect, useState } from "react";
import { Link } from "react-router-dom"
import { useNavigate } from "react-router-dom";
import {
    CircleUser,
    Home,
    CirclePlus,
    ClipboardCheck,
    CalendarDays,
    Bell,
    ChevronDown,
    Wrench,
    LogOut,
    Settings
} from "lucide-react";
function Navbar() {

    interface user {
        id:number;
        firstname:string;
        lastname:string;
        email:string;
        role?:string;
    }

    const [user,setUser] = useState<any>(null);
    useEffect(()=>{
        const userData = localStorage.getItem("user")
        if (userData) {
            setUser(JSON.parse(userData));
        }
    }, [])

    const navigate = useNavigate();
    const [isOpen , setIsopen] = useState(false);
    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");

        navigate('/auth/login')
    };
    return(
        <>
        <nav className='bg-[#EDE9FE] '>
    
            <div className="container mx-auto md:px-4 my-5 bg-[#EDE9FE] md:p-2 shadow-2xl rounded-2xl">
                <div className="flex  md:flex-row  justify-between md:items-center">
                <div className="flex md:flex-row  justify-between container mx-auto px-4 my-2 ">
                <h1 className="font-bold text-xl md:text-2xl cursor-pointer mb-4 md:m-0 text-[#6D28D9] hover:text-[#a185ce]">College Care</h1>
                <ul className=' hidden md:flex mb-2 md:gap-5 items-center'>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] "><Home size={30}/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] "><ClipboardCheck size={30}/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] "><Wrench size={30}/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] "><CalendarDays size={30}/></Link>
                    </ul>
                    <ul className=" hidden md:flex mb-2 md:gap-5 items-center justify-between">
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] "><Bell size={25}/></Link>


                    <div className="relative">
                        <button onClick={() => setIsopen(!isOpen)} 
                        className="text-[#6D28D9] hover:text-[#a185ce]
                        flex gap-1 border rounded-2xl px-1 py-1
                        justify-center items-center">
                            <CircleUser/>
                            <span className="">{user ?`${user.firstname} ${user.lastname}` : "กำลังโหลด..."}</span>
                            <ChevronDown className={`transition-transform duration-100 ${
                            isOpen ? "rotate-180" : ""
                            }`}/>
                        </button>
                        {isOpen &&(

                        <div className="absolute right-0 top-full mt-2 w-50 bg-white shadow-xl rounded-xl border p-2 z-50">
                            <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800">
                            {user?.firstname} {user?.lastname}
                        </p>

                        <p className="text-sm text-gray-500">
                            {user?.email}
                        </p>
                        </div>
                    

                            <button onClick={()=> navigate('/users/profile')} 
                            className="w-full flex gap-2 items-center p-3 hover:bg-purple-50 rounded-lg text-gray-700">
                                <CircleUser size={20}/>
                                แก้ไขโปรไฟล์
                            </button>

                            <button onClick={()=> navigate('/users/profile')} 
                            className="w-full flex gap-2 items-center p-3 hover:bg-purple-50 rounded-lg text-gray-700">
                                <Settings size={20}/>
                                ตั้งค่าบัญชี
                            </button>

                            <hr className="my-1"/>
                            <button onClick={handleLogout}
                            className="w-full flex gap-2 items-center p-3 hover:bg-red-50 rounded-lg text-red-500">
                                <LogOut size={20}/>
                                ออกจากระบบ
                            </button>
                        </div>
                        ) 
                        }
                    </div>
                    
                    </ul>
                </div>
                </div>
            </div>
        </nav>
        {/* ////////////////////////MoBu */}
             <div className=" fixed bottom-0 left-0 z-50 w-full md:hidden bg-[#a185ce]">
                <div className="flex flex-col md:flex-row  justify-between container mx-auto px-4 my-5 ">
                    <ul className='flex flex-row  md:gap-5 items-center justify-between '>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] bg-white p-3 rounded-2xl"><Home/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] bg-white p-3 rounded-2xl"><ClipboardCheck/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] bg-white p-3 rounded-2xl"><Wrench/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] bg-white p-3 rounded-2xl"><CalendarDays/></Link>
                    <Link to="" className="text-[#6D28D9] hover:text-[#a185ce] bg-white p-3 rounded-2xl"><CircleUser/></Link>
                    </ul>
                </div>
            </div>
        </>
    )
}

export default Navbar;