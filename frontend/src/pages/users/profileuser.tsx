import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  User,
  Pencil,
  Check,
  X,
  Lock,
  Bell,
  Globe,
  Clock,
  ShieldAlert,
  Building2,
  GraduationCap,
  KeyRound,
  ChevronDown,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { getStoredRole, normalizeRole, ROLE_LABELS } from '../../utils/roles';

interface StoredUser {
  id?: number | string;
  firstname?: string;
  lastname?: string;
  email?: string;
  role?: string;
  studentId?: string;
  department?: string;
  phone?: string;
  educationLevel?: string;
  avatarUrl?: string;
}

interface LoginHistoryItem {
  id: string;
  label: string;
  timestamp: string;
  device: string;
  isCurrent?: boolean;
}

const DEFAULT_LOGIN_HISTORY: LoginHistoryItem[] = [
  {
    id: 'current',
    label: 'เข้าสู่ระบบล่าสุด',
    timestamp: '10 ธ.ค. 2568 เวลา 14:32 น.',
    device: 'อุปกรณ์ปัจจุบัน',
    isCurrent: true,
  },
  {
    id: 'prev-1',
    label: 'อุปกรณ์ก่อนหน้า',
    timestamp: '8 ธ.ค. 2568 เวลา 09:15 น.',
    device: 'คอมพิวเตอร์',
  },
  {
    id: 'prev-2',
    label: 'อุปกรณ์ก่อนหน้า',
    timestamp: '5 ธ.ค. 2568 เวลา 16:40 น.',
    device: 'มือถือ',
  },
];

