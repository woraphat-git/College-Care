import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  User,
  MapPin,
  Calendar,
  Tag,
  Monitor,
  FileText,
  CheckCircle2,
  Clock,
  ImagePlus,
  X,
  Save,
  RefreshCw,
  Inbox,
  Wrench,
  Loader2,
  Phone,
} from 'lucide-react';
import {
  TICKET_STATUS_MAP,
  TICKET_URGENCY_MAP,
  type TicketStatus,
} from '../../services/ticketService';
import {
  acceptTechnicianTicket,
  getTechnicianTicketDetail,
  saveTicketResolution,
  updateTechnicianTicketStatus,
  type TechnicianWorkDetail,
} from '../../services/technicianService';

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: 'assigned', label: 'รับงานแล้ว' },
  { value: 'in_progress', label: 'กำลังดำเนินการ' },
  { value: 'resolved', label: 'แก้ไขเรียบร้อย' },
  { value: 'closed', label: 'ปิดงาน' },
];

function formatThaiDateTime(value?: string) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TechnicianWorkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const ticketId = id || '';

  const [detail, setDetail] = useState<TechnicianWorkDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const [isAccepting, setIsAccepting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<TicketStatus>('in_progress');

  const [resolutionNote, setResolutionNote] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSavingResolution, setIsSavingResolution] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!ticketId) {
      setIsLoading(false);
      setDetail(null);
      return;
    }

    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getTechnicianTicketDetail(ticketId);
      setDetail(data);
      setSelectedStatus(data.status);
      setResolutionNote(data.resolutionNote || '');
    } catch {
      setDetail(null);
      setErrorMessage(
        'ไม่สามารถโหลดรายละเอียดงานจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน'
      );
    } finally {
      setIsLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    void fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const handleAcceptJob = async () => {
    if (!detail) return;
    setIsAccepting(true);
    setFeedbackMessage('');
    setErrorMessage('');
    try {
      const { data } = await acceptTechnicianTicket(detail.id);
      setDetail(data);
      setSelectedStatus(data.status);
      setFeedbackMessage('รับงานเรียบร้อยแล้ว');
    } catch {
      setErrorMessage('ไม่สามารถรับงานได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsAccepting(false);
    }
  };

  const handleStatusUpdate = async (newStatus: TicketStatus) => {
    if (!detail) return;
    setSelectedStatus(newStatus);
    setIsUpdatingStatus(true);
    setFeedbackMessage('');
    setErrorMessage('');
    try {
      const { data } = await updateTechnicianTicketStatus(detail.id, {
        status: newStatus,
      });
      setDetail(data);
      setFeedbackMessage('อัปเดตสถานะงานเรียบร้อยแล้ว');
    } catch {
      setErrorMessage('ไม่สามารถอัปเดตสถานะได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newUrls = files.map((file) => URL.createObjectURL(file));
    setSelectedFiles((prev) => [...prev, ...files]);
    setPreviewUrls((prev) => [...prev, ...newUrls]);
    e.target.value = '';
  };

  const removeSelectedFile = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
    setPreviewUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setIsSavingResolution(true);
    setFeedbackMessage('');
    setErrorMessage('');
    try {
      const { data } = await saveTicketResolution(
        detail.id,
        resolutionNote,
        selectedFiles
      );
      setDetail(data);
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
      setSelectedFiles([]);
      setPreviewUrls([]);
      setFeedbackMessage('บันทึกวิธีแก้ไขและรูปหลังซ่อมเรียบร้อยแล้ว');
    } catch {
      setErrorMessage('ไม่สามารถบันทึกวิธีแก้ไขได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsSavingResolution(false);
    }
  };

  const statusMeta = detail
    ? TICKET_STATUS_MAP[detail.status] ?? TICKET_STATUS_MAP.pending
    : null;
  const urgencyMeta = detail?.urgency
    ? TICKET_URGENCY_MAP[detail.urgency] ?? TICKET_URGENCY_MAP.normal
    : null;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link
          to="/admin/dashboard"
          className="hover:text-[#6D28D9] transition-colors font-medium"
        >
          งานที่ได้รับมอบหมาย
        </Link>
        <ChevronRight size={16} className="text-slate-400" />
        <span className="text-[#1E1B4B] font-semibold">รายละเอียดงาน</span>
      </nav>

      {/* Alerts */}
      {feedbackMessage && (
        <div className="cc-card rounded-2xl px-4 py-3 border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 size={18} />
          {feedbackMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="cc-card rounded-2xl px-4 py-3.5 border border-amber-200 bg-amber-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-800">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchDetail()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-5 animate-pulse">
          <div className="cc-card rounded-3xl p-6 h-56 bg-white/80" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="cc-card rounded-2xl p-5 h-60 bg-white/80" />
            <div className="cc-card rounded-2xl p-5 h-60 bg-white/80" />
            <div className="cc-card rounded-2xl p-5 h-60 bg-white/80" />
          </div>
        </div>
      ) : !detail ? (
        <div className="cc-card rounded-3xl p-10 sm:p-14 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-4">
            <Inbox size={28} />
          </div>
          <h1 className="text-lg font-bold text-[#1E1B4B]">
            ยังไม่มีข้อมูลรายละเอียดงาน
          </h1>
          <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
            {ticketId
              ? 'เมื่อเชื่อมต่อ API แล้ว รายละเอียด Ticket ภาพปัญหา Timeline และฟอร์มบันทึกการซ่อมจะแสดงที่นี่'
              : 'กรุณาเลือกงานจากหน้ารายการงานเพื่อดูรายละเอียด'}
          </p>
          <Link
            to="/admin/dashboard"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors"
          >
            กลับหน้าภาพรวมงาน IT
          </Link>
        </div>
      ) : (
        <>
          {/* Ticket Header Card */}
          <section className="cc-card rounded-3xl p-5 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left info */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 text-lg sm:text-xl font-extrabold text-[#4C1D95] tracking-tight">
                    <span className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#6D28D9] inline-flex items-center justify-center">
                      <Wrench size={15} />
                    </span>
                    {detail.ticketCode}
                  </span>
                  {statusMeta && (
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>
                  )}
                  {urgencyMeta && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${urgencyMeta.className}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${urgencyMeta.dotColor}`} />
                      {urgencyMeta.label}
                    </span>
                  )}
                </div>

                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#1E1B4B]">
                    {detail.title}
                  </h1>
                  <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                    {detail.description}
                  </p>
                </div>

                <div className="pt-2 space-y-2.5 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <User size={17} className="text-[#6D28D9] mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-[#1E1B4B]">ผู้แจ้ง: </span>
                      {detail.reporter.name}
                      {detail.reporter.roleLabel && (
                        <span className="text-slate-500"> ({detail.reporter.roleLabel})</span>
                      )}
                      {detail.reporter.phone && (
                        <p className="text-xs text-slate-500 inline-flex items-center gap-1 ml-2">
                          <Phone size={12} />
                          {detail.reporter.phone}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin size={17} className="text-[#6D28D9] shrink-0" />
                    <span>
                      <span className="font-semibold text-[#1E1B4B]">สถานที่: </span>
                      {detail.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar size={17} className="text-[#6D28D9] shrink-0" />
                    <span>
                      <span className="font-semibold text-[#1E1B4B]">วันที่แจ้ง: </span>
                      {formatThaiDateTime(detail.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right image + accept button */}
              <div className="lg:col-span-4 space-y-3">
                {detail.beforeImages.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2">
                    <img
                      src={detail.beforeImages[0]}
                      alt="รูปภาพปัญหา"
                      className="w-full h-44 object-cover rounded-2xl border border-purple-100"
                    />
                    {detail.beforeImages.length > 1 && (
                      <div className="grid grid-cols-3 gap-2">
                        {detail.beforeImages.slice(1, 4).map((imgUrl, idx) => (
                          <img
                            key={imgUrl}
                            src={imgUrl}
                            alt={`รูปปัญหาเพิ่มเติม ${idx + 2}`}
                            className="w-full h-14 object-cover rounded-xl border border-purple-100"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-40 rounded-2xl border border-dashed border-purple-200 bg-[#FAF9FF] flex flex-col items-center justify-center text-slate-400 text-xs gap-1.5">
                    <ImagePlus size={24} className="text-purple-300" />
                    <span>ไม่มีรูปภาพแนบจากผู้แจ้ง</span>
                  </div>
                )}

                {detail.status === 'pending' ? (
                  <button
                    type="button"
                    onClick={() => void handleAcceptJob()}
                    disabled={isAccepting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-purple-700/20 transition-all cursor-pointer"
                  >
                    {isAccepting ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        กำลังรับงาน...
                      </>
                    ) : (
                      'รับงาน'
                    )}
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="statusSelect"
                      className="block text-xs font-semibold text-slate-500"
                    >
                      อัปเดตสถานะงาน
                    </label>
                    <select
                      id="statusSelect"
                      value={selectedStatus}
                      disabled={isUpdatingStatus}
                      onChange={(e) =>
                        void handleStatusUpdate(e.target.value as TicketStatus)
                      }
                      className="w-full rounded-xl border border-purple-200 bg-[#FAF9FF] px-3.5 py-2.5 text-sm font-semibold text-[#4C1D95] focus:outline-none focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 3-Column Lower Section matching Showcase Mockup */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Column 1: ข้อมูลงาน */}
            <section className="cc-card rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1E1B4B]">ข้อมูลงาน</h2>
              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center shrink-0">
                    <Tag size={17} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">หมวดหมู่</p>
                    <p className="font-semibold text-[#1E1B4B]">
                      {detail.categoryName || detail.category || '-'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center shrink-0">
                    <Monitor size={17} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">อุปกรณ์</p>
                    <p className="font-semibold text-[#1E1B4B]">
                      {detail.deviceName || '-'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center shrink-0">
                    <FileText size={17} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">รายละเอียดเพิ่มเติม</p>
                    <p className="font-medium text-slate-700 leading-relaxed">
                      {detail.additionalDetail || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Column 2: Timeline ความคืบหน้า */}
            <section className="cc-card rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1E1B4B]">ความคืบหน้า</h2>
              {detail.timeline.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-400">
                  <Clock size={22} className="mx-auto mb-2 text-purple-200" />
                  ยังไม่มีประวัติความคืบหน้า
                </div>
              ) : (
                <ol className="relative space-y-5 pl-6 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-purple-100">
                  {detail.timeline.map((item, idx) => {
                    const isLatest = idx === detail.timeline.length - 1;
                    return (
                      <li key={item.id} className="relative">
                        <span
                          className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center ${
                            isLatest
                              ? 'bg-[#6D28D9] text-white ring-4 ring-purple-100'
                              : 'bg-[#EDE9FE] text-[#6D28D9]'
                          }`}
                        >
                          <CheckCircle2 size={12} strokeWidth={2.5} />
                        </span>
                        <p
                          className={`text-sm font-bold ${
                            isLatest ? 'text-[#6D28D9]' : 'text-[#1E1B4B]'
                          }`}
                        >
                          {item.label}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatThaiDateTime(item.createdAt)}
                        </p>
                        {item.note && (
                          <p className="text-xs text-slate-600 mt-1">{item.note}</p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>

            {/* Column 3: บันทึกการซ่อม */}
            <section className="cc-card rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1E1B4B]">บันทึกการซ่อม</h2>
              <form onSubmit={(e) => void handleSaveResolution(e)} className="space-y-3.5">
                <textarea
                  rows={4}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="บันทึกรายละเอียดและวิธีแก้ไขปัญหา..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 resize-none"
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="submit"
                    disabled={isSavingResolution}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    {isSavingResolution ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    บันทึก
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-purple-200 bg-purple-50/60 hover:bg-purple-100/70 text-[#6D28D9] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <ImagePlus size={16} />
                    แนบรูปภาพ
                  </button>
                </div>

                {/* Selected / Saved After-repair images */}
                {(previewUrls.length > 0 || detail.afterImages.length > 0) && (
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {detail.afterImages.map((imgUrl, idx) => (
                      <img
                        key={imgUrl}
                        src={imgUrl}
                        alt={`รูปหลังซ่อม ${idx + 1}`}
                        className="w-full h-16 object-cover rounded-xl border border-purple-100"
                      />
                    ))}
                    {previewUrls.map((url, idx) => (
                      <div key={url} className="relative group">
                        <img
                          src={url}
                          alt={`ตัวอย่างรูปหลังซ่อม ${idx + 1}`}
                          className="w-full h-16 object-cover rounded-xl border border-purple-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeSelectedFile(idx)}
                          aria-label="ลบรูปภาพ"
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-800/80 text-white flex items-center justify-center cursor-pointer hover:bg-red-500 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
