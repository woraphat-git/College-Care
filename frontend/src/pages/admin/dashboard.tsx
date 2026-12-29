import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Ticket,
  Sparkles,
  Wrench,
  CheckCircle2,
  MapPin,
  BarChart3,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import {
  getAdminDashboard,
  TICKET_URGENCY_MAP,
  type AdminOverviewStats,
  type MonthlyTicketStat,
  type TicketItem,
} from '../../services/ticketService';

const DEFAULT_STATS: AdminOverviewStats = {
  total: 0,
  newCount: 0,
  inProgress: 0,
  resolved: 0,
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminOverviewStats>(DEFAULT_STATS);
  const [priorityTasks, setPriorityTasks] = useState<TicketItem[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyTicketStat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getAdminDashboard();
      setStats(data.stats ?? DEFAULT_STATS);
      setPriorityTasks(Array.isArray(data.priorityTasks) ? data.priorityTasks : []);
      setMonthlyStats(Array.isArray(data.monthlyStats) ? data.monthlyStats : []);
    } catch {
      setStats(DEFAULT_STATS);
      setPriorityTasks([]);
      setMonthlyStats([]);
      setErrorMessage('ไม่สามารถโหลดข้อมูลแดชบอร์ดจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const maxMonthlyCount = useMemo(
    () => Math.max(...monthlyStats.map((m) => m.count), 1),
    [monthlyStats]
  );

  const overviewCards = [
    { label: 'งานทั้งหมด', value: stats.total, color: 'text-[#6D28D9]', bg: 'bg-purple-50', icon: Ticket },
    { label: 'งานใหม่', value: stats.newCount, color: 'text-orange-600', bg: 'bg-orange-50', icon: Sparkles },
    { label: 'กำลังซ่อม', value: stats.inProgress, color: 'text-blue-600', bg: 'bg-blue-50', icon: Wrench },
    { label: 'เสร็จแล้ว', value: stats.resolved, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            ภาพรวมงาน IT
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mt-1">
            สรุปสถานะการแจ้งปัญหาและรายการงานที่ต้องดำเนินการเร่งด่วน
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchDashboard()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-purple-100 hover:bg-purple-50 text-[#6D28D9] text-xs font-semibold transition-colors self-start sm:self-center cursor-pointer disabled:opacity-60"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          รีเฟรชข้อมูล
        </button>
      </div>

      {/* API Error Notice */}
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

      {/* Overview Stats matching Design #8 */}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Priority Tasks List */}
        <section className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
              งานที่ต้องดำเนินการ
            </h2>
            {!isLoading && (
              <span className="text-xs font-semibold text-[#6D28D9] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
                {priorityTasks.length} รายการ
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="cc-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 animate-pulse"
                >
                  <div className="space-y-2 flex-1 max-w-sm">
                    <div className="h-3.5 w-32 rounded bg-purple-100/70" />
                    <div className="h-4 w-52 rounded bg-slate-100" />
                    <div className="h-3 w-36 rounded bg-slate-100" />
                  </div>
                  <div className="h-9 w-20 rounded-xl bg-purple-100/70" />
                </div>
              ))}
            </div>
          ) : priorityTasks.length === 0 ? (
            <div className="cc-card rounded-2xl p-8 sm:p-10 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                <Inbox size={24} />
              </div>
              <h3 className="font-bold text-[#1E1B4B] text-base">
                ยังไม่มีงานที่ต้องดำเนินการ
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                เมื่อเชื่อมต่อ API แล้ว รายการ Ticket ที่รอมอบหมายหรือเร่งด่วนจะแสดงที่นี่
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {priorityTasks.map((task) => {
                const urgencyMeta =
                  TICKET_URGENCY_MAP[task.urgency ?? 'normal'] ?? TICKET_URGENCY_MAP.normal;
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
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${urgencyMeta.className}`}
                          >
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

                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3EFFF] hover:bg-[#6D28D9] text-[#6D28D9] hover:text-white text-sm font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                      รับงาน
                      <ArrowRight size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Mini Analytics Card inspired by Design #11 */}
        <section className="lg:col-span-5">
          <div className="cc-card rounded-2xl p-5 sm:p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
                  สถิติการแจ้งปัญหา
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  จำนวน Ticket รายเดือน
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
                <BarChart3 size={18} />
              </div>
            </div>

            {isLoading ? (
              <div className="flex-1 flex items-end justify-between gap-3 pt-4 min-h-[180px] animate-pulse">
                {[45, 70, 55, 85, 60].map((height, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 justify-end h-full">
                    <div
                      className="w-full max-w-[42px] bg-purple-100/70 rounded-t-xl"
                      style={{ height: `${height}%` }}
                    />
                    <div className="h-3 w-8 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : monthlyStats.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center min-h-[180px] py-6">
                <div className="w-11 h-11 rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-2.5">
                  <BarChart3 size={20} />
                </div>
                <p className="text-sm font-semibold text-[#1E1B4B]">
                  ยังไม่มีข้อมูลสถิติ
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                  กราฟจะแสดงอัตโนมัติเมื่อได้รับข้อมูลจาก API
                </p>
              </div>
            ) : (
              <div className="flex-1 flex items-end justify-between gap-3 pt-4 min-h-[180px]">
                {monthlyStats.map((bar) => {
                  const pct = Math.max(Math.round((bar.count / maxMonthlyCount) * 100), 6);
                  return (
                    <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-xs font-bold text-[#4C1D95] tabular-nums">
                        {bar.count}
                      </span>
                      <div className="w-full max-w-[42px] bg-[#F3EFFF] rounded-t-xl flex items-end overflow-hidden h-36">
                        <div
                          className="w-full bg-gradient-to-t from-[#6D28D9] to-[#9061F9] rounded-t-xl transition-all duration-300"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {bar.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}