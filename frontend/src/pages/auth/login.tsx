import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Loader2 } from 'lucide-react';
import liff from '@line/liff';
import { FaLine } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import { loginUser } from '../../services/authservice';
import CollegeCareLogo from '../../components/CollegeCareLogo';

export default function Login() {
  const navigate = useNavigate();

  const [values, setValues] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setLoading] = useState(false);

  const handleChanges = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const response = await loginUser(values);

      const { token, role, user } = response.data;

      if (!token) {
        setErrorMessage('ไม่พบ Token');
        return;
      }

      if (!role) {
        setErrorMessage('ไม่พบ role จาก backend');
        return;
      }

      const roleUser = role.trim().toLowerCase();

      localStorage.setItem('token', token);
      localStorage.setItem('role', roleUser);
      localStorage.setItem('user', JSON.stringify(user));

      switch (roleUser) {
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'tech':
          navigate('/technician/home');
          break;
        case 'user':
          navigate('/users/userpage');
          break;
        default:
          navigate('/auth/login');
          break;
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'อีเมลหรือรหัสไม่ถูกต้อง';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    liff.init({ liffId: '2013127574-bhOWanTg' }).catch(() => {
      // Ignore LIFF init error in local preview environments
    });
  }, []);

  const handleLoginLiff = () => {
    try {
      liff.login();
      navigate('/auth/login');
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="cc-auth-bg min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#6D28D9] transition-colors mb-4"
        >
          <ArrowLeft size={17} />
          กลับหน้าแรก
        </Link>

        <div className="cc-card rounded-3xl p-7 sm:p-9 bg-white">
          <div className="flex flex-col items-center text-center mb-7">
            <CollegeCareLogo to="/" size="lg" className="mb-5" />
            <h1 className="text-2xl font-bold text-[#1E1B4B]">ยินดีต้อนรับกลับ</h1>
            <p className="text-sm text-slate-500 mt-1">
              เข้าสู่ระบบเพื่อใช้งาน College Care
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
              >
                อีเมล
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  onChange={handleChanges}
                  value={values.email}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 transition-all"
                  placeholder="กรอกอีเมลของคุณ"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
              >
                รหัสผ่าน
              </label>
              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  id="password"
                  required
                  onChange={handleChanges}
                  value={values.password}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-11 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 transition-all"
                  placeholder="กรอกรหัสผ่านของคุณ"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#6D28D9] p-1 rounded-lg transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between text-xs sm:text-sm pt-0.5">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#6D28D9] focus:ring-[#6D28D9]"
                />
                จำข้อมูลการเข้าใช้งาน
              </label>
              <a
                href="#forgot"
                onClick={(e) => e.preventDefault()}
                className="font-medium text-[#6D28D9] hover:text-[#5B21B6] hover:underline"
              >
                ลืมรหัสผ่าน?
              </a>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-600 font-medium"
              >
                {errorMessage}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-purple-700/20 hover:shadow-lg transition-all cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  กำลังเข้าสู่ระบบ...
                </>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-5 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-xs font-medium text-slate-400">
              หรือเข้าสู่ระบบด้วย
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {/* Social Login Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleLoginLiff}
              className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
            >
              <FcGoogle size={20} />
              Google
            </button>
            <button
              type="button"
              onClick={handleLoginLiff}
              className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              <FaLine size={20} />
              LINE
            </button>
          </div>

          {/* Footer link */}
          <p className="text-center text-sm text-slate-500 mt-6">
            ยังไม่มีบัญชี?{' '}
            <Link
              to="/auth/register"
              className="font-semibold text-[#6D28D9] hover:text-[#5B21B6] hover:underline"
            >
              สมัครสมาชิก
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
