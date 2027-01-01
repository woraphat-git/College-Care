import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Ticket,
  Sparkles,
  Wrench,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Inbox,
  CalendarDays,
} from 'lucide-react';
import {
  TICKET_STATUS_MAP,
  TICKET_URGENCY_MAP,
} from '../../services/ticketService';
import {
  getTechnicianDashboard,
  type TechnicianDashboardStats,
  type TechnicianWorkDetail,
} from '../../services/technicianService';

const DEFAULT_STATS: TechnicianDashboardStats = {
  total: 0,
  newCount: 0,
  inProgress: 0,
  resolved: 0,
};

export default function TechnicianHomePage() {
  const [stats, setStats] = useState<TechnicianDashboardStats>(DEFAULT_STATS);
  const [tasks, setTasks] = useState<TechnicianWorkDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getTechnicianDashboard();
      setStats(data.stats ?? DEFAULT_STATS);
      setTasks(Array.isArray(data.assignedTickets) ? data.assignedTickets : []);
    } catch {
      setStats(DEFAULT_STATS);
      setTasks([]);
      setErrorMessage(
        'ไม่สามารถโหลดรายการงานช่าง IT จากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const overviewCards = [
    { label: 'งานทั้งหมด', value: stats.total, color: 'text-[#6D28D9]', bg: 'bg-purple-50', icon: Ticket },
    { label: 'งานใหม่', value: stats.newCount, color: 'text-orange-600', bg: 'bg-orange-50', icon: Sparkles },
    { label: 'กำลังซ่อม', value: stats.inProgress, color: 'text-blue-600', bg: 'bg-blue-50', icon: Wrench },
    { label: 'เสร็จแล้ว', value: stats.resolved, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            ภาพรวมงานเจ้าหน้าที่ IT
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mt-1">
            ตรวจสอบรายการแจ้งปัญหาที่ได้รับมอบหมายและจัดการสถานะการซ่อม
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <Link
            to="/technician/calendar"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors shadow-sm shadow-purple-700/20"
          >
            <CalendarDays size={14} />
            ปฏิทินงานซ่อม
          </Link>
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-purple-100 hover:bg-purple-50 text-[#6D28D9] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            รีเฟรชข้อมูล
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="cc-card rounded-2xl px-4 py-3.5 border border-amber-200 bg-amber-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-800">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchDashboard()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {overviewCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="cc-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs sm:text-sm font-medium text-slate-500">
                  {stat.label}
                </p>
                {isLoading ? (
                  <div className="h-8 w-12 rounded-lg bg-purple-100/70 animate-pulse mt-1.5" />
                ) : (
                  <p className={`text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums ${stat.color}`}>
                    {stat.value}
                  </p>
                )}
              </div>
              <div className={`w-11 h-11 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                <Icon size={21} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Assigned Work List */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
            งานที่ต้องดำเนินการ
          </h2>
          {!isLoading && (
            <span className="text-xs font-semibold text-[#6D28D9] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
              {tasks.length} รายการ
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="cc-card rounded-2xl p-5 flex items-center justify-between gap-4 animate-pulse"
              >
                <div className="space-y-2 flex-1 max-w-sm">
                  <div className="h-3.5 w-32 rounded bg-purple-100/70" />
                  <div className="h-4 w-56 rounded bg-slate-100" />
                  <div className="h-3 w-40 rounded bg-slate-100" />
                </div>
                <div className="h-9 w-24 rounded-xl bg-purple-100/70" />
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="cc-card rounded-2xl p-10 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
              <Inbox size={24} />
            </div>
            <h3 className="font-bold text-[#1E1B4B] text-base">
              ยังไม่มีงานที่ได้รับมอบหมาย
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              เมื่อเชื่อมต่อ API แล้ว รายการงานซ่อมสำหรับเจ้าหน้าที่ IT จะแสดงที่นี่
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const urgencyMeta =
                TICKET_URGENCY_MAP[task.urgency ?? 'normal'] ?? TICKET_URGENCY_MAP.normal;
              const statusMeta =
                TICKET_STATUS_MAP[task.status] ?? TICKET_STATUS_MAP.pending;
              return (
                <div
                  key={task.id}
                  className="cc-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-200 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full mt-2 shrink-0 ${urgencyMeta.dotColor}`} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#6D28D9] tracking-wide">
                          {task.ticketCode}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusMeta.className}`}>
                          {statusMeta.label}
                        </span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${urgencyMeta.className}`}>
                          {urgencyMeta.label}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#1E1B4B] text-sm sm:text-base mt-1">
                        {task.title}
                      </h3>
                      <p className="inline-flex items-center gap-1 text-xs text-slate-500 mt-1">
                        <MapPin size={13} className="text-slate-400" />
                        {task.location}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/technician/work/${task.id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3EFFF] hover:bg-[#6D28D9] text-[#6D28D9] hover:text-white text-sm font-semibold transition-colors shrink-0"
                  >
                    ดูรายละเอียด
                    <ArrowRight size={15} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
