import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate ,NavLink } from 'react-router-dom';
import {
  Home,
  FilePlus2,
  ClipboardList,
  Star,
  UserCircle,
  Bell,
  Search,
  ChevronDown,
  LogOut,
  Settings,
  Users,
  BarChart3,
  LayoutDashboard,
  Plus,
  FolderKanban,
  MapPin,
  Wrench,
  CalendarDays,
} from 'lucide-react';
import CollegeCareLogo from '../../components/CollegeCareLogo';
import {
  getStoredRole,
  normalizeRole,
  ROLE_HOME_PATH,
  ROLE_LABELS,
  type UserRole,
} from '../../utils/roles';

interface StoredUser {
  id?: number;
  firstname?: string;
  lastname?: string;
  email?: string;
  role?: string;
}

interface NavbarProps {
  variant?: 'user' | 'admin' | 'technician';
  children?: React.ReactNode;
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}

const MENU_BY_ROLE: Record<UserRole, MenuItem[]> = {
  user: [
    { label: 'หน้าหลัก', path: '/users/userpage', icon: Home },
    { label: 'แจ้งปัญหา IT', path: '/users/userpage?tab=create', icon: FilePlus2 },
    { label: 'รายการของฉัน', path: '/users/userpage?tab=tickets', icon: ClipboardList },
    { label: 'การแจ้งเตือน', path: '/notifications', icon: Bell },
    { label: 'ประเมินความพึงพอใจ', path: '/users/rating', icon: Star },
    { label: 'โปรไฟล์', path: '/users/profile', icon: UserCircle },
  ],
  tech: [
    { label: 'หน้าหลัก', path: '/technician/home', icon: Home },
    { label: 'ปฏิทินงานซ่อม', path: '/technician/calendar', icon: CalendarDays },
    { label: 'รายละเอียดงานซ่อม', path: '/technician/work', icon: Wrench },
    { label: 'การแจ้งเตือน', path: '/notifications', icon: Bell },
    { label: 'โปรไฟล์', path: '/users/profile', icon: UserCircle },
  ],
  admin: [
    { label: 'หน้าหลัก', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'หมวดหมู่ปัญหา', path: '/admin/categories', icon: FolderKanban },
    { label: 'สถานที่', path: '/admin/locations', icon: MapPin },
    { label: 'การแจ้งเตือน', path: '/notifications', icon: Bell },
    { label: 'จัดการผู้ใช้งาน', path: '/admin/dashboard?tab=users', icon: Users },
    { label: 'รายงานและสถิติ', path: '/admin/dashboard?tab=reports', icon: BarChart3 },
    { label: 'โปรไฟล์', path: '/users/profile', icon: UserCircle },
  ],
};

function resolveActiveRole(variant?: 'user' | 'admin' | 'technician', user?: StoredUser | null): UserRole {
  if (variant === 'admin') return 'admin';
  if (variant === 'technician') return 'tech';
  if (variant === 'user') return 'user';
  return getStoredRole() ?? normalizeRole(user?.role) ?? 'user';
}

