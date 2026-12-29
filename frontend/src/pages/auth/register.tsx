import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import liff from '@line/liff';
import { registerUser } from '../../services/authservice';
import CollegeCareLogo from '../../components/CollegeCareLogo';

const STEPS = [
  { id: 1, label: 'ข้อมูลส่วนตัว' },
  { id: 2, label: 'ข้อมูลติดต่อ' },
  { id: 3, label: 'ข้อมูลวิทยาลัย' },
  { id: 4, label: 'ตั้งรหัสผ่าน' },
];

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setLoading] = useState(false);

  const [values, setValues] = useState({
    firstname: '',
    lastname: '',
    userType: 'นักศึกษา',
    department: '',
    email: '',
    phone: '',
    studentId: '',
    building: '',
    password: '',
    confirmpassword: '',
  });

  useEffect(() => {
    liff.init({ liffId: '2013127574-bhOWanTg' }).catch(() => {
      // Ignore LIFF init error in local preview environments
    });
  }, []);

  const handleChanges = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrorMessage('');
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      if (!values.firstname.trim() || !values.lastname.trim()) {
        setErrorMessage('กรุณากรอกชื่อและนามสกุลให้ครบถ้วน');
        return false;
      }
    }
    if (step === 2) {
      if (!values.email.trim()) {
        setErrorMessage('กรุณากรอกอีเมลให้ครบถ้วน');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setErrorMessage('');
    setStep((prev) => Math.min(prev + 1, 4));
  };

  const handlePrev = () => {
    setErrorMessage('');
    if (step === 1) {
      navigate('/');
      return;
    }
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }

    setErrorMessage('');

    if (values.password !== values.confirmpassword) {
      setErrorMessage('รหัสผ่านไม่ตรงกัน กรุณาลองอีกครั้ง');
      return;
    }

    if (values.password.length < 8) {
      setErrorMessage('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        firstname: values.firstname,
        lastname: values.lastname,
        email: values.email,
        password: values.password,
      });
      alert('สมัครสมาชิกสำเร็จ');
      navigate('/auth/login');
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setErrorMessage(
          err.response?.data?.message || 'สมัครสมาชิกไม่สำเร็จ กรุณาลองอีกครั้ง'
        );
      } else {
        setErrorMessage('เกิดข้อผิดพลาด กรุณาลองอีกครั้ง');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 transition-all';

  return (
    <div className="cc-auth-bg min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#6D28D9] transition-colors mb-4"
        >
          <ArrowLeft size={17} />
          กลับหน้าแรก
        </Link>

        <div className="cc-card rounded-3xl overflow-hidden bg-white">
          {/* Card Header */}
          <div className="px-6 sm:px-8 pt-6 pb-5 border-b border-purple-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CollegeCareLogo to="/" size="md" />
            <p className="text-xs sm:text-sm text-slate-500">
              มีบัญชีอยู่แล้ว?{' '}
              <Link
                to="/auth/login"
                className="font-semibold text-[#6D28D9] hover:underline"
              >
                เข้าสู่ระบบ
              </Link>
            </p>
          </div>

          <div className="px-6 sm:px-8 py-6 sm:py-8">
            {/* Stepper matching Design #3 */}
            <div className="mb-8">
              <div className="grid grid-cols-4 gap-2">
                {STEPS.map((s) => {
                  const isActive = step === s.id;
                  const isDone = step > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (s.id < step) setStep(s.id);
                      }}
                      className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 pb-2 border-b-2 transition-colors ${
                        isActive
                          ? 'border-[#6D28D9] text-[#6D28D9]'
                          : isDone
                            ? 'border-purple-300 text-[#4C1D95] cursor-pointer'
                            : 'border-slate-200 text-slate-400 cursor-default'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          isActive
                            ? 'bg-[#6D28D9] text-white'
                            : isDone
                              ? 'bg-[#EDE9FE] text-[#6D28D9]'
                              : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {isDone ? <Check size={13} strokeWidth={3} /> : s.id}
                      </span>
                      <span className="text-[11px] sm:text-xs font-semibold truncate">
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title */}
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-[#1E1B4B]">สมัครสมาชิก</h1>
              <p className="text-sm text-slate-500 mt-1">
                กรอกข้อมูลให้ครบถ้วนเพื่อใช้งาน College Care
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Step 1: ข้อมูลส่วนตัว */}
              {step === 1 && (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-[#4C1D95]">ข้อมูลส่วนตัว</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="firstname" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                        ชื่อ <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="firstname"
                        id="firstname"
                        required
                        value={values.firstname}
                        onChange={handleChanges}
                        className={inputClass}
                        placeholder="กรอกชื่อ"
                      />
                    </div>
                    <div>
                      <label htmlFor="lastname" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                        นามสกุล <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="lastname"
                        id="lastname"
                        required
                        value={values.lastname}
                        onChange={handleChanges}
                        className={inputClass}
                        placeholder="กรอกนามสกุล"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="userType" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      ประเภทผู้ใช้ <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="userType"
                      id="userType"
                      value={values.userType}
                      onChange={handleChanges}
                      className={inputClass}
                    >
                      <option value="นักศึกษา">นักศึกษา</option>
                      <option value="อาจารย์">อาจารย์</option>
                      <option value="บุคลากร">บุคลากร</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="department" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      แผนก/สาขา
                    </label>
                    <select
                      name="department"
                      id="department"
                      value={values.department}
                      onChange={handleChanges}
                      className={inputClass}
                    >
                      <option value="">เลือกแผนก/สาขา</option>
                      <option value="เทคโนโลยีสารสนเทศ">เทคโนโลยีสารสนเทศ</option>
                      <option value="คอมพิวเตอร์ธุรกิจ">คอมพิวเตอร์ธุรกิจ</option>
                      <option value="การบัญชี">การบัญชี</option>
                      <option value="การตลาด">การตลาด</option>
                      <option value="ช่างไฟฟ้ากำลัง">ช่างไฟฟ้ากำลัง</option>
                      <option value="งานบริหารทั่วไป">งานบริหารทั่วไป</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Step 2: ข้อมูลติดต่อ */}
              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-[#4C1D95]">ข้อมูลติดต่อ</h2>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      อีเมล <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      required
                      value={values.email}
                      onChange={handleChanges}
                      className={inputClass}
                      placeholder="example@college.ac.th"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      เบอร์โทรศัพท์
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      id="phone"
                      value={values.phone}
                      onChange={handleChanges}
                      className={inputClass}
                      placeholder="08X-XXX-XXXX"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: ข้อมูลวิทยาลัย */}
              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-[#4C1D95]">ข้อมูลวิทยาลัย</h2>
                  <div>
                    <label htmlFor="studentId" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      รหัสนักศึกษา / รหัสบุคลากร
                    </label>
                    <input
                      type="text"
                      name="studentId"
                      id="studentId"
                      value={values.studentId}
                      onChange={handleChanges}
                      className={inputClass}
                      placeholder="กรอกรหัสประจำตัว"
                    />
                  </div>
                  <div>
                    <label htmlFor="building" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      อาคาร / ห้องที่ใช้งานประจำ
                    </label>
                    <input
                      type="text"
                      name="building"
                      id="building"
                      value={values.building}
                      onChange={handleChanges}
                      className={inputClass}
                      placeholder="เช่น อาคาร 1 ห้อง 101"
                    />
                  </div>
                </div>
              )}

              {/* Step 4: ตั้งรหัสผ่าน */}
              {step === 4 && (
                <div className="space-y-4">
                  <h2 className="text-sm font-bold text-[#4C1D95]">ตั้งรหัสผ่าน</h2>
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      รหัสผ่าน <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        id="password"
                        autoComplete="new-password"
                        required
                        value={values.password}
                        onChange={handleChanges}
                        className={`${inputClass} pr-11`}
                        placeholder="อย่างน้อย 8 ตัวอักษร"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#6D28D9] p-1"
                        aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmpassword" className="block text-sm font-medium text-[#1E1B4B] mb-1.5">
                      ยืนยันรหัสผ่าน <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        name="confirmpassword"
                        id="confirmpassword"
                        autoComplete="new-password"
                        required
                        value={values.confirmpassword}
                        onChange={handleChanges}
                        className={`${inputClass} pr-11`}
                        placeholder="กรอกรหัสผ่านอีกครั้ง"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#6D28D9] p-1"
                        aria-label={showConfirm ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                      >
                        {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-600 font-medium"
                >
                  {errorMessage}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors cursor-pointer"
                >
                  {step === 1 ? 'ยกเลิก' : 'ย้อนกลับ'}
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-bold text-sm shadow-md shadow-purple-700/20 transition-all cursor-pointer"
                  >
                    ถัดไป
                    <ArrowRight size={17} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    name="submit"
                    disabled={isLoading}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-purple-700/20 transition-all cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        กำลังสมัครสมาชิก...
                      </>
                    ) : (
                      'สมัครสมาชิก'
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