export default function Profileuserpage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showSupportInfo, setShowSupportInfo] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // User profile state
  const [fullName, setFullName] = useState('ผู้ใช้งาน');
  const [userRoleLabel, setUserRoleLabel] = useState('นักศึกษา');
  const [studentId, setStudentId] = useState('6620101010');
  const [email, setEmail] = useState('user@example.com');
  const [department, setDepartment] = useState('เทคโนโลยีธุรกิจดิจิทัล');
  const [phone, setPhone] = useState('081-234-5678');
  const [educationLevel, setEducationLevel] = useState('ปวช. ชั้นปีที่ 1');
  const [avatarUrl, setAvatarUrl] = useState<string>('');

  // Draft values while editing
  const [draftName, setDraftName] = useState(fullName);
  const [draftEmail, setDraftEmail] = useState(email);
  const [draftDepartment, setDraftDepartment] = useState(department);
  const [draftPhone, setDraftPhone] = useState(phone);
  const [draftEducationLevel, setDraftEducationLevel] = useState(educationLevel);

  // Account settings
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [language, setLanguage] = useState('th');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    try {
      const storedRaw = localStorage.getItem('user');
      if (storedRaw) {
        const parsed: StoredUser = JSON.parse(storedRaw);
        const name = `${parsed.firstname || ''} ${parsed.lastname || ''}`.trim();
        if (name) {
          setFullName(name);
          setDraftName(name);
        }
        if (parsed.email) {
          setEmail(parsed.email);
          setDraftEmail(parsed.email);
        }
        if (parsed.studentId) setStudentId(String(parsed.studentId));
        if (parsed.department) {
          setDepartment(parsed.department);
          setDraftDepartment(parsed.department);
        }
        if (parsed.phone) {
          setPhone(parsed.phone);
          setDraftPhone(parsed.phone);
        }
        if (parsed.educationLevel) {
          setEducationLevel(parsed.educationLevel);
          setDraftEducationLevel(parsed.educationLevel);
        }
        if (parsed.avatarUrl) setAvatarUrl(parsed.avatarUrl);

        const role = getStoredRole() ?? normalizeRole(parsed.role) ?? 'user';
        setUserRoleLabel(role === 'user' ? 'นักศึกษา' : ROLE_LABELS[role]);
      }
    } catch {
      // Keep default fallback values if localStorage cannot be parsed
    }

    const savedNotif = localStorage.getItem('cc_notifications_enabled');
    if (savedNotif !== null) {
      setNotificationsEnabled(savedNotif === 'true');
    }
    const savedLang = localStorage.getItem('cc_language');
    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  const handleStartEdit = () => {
    setDraftName(fullName);
    setDraftEmail(email);
    setDraftDepartment(department);
    setDraftPhone(phone);
    setDraftEducationLevel(educationLevel);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveProfile = () => {
    const trimmedName = draftName.trim() || fullName;
    const trimmedEmail = draftEmail.trim() || email;
    const trimmedDept = draftDepartment.trim() || department;
    const trimmedPhone = draftPhone.trim() || phone;
    const trimmedLevel = draftEducationLevel.trim() || educationLevel;

    setFullName(trimmedName);
    setEmail(trimmedEmail);
    setDepartment(trimmedDept);
    setPhone(trimmedPhone);
    setEducationLevel(trimmedLevel);
    setIsEditing(false);

    try {
      const storedRaw = localStorage.getItem('user');
      const existing: StoredUser = storedRaw ? JSON.parse(storedRaw) : {};
      const parts = trimmedName.split(/\s+/);
      const updated: StoredUser = {
        ...existing,
        firstname: parts[0] || trimmedName,
        lastname: parts.slice(1).join(' '),
        email: trimmedEmail,
        department: trimmedDept,
        phone: trimmedPhone,
        educationLevel: trimmedLevel,
      };
      localStorage.setItem('user', JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }

    showToast('บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว');
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('ขนาดไฟล์รูปโปรไฟล์ต้องไม่เกิน 5 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setAvatarUrl(result);
        try {
          const storedRaw = localStorage.getItem('user');
          const existing: StoredUser = storedRaw ? JSON.parse(storedRaw) : {};
          localStorage.setItem('user', JSON.stringify({ ...existing, avatarUrl: result }));
        } catch {
          // ignore storage quota errors
        }
        showToast('อัปเดตรูปโปรไฟล์เรียบร้อยแล้ว');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleNotifications = () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    localStorage.setItem('cc_notifications_enabled', String(next));
    showToast(next ? 'เปิดรับการแจ้งเตือนแล้ว' : 'ปิดรับการแจ้งเตือนแล้ว');
  };

  const handleLanguageChange = (value: string) => {
    setLanguage(value);
    localStorage.setItem('cc_language', value);
    showToast(value === 'th' ? 'เปลี่ยนภาษาเป็น ภาษาไทย' : 'Language changed to English');
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('กรุณากรอกข้อมูลให้ครบทุกช่อง');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordModal(false);
    showToast('เปลี่ยนรหัสผ่านเรียบร้อยแล้ว (เชื่อมต่อ API ภายหลัง)');
  };

  const initials = fullName.charAt(0).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Toast notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex items-center gap-2.5 bg-[#1E1B4B] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg shadow-purple-900/20"
        >
          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hidden file input for avatar */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleAvatarChange}
        className="hidden"
      />

      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E1B4B]">
          โปรไฟล์ของฉัน
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          จัดการข้อมูลส่วนตัวและตั้งค่าบัญชีของคุณ
        </p>
      </div>

      {/* Hero Profile Card */}
      <section className="rounded-2xl p-5 sm:p-6 bg-gradient-to-r from-[#F0ECFF] via-[#E8E0FF] to-[#DFD4FF] border border-purple-100/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-4 border-white shadow-md overflow-hidden flex items-center justify-center">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center text-3xl font-bold">
                  {initials}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="เปลี่ยนรูปโปรไฟล์"
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#6D28D9] hover:bg-[#5B21B6] text-white border-2 border-white shadow flex items-center justify-center transition-colors cursor-pointer"
            >
              <Camera size={14} />
            </button>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#1E1B4B] truncate">
                {fullName}
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/80 text-[#6D28D9] border border-purple-200/70">
                {userRoleLabel}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4C1D95]/80 mt-1">
              รหัสนักศึกษา : <span className="font-medium tabular-nums">{studentId}</span>
            </p>
            <p className="text-xs sm:text-sm text-[#4C1D95]/80 mt-0.5">
              แผนก : <span className="font-medium">{department}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold shadow-sm shadow-purple-700/20 transition-colors cursor-pointer shrink-0"
        >
          <Camera size={16} />
          แก้ไขรูปโปรไฟล์
        </button>
      </section>

      {/* Personal Information Card */}
      <section className="cc-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-purple-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
              <User size={18} />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
              ข้อมูลส่วนตัว
            </h3>
          </div>

          {isEditing ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                <X size={15} />
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Check size={15} />
                บันทึก
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#6D28D9] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Pencil size={14} />
              แก้ไขข้อมูล
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 pt-5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              ชื่อ-นามสกุล
            </label>
            {isEditing ? (
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-400/40"
              />
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm font-medium text-[#1E1B4B]">
                {fullName}
              </div>
            )}
          </div>

          {/* User Type */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              ประเภทผู้ใช้งาน
            </label>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm font-medium text-[#1E1B4B] flex items-center gap-2">
              <User size={16} className="text-slate-400 shrink-0" />
              <span>{userRoleLabel}</span>
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              อีเมล
            </label>
            {isEditing ? (
              <input
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-400/40"
              />
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm font-medium text-[#1E1B4B] truncate">
                {email}
              </div>
            )}
          </div>

          {/* Department */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              สังกัด/แผนก
            </label>
            {isEditing ? (
              <input
                type="text"
                value={draftDepartment}
                onChange={(e) => setDraftDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-400/40"
              />
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm font-medium text-[#1E1B4B] flex items-center gap-2">
                <Building2 size={16} className="text-slate-400 shrink-0" />
                <span>{department}</span>
              </div>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              เบอร์โทรศัพท์
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={draftPhone}
                onChange={(e) => setDraftPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-400/40"
              />
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm font-medium text-[#1E1B4B] tabular-nums">
                {phone}
              </div>
            )}
          </div>

          {/* Education Level */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              ระดับการศึกษา
            </label>
            {isEditing ? (
              <input
                type="text"
                value={draftEducationLevel}
                onChange={(e) => setDraftEducationLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white text-sm text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-400/40"
              />
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm font-medium text-[#1E1B4B] flex items-center gap-2">
                <GraduationCap size={16} className="text-slate-400 shrink-0" />
                <span>{educationLevel}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Account Settings Card */}
      <section className="cc-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-purple-50">
          <div className="w-8 h-8 rounded-lg bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
            <Lock size={18} />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
            ตั้งค่าบัญชี
          </h3>
        </div>

        <div className="space-y-5 pt-5">
          {/* Password Row */}
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1.5">
              รหัสผ่าน
            </label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F5F3FF] text-sm text-slate-500 tracking-widest select-none">
                ••••••••
              </div>
              <button
                type="button"
                onClick={() => {
                  setPasswordError('');
                  setShowPasswordModal(true);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#6D28D9] text-sm font-semibold transition-colors cursor-pointer shrink-0"
              >
                <KeyRound size={15} />
                เปลี่ยนรหัสผ่าน
              </button>
            </div>
          </div>

          {/* Notifications Row */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">การแจ้งเตือน</p>
              <div className="flex items-center gap-2.5 text-sm text-[#1E1B4B]">
                <Bell size={17} className="text-[#6D28D9] shrink-0" />
                <span>รับการแจ้งเตือนทางอีเมลและในระบบ</span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              onClick={handleToggleNotifications}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                notificationsEnabled ? 'bg-[#6D28D9]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Language Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 pt-1">
            <div className="flex items-center gap-2.5 text-sm text-[#1E1B4B] sm:w-28 shrink-0">
              <Globe size={17} className="text-slate-500 shrink-0" />
              <span>ภาษา</span>
            </div>
            <div className="relative flex-1">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl border border-purple-100 bg-[#F9F8FF] text-sm font-medium text-[#1E1B4B] focus:outline-none focus:ring-2 focus:ring-purple-400/40 cursor-pointer"
              >
                <option value="th">ภาษาไทย</option>
                <option value="en">English</option>
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Usage History Card */}
      <section className="cc-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-purple-50">
          <div className="w-8 h-8 rounded-lg bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
            <Clock size={18} />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
            ประวัติการใช้งาน
          </h3>
        </div>

        <div className="divide-y divide-purple-50 pt-1">
          {DEFAULT_LOGIN_HISTORY.map((item) => (
            <div
              key={item.id}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Clock size={16} className="text-slate-400 shrink-0" />
                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-8 min-w-0">
                  <span className="font-medium text-[#1E1B4B] sm:w-36 shrink-0">
                    {item.label}
                  </span>
                  <span className="text-slate-500 text-xs sm:text-sm">
                    {item.timestamp}
                  </span>
                </div>
              </div>
              {item.isCurrent ? (
                <span className="self-start sm:self-auto inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200/70">
                  {item.device}
                </span>
              ) : (
                <span className="self-start sm:self-auto text-xs sm:text-sm font-medium text-slate-600">
                  {item.device}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Help / Contact Staff Banner */}
      <section className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-[#F3EFFF] to-[#EAE2FF] border border-purple-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-white text-[#6D28D9] shadow-sm flex items-center justify-center shrink-0">
            <ShieldAlert size={20} />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1E1B4B]">
              ต้องการเปลี่ยนแปลงข้อมูล หรือมีปัญหาในการใช้งาน?
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              ติดต่อเจ้าหน้าที่ IT ได้ที่ ห้องศูนย์คอมพิวเตอร์ หรือโทร 044-000-000
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowSupportInfo((prev) => !prev)}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold shadow-sm shadow-purple-700/20 transition-colors cursor-pointer shrink-0"
        >
          ติดต่อเจ้าหน้าที่
        </button>
      </section>

      {showSupportInfo && (
        <div className="cc-card rounded-2xl p-4 flex items-center gap-3 text-sm text-[#1E1B4B] border border-purple-200 bg-purple-50/50">
          <Phone size={18} className="text-[#6D28D9] shrink-0" />
          <p>
            ศูนย์ช่วยเหลือ IT เปิดให้บริการ วันจันทร์–ศุกร์ เวลา 08:30–16:30 น. โทร{' '}
            <a href="tel:044000000" className="font-bold text-[#6D28D9] underline">
              044-000-000
            </a>
          </p>
        </div>
      )}

      {/* Subtle Footer */}
      <footer className="pt-2 pb-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div>
          <span className="font-bold text-[#6D28D9]">College Care</span>
          <span className="mx-2 text-slate-300">|</span>
          <span>IT Helpdesk System</span>
        </div>
        <span>© 2025 วิทยาลัยอาชีวศึกษาลำปาง</span>
      </footer>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1E1B4B]">เปลี่ยนรหัสผ่าน</h3>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  รหัสผ่านปัจจุบัน
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                  placeholder="กรอกรหัสผ่านปัจจุบัน"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  รหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                  placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                />
              </div>

              {passwordError && (
                <p className="text-xs font-medium text-red-500">{passwordError}</p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold shadow-sm cursor-pointer"
                >
                  บันทึกรหัสผ่าน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}