function Navbar({ variant, children }: NavbarProps) {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    try {
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/auth/login');
  };

  const activeRole = resolveActiveRole(variant, user);
  const menuItems = MENU_BY_ROLE[activeRole];
  const homePath = ROLE_HOME_PATH[activeRole];
  const roleLabel = ROLE_LABELS[activeRole];

  const fullName = user
    ? `${user.firstname || ''} ${user.lastname || ''}`.trim() || roleLabel
    : roleLabel;

  const initials = fullName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F6F4FD] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-purple-100 z-30">
        <div className="h-16 px-6 flex items-center border-b border-purple-50">
          <CollegeCareLogo to={homePath} size="md" />
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const itemBasePath = item.path.split('?')[0];
            const isActive =
              !item.path.includes('?') &&
              (location.pathname === itemBasePath ||
                (itemBasePath === '/technician/work' &&
                  location.pathname.startsWith('/technician/work')));

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#EDE9FE] text-[#6D28D9] font-semibold'
                    : 'text-slate-600 hover:bg-purple-50/70 hover:text-[#4C1D95]'
                }`}
              >
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  className={isActive ? 'text-[#6D28D9]' : 'text-slate-400'}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-purple-50">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-purple-100/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <CollegeCareLogo to={homePath} size="sm" />
            </div>
            <div className="hidden md:flex items-center gap-2 bg-[#F6F4FD] border border-purple-100 rounded-xl px-3 py-1.5 w-64 lg:w-80">
              <Search size={16} className="text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="ค้นหาเลขที่ Ticket หรือหัวข้อ..."
                className="bg-transparent text-sm text-slate-700 placeholder:text-slate-400 w-full focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/notifications"
              aria-label="การแจ้งเตือน"
              className="relative p-2 rounded-xl text-slate-500 hover:bg-purple-50 hover:text-[#6D28D9] transition-colors"
            >
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6D28D9]" />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full border border-purple-100 bg-white hover:bg-purple-50/50 transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full bg-[#6D28D9] text-white text-sm font-bold flex items-center justify-center shrink-0">
                  {initials}
                </span>
                <span className="hidden sm:block text-left leading-tight">
                  <span className="block text-sm font-semibold text-[#1E1B4B] max-w-[140px] truncate">
                    {fullName}
                  </span>
                  <span className="block text-[11px] text-slate-500">
                    {roleLabel}
                  </span>
                </span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white shadow-xl shadow-purple-900/10 rounded-2xl border border-purple-100 p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                    <p className="font-semibold text-sm text-[#1E1B4B] truncate">
                      {fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user?.email || 'user@college.ac.th'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/users/profile');
                    }}
                    className="w-full flex gap-2.5 items-center px-3 py-2.5 text-sm hover:bg-purple-50 rounded-xl text-slate-700 transition-colors cursor-pointer"
                  >
                    <UserCircle size={18} className="text-[#6D28D9]" />
                    แก้ไขโปรไฟล์
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      navigate('/users/profile');
                    }}
                    className="w-full flex gap-2.5 items-center px-3 py-2.5 text-sm hover:bg-purple-50 rounded-xl text-slate-700 transition-colors cursor-pointer"
                  >
                    <Settings size={18} className="text-slate-500" />
                    ตั้งค่าบัญชี
                  </button>
                  <hr className="my-1.5 border-slate-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex gap-2.5 items-center px-3 py-2.5 text-sm hover:bg-red-50 rounded-xl text-red-500 transition-colors cursor-pointer"
                  >
                    <LogOut size={18} />
                    ออกจากระบบ
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-purple-100 shadow-[0_-4px_20px_rgba(76,29,149,0.06)]">
        <div className="grid grid-cols-5 items-center h-16 px-2">
          <Link
            to={homePath}
            className="flex flex-col items-center justify-center gap-0.5 text-[#6D28D9]"
          >
            <Home size={20} />
            <span className="text-[10px] font-semibold">หน้าหลัก</span>
          </Link>
          <Link
            to={
              activeRole === 'admin'
                ? '/admin/categories'
                : activeRole === 'tech'
                  ? '/technician/work'
                  : '/users/userpage?tab=tickets'
            }
            className="flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-[#6D28D9]"
          >
            {activeRole === 'admin' ? (
              <FolderKanban size={20} />
            ) : activeRole === 'tech' ? (
              <Wrench size={20} />
            ) : (
              <ClipboardList size={20} />
            )}
            <span className="text-[10px] font-medium">
              {activeRole === 'admin' ? 'หมวดหมู่' : activeRole === 'tech' ? 'งานซ่อม' : 'รายการ'}
            </span>
          </Link>
          <div className="flex justify-center">
            <Link
              to={
                activeRole === 'admin'
                  ? '/admin/locations'
                  : activeRole === 'tech'
                    ? '/technician/calendar'
                    : '/users/userpage?tab=create'
              }
              aria-label={
                activeRole === 'admin'
                  ? 'สถานที่'
                  : activeRole === 'tech'
                    ? 'งานซ่อม'
                    : 'แจ้งปัญหาใหม่'
              }
              className="-mt-6 w-12 h-12 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white flex items-center justify-center shadow-lg shadow-purple-700/35 border-4 border-[#F6F4FD]"
            >
              {activeRole === 'admin' ? (
                <MapPin size={21} />
              ) : activeRole === 'tech' ? (
                <CalendarDays size={20} />
              ) : (
                <Plus size={22} strokeWidth={2.5} />
              )}
            </Link>
          </div>
          <Link
            to={activeRole === 'user' ? '/users/rating' : '/notifications'}
            className="flex flex-col items-center justify-center gap-0.5 text-slate-500 hover:text-[#6D28D9]"
          >
            {activeRole === 'user' ? <Star size={20} /> : <Bell size={20} />}
            <span className="text-[10px] font-medium">
              {activeRole === 'user' ? 'ประเมิน' : 'แจ้งเตือน'}
            </span>
          </Link>
          <NavLink
          to="/users/profile"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 ${
              isActive
                ? "text-[#6D28D9]"
                : "text-slate-500 hover:text-[#6D28D9]"
            }`
          }
        >
          <UserCircle size={20} />
          <span className="text-[10px] font-medium">
            โปรไฟล์
          </span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}

export default Navbar;