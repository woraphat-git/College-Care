import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  MapPin,
  ImagePlus,
  Plus,
  X,
  Send,
  ChevronDown,
  LayoutGrid,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { apiClient, type TicketCategory } from '../../services/ticketService';

interface CategoryOption {
  value: TicketCategory;
  label: string;
}

const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: 'computer', label: 'คอมพิวเตอร์' },
  { value: 'network', label: 'อินเทอร์เน็ต / Wi-Fi' },
  { value: 'printer', label: 'เครื่องพิมพ์เอกสาร' },
  { value: 'av', label: 'โปรเจกเตอร์ / อุปกรณ์โสตฯ' },
  { value: 'software', label: 'ซอฟต์แวร์ / ระบบสารสนเทศ' },
  { value: 'other', label: 'อื่นๆ' },
];

const BUILDING_ROOMS: Record<string, string[]> = {
  'อาคาร 1': ['101', '102', '103', '104', '201', '202'],
  'อาคาร 2': ['201', '202', '203', '204', '301'],
  'อาคาร 3': ['301', '302', '303', '304'],
  'อาคารคอมพิวเตอร์': ['COM-1', 'COM-2', 'COM-3', 'Lab Network'],
  'อาคารอำนวยการ': ['ห้องธุรการ', 'ห้องประชุมใหญ่', 'ห้องพักครู'],
};

const BUILDINGS = Object.keys(BUILDING_ROOMS);
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];

interface UploadedImage {
  id: string;
  file: File;
  previewUrl: string;
}

export default function ReportIssuePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TicketCategory | ''>('');
  const [description, setDescription] = useState('');
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicketCode, setSubmittedTicketCode] = useState('');

  const availableRooms = useMemo(() => {
    return building ? BUILDING_ROOMS[building] ?? [] : [];
  }, [building]);

  const selectedCategoryLabel =
    CATEGORY_OPTIONS.find((opt) => opt.value === category)?.label || '-';

  const handleBuildingChange = (value: string) => {
    setBuilding(value);
    setRoom('');
  };

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setErrorMessage('');
    const nextImages: UploadedImage[] = [];

    Array.from(fileList).forEach((file) => {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        setErrorMessage('รองรับเฉพาะไฟล์รูปภาพ PNG, JPG, JPEG เท่านั้น');
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setErrorMessage(`ไฟล์ "${file.name}" มีขนาดเกิน 10 MB`);
        return;
      }
      nextImages.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    });

    if (nextImages.length > 0) {
      setImages((prev) => [...prev, ...nextImages]);
    }
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((img) => img.id !== id);
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('กรุณากรอกหัวข้อปัญหา');
      return;
    }
    if (!category) {
      setErrorMessage('กรุณาเลือกหมวดหมู่ปัญหา');
      return;
    }
    if (!description.trim()) {
      setErrorMessage('กรุณากรอกรายละเอียดปัญหา');
      return;
    }
    if (!building) {
      setErrorMessage('กรุณาเลือกอาคาร');
      return;
    }
    if (!room) {
      setErrorMessage('กรุณาเลือกห้อง');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('description', description.trim());
      formData.append('building', building);
      formData.append('room', room);
      images.forEach((img) => {
        formData.append('images', img.file);
      });

      const response = await apiClient.post('/tickets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const code = response?.data?.ticketCode || `CC-${new Date().getFullYear()}-001`;
      setSubmittedTicketCode(code);
    } catch {
      // Fallback preview message when API endpoint is not yet connected
      setErrorMessage(
        'ไม่สามารถส่งข้อมูลไปยังเซิร์ฟเวอร์ได้ในขณะนี้ (รอเชื่อมต่อ API POST /tickets)'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedTicketCode) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="cc-card rounded-3xl p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 size={36} />
          </div>
          <h2 className="text-2xl font-bold text-[#1E1B4B]">ส่งรายการแจ้งปัญหาสำเร็จ</h2>
          <p className="text-sm text-slate-600">
            หมายเลขติดตามงานของคุณคือ{' '}
            <span className="font-bold text-[#6D28D9]">{submittedTicketCode}</span>
          </p>
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/users/userpage')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-purple-200 text-[#6D28D9] font-semibold text-sm hover:bg-purple-50 transition-colors cursor-pointer"
            >
              กลับหน้าหลัก
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedTicketCode('');
                setTitle('');
                setCategory('');
                setDescription('');
                setBuilding('');
                setRoom('');
                images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
                setImages([]);
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              แจ้งปัญหาเพิ่ม
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#6D28D9] text-white shadow-md shadow-purple-700/20 flex items-center justify-center shrink-0">
          <Briefcase size={24} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold text-[#1E1B4B]">
            แจ้งปัญหา IT
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            กรุณากรอกข้อมูลให้ครบถ้วน เพื่อให้เจ้าหน้าที่แก้ไขปัญหาได้รวดเร็ว
          </p>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 4-Step Vertical Stepper Form */}
      <form onSubmit={handleSubmit} className="relative space-y-5">
        {/* Continuous vertical connector line */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-[15px] top-6 bottom-10 w-[2px] bg-[#DDD6FE]"
        />

        {/* Step 1: ข้อมูลปัญหา */}
        <div className="relative sm:pl-12">
          <div className="hidden sm:flex absolute left-0 top-1 w-8 h-8 rounded-full bg-[#6D28D9] text-white text-sm font-bold items-center justify-center shadow-sm">
            1
          </div>
          <div className="flex items-center gap-2.5 mb-2.5 sm:mb-2">
            <span className="sm:hidden inline-flex w-6 h-6 rounded-full bg-[#6D28D9] text-white text-xs font-bold items-center justify-center">
              1
            </span>
            <h2 className="text-base font-bold text-[#6D28D9]">ข้อมูลปัญหา</h2>
          </div>

          <section className="cc-card rounded-2xl p-5 sm:p-6 space-y-4">
            {/* Title */}
            <div>
              <label
                htmlFor="issue-title"
                className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
              >
                หัวข้อปัญหา <span className="text-red-500">*</span>
              </label>
              <input
                id="issue-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น คอมพิวเตอร์เปิดไม่ติด"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#1E1B4B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-[#6D28D9]"
              />
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="issue-category"
                className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
              >
                หมวดหมู่ <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
                  <LayoutGrid size={15} />
                </div>
                <select
                  id="issue-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TicketCategory | '')}
                  className={`w-full appearance-none pl-12 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-[#6D28D9] cursor-pointer ${
                    category ? 'text-[#1E1B4B]' : 'text-slate-400'
                  }`}
                >
                  <option value="">เลือกหมวดหมู่ปัญหา</option>
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value} className="text-[#1E1B4B]">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="issue-description"
                className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
              >
                รายละเอียดปัญหา <span className="text-red-500">*</span>
              </label>
              <textarea
                id="issue-description"
                rows={4}
                maxLength={MAX_DESCRIPTION_LENGTH}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="อธิบายอาการที่พบให้ละเอียด..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#1E1B4B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-[#6D28D9] resize-y"
              />
              <div className="text-right text-xs text-slate-400 mt-1 tabular-nums">
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </div>
            </div>
          </section>
        </div>

        {/* Step 2: สถานที่เกิดปัญหา */}
        <div className="relative sm:pl-12">
          <div className="hidden sm:flex absolute left-0 top-1 w-8 h-8 rounded-full bg-[#6D28D9] text-white text-sm font-bold items-center justify-center shadow-sm">
            2
          </div>
          <div className="flex items-center gap-2.5 mb-2.5 sm:mb-2">
            <span className="sm:hidden inline-flex w-6 h-6 rounded-full bg-[#6D28D9] text-white text-xs font-bold items-center justify-center">
              2
            </span>
            <h2 className="text-base font-bold text-[#6D28D9]">สถานที่เกิดปัญหา</h2>
          </div>

          <section className="cc-card rounded-2xl p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {/* Building */}
              <div>
                <label
                  htmlFor="issue-building"
                  className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
                >
                  อาคาร <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2
                    size={17}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    id="issue-building"
                    value={building}
                    onChange={(e) => handleBuildingChange(e.target.value)}
                    className={`w-full appearance-none pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-[#6D28D9] cursor-pointer ${
                      building ? 'text-[#1E1B4B]' : 'text-slate-400'
                    }`}
                  >
                    <option value="">เลือกอาคาร</option>
                    {BUILDINGS.map((b) => (
                      <option key={b} value={b} className="text-[#1E1B4B]">
                        {b}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              {/* Room */}
              <div>
                <label
                  htmlFor="issue-room"
                  className="block text-sm font-medium text-[#1E1B4B] mb-1.5"
                >
                  ห้อง <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin
                    size={17}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    id="issue-room"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    disabled={!building}
                    className={`w-full appearance-none pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400/40 focus:border-[#6D28D9] disabled:bg-slate-50 disabled:cursor-not-allowed cursor-pointer ${
                      room ? 'text-[#1E1B4B]' : 'text-slate-400'
                    }`}
                  >
                    <option value="">เลือกห้อง</option>
                    {availableRooms.map((r) => (
                      <option key={r} value={r} className="text-[#1E1B4B]">
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Step 3: แนบรูปภาพ */}
        <div className="relative sm:pl-12">
          <div className="hidden sm:flex absolute left-0 top-1 w-8 h-8 rounded-full bg-[#6D28D9] text-white text-sm font-bold items-center justify-center shadow-sm">
            3
          </div>
          <div className="flex items-center gap-2.5 mb-2.5 sm:mb-2">
            <span className="sm:hidden inline-flex w-6 h-6 rounded-full bg-[#6D28D9] text-white text-xs font-bold items-center justify-center">
              3
            </span>
            <h2 className="text-base font-bold text-[#6D28D9]">
              แนบรูปภาพ{' '}
              <span className="text-sm font-normal text-slate-400">(ถ้ามี)</span>
            </h2>
          </div>

          <section className="cc-card rounded-2xl p-5 sm:p-6 space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              multiple
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />

            {/* Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`rounded-2xl border-2 border-dashed p-7 sm:p-9 text-center transition-colors cursor-pointer ${
                isDragging
                  ? 'border-[#6D28D9] bg-[#F3EFFF]'
                  : 'border-purple-200 bg-[#FAF8FF] hover:border-[#6D28D9]/70 hover:bg-[#F5F2FF]'
              }`}
            >
              <div className="w-11 h-11 mx-auto rounded-xl bg-white border border-purple-100 text-[#6D28D9] flex items-center justify-center mb-3 shadow-xs">
                <ImagePlus size={24} />
              </div>
              <p className="text-sm text-[#1E1B4B]">
                <span className="font-bold text-[#6D28D9]">คลิกเพื่อเลือกไฟล์</span>{' '}
                หรือลากไฟล์มาวาง
              </p>
              <p className="text-xs text-slate-400 mt-1">
                รองรับไฟล์ PNG, JPG, JPEG ขนาดไม่เกิน 10 MB
              </p>
            </div>

            {/* Thumbnail Previews */}
            <div className="flex flex-wrap items-center gap-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative w-24 h-16 sm:w-28 sm:h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group"
                >
                  <img
                    src={img.previewUrl}
                    alt={img.file.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    aria-label="ลบรูปภาพ"
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-800/75 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="เพิ่มรูปภาพ"
                className="w-24 h-16 sm:w-28 sm:h-20 rounded-xl border border-dashed border-purple-300 bg-[#FAF8FF] hover:bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus size={22} />
              </button>
            </div>
          </section>
        </div>

        {/* Step 4: ตรวจสอบข้อมูล */}
        <div className="relative sm:pl-12">
          <div className="hidden sm:flex absolute left-0 top-1 w-8 h-8 rounded-full bg-[#6D28D9] text-white text-sm font-bold items-center justify-center shadow-sm">
            4
          </div>
          <div className="flex items-center gap-2.5 mb-2.5 sm:mb-2">
            <span className="sm:hidden inline-flex w-6 h-6 rounded-full bg-[#6D28D9] text-white text-xs font-bold items-center justify-center">
              4
            </span>
            <h2 className="text-base font-bold text-[#6D28D9]">ตรวจสอบข้อมูล</h2>
          </div>

          <section className="cc-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex-1 rounded-xl bg-[#F6F4FD] border border-purple-100/80 p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2.5 text-[#1E1B4B]">
                <LayoutGrid size={16} className="text-slate-400 shrink-0" />
                <span className="text-slate-500">หมวดหมู่ :</span>
                <span className="font-medium">{selectedCategoryLabel}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#1E1B4B]">
                <Building2 size={16} className="text-slate-400 shrink-0" />
                <span className="text-slate-500">อาคาร :</span>
                <span className="font-medium">{building || '-'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#1E1B4B]">
                <MapPin size={16} className="text-slate-400 shrink-0" />
                <span className="text-slate-500">ห้อง :</span>
                <span className="font-medium">{room || '-'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/users/userpage')}
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-sm font-semibold transition-colors cursor-pointer"
              >
                ย้อนกลับ
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-purple-700/20 transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    กำลังส่ง...
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    ส่งรายการแจ้งปัญหา
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </form>

      {/* Subtle Footer */}
      <footer className="pt-2 pb-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div>
          <span className="font-bold text-[#6D28D9]">College Care</span>
          <span className="mx-2 text-slate-300">|</span>
          <span>IT Helpdesk System</span>
        </div>
        <span>© 2025 วิทยาลัยอาชีวศึกษาลำปาง</span>
      </footer>
    </div>
  );
}
