import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Plus,
  Ticket,
  Clock,
  Wrench,
  CheckCircle2,
  Monitor,
  Wifi,
  Printer,
  Projector,
  Headset,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import {
  getUserDashboard,
  TICKET_STATUS_MAP,
  type TicketCategory,
  type TicketItem,
  type UserTicketSummary,
} from '../../services/ticketService';
import ReportIssuePage from './reportissue';
import MyTicketsPage from './mytickets';

interface StoredUser {
  firstname?: string;
  lastname?: string;
}

const DEFAULT_SUMMARY: UserTicketSummary = {
  total: 0,
  pending: 0,
  inProgress: 0,
  resolved: 0,
};

function getCategoryIcon(category?: TicketCategory) {
  switch (category) {
    case 'network':
      return Wifi;
    case 'printer':
      return Printer;
    case 'av':
      return Projector;
    case 'computer':
    default:
      return Monitor;
  }
}

function formatThaiDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function Userpage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab');

  const [user, setUser] = useState<StoredUser | null>(null);
  const [summary, setSummary] = useState<UserTicketSummary>(DEFAULT_SUMMARY);
  const [recentTickets, setRecentTickets] = useState<TicketItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      setUser(null);
    }
  }, []);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getUserDashboard();
      setSummary(data.summary ?? DEFAULT_SUMMARY);
      setRecentTickets(Array.isArray(data.recentTickets) ? data.recentTickets : []);
    } catch {
      setSummary(DEFAULT_SUMMARY);
      setRecentTickets([]);
      setErrorMessage('ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'create' || activeTab === 'tickets') return;
    void fetchDashboard();
  }, [activeTab, fetchDashboard]);

  if (activeTab === 'create') {
    return <ReportIssuePage />;
  }

  if (activeTab === 'tickets') {
    return <MyTicketsPage />;
  }

  const statCards = [
    { label: 'ทั้งหมด', value: summary.total, color: 'text-[#6D28D9]', bg: 'bg-purple-50', icon: Ticket },
    { label: 'รอตรวจสอบ', value: summary.pending, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
    { label: 'กำลังดำเนินการ', value: summary.inProgress, color: 'text-blue-600', bg: 'bg-blue-50', icon: Wrench },
    { label: 'เสร็จแล้ว', value: summary.resolved, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          สวัสดี, {user?.firstname || 'ผู้ใช้งาน'}
        </h1>
        <p className="text-slate-500 text-sm sm:text-base mt-1">
          ยินดีต้อนรับสู่ College Care — ศูนย์แจ้งปัญหา IT ภายในวิทยาลัย
        </p>
      </div>

      {/* Hero CTA Banner matching Design #4 */}
      <div className="cc-banner-gradient rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-purple-900/15 relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute right-12 -bottom-12 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
              <Headset size={26} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">
                ต้องการแจ้งปัญหา IT?
              </h2>
              <p className="text-purple-100 text-sm mt-1 max-w-md leading-relaxed">
                แจ้งปัญหาได้ง่าย เจ้าหน้าที่พร้อมตรวจสอบและดำเนินการแก้ไขให้คุณอย่างรวดเร็ว
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/users/userpage?tab=create')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-[#6D28D9] font-bold text-sm hover:bg-purple-50 shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus size={18} strokeWidth={2.5} />
            แจ้งปัญหาใหม่
          </button>
        </div>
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

      {/* Summary Stats */}
      <section>
        <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B] mb-3.5">
          สรุปรายการของฉัน
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="cc-card rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs sm:text-sm font-medium text-slate-500">
                    {item.label}
                  </p>
                  {isLoading ? (
                    <div className="h-8 w-12 rounded-lg bg-purple-100/70 animate-pulse mt-1.5" />
                  ) : (
                    <p className={`text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums ${item.color}`}>
                      {item.value}
                    </p>
                  )}
                </div>
                <div className={`w-10 h-10 rounded-xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                  <Icon size={20} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Tickets */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
            รายการล่าสุด
          </h2>
          {!isLoading && recentTickets.length > 0 && (
            <span className="text-xs font-medium text-slate-500">
              {recentTickets.length} รายการ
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
                <div className="flex items-start gap-3.5 flex-1">
                  <div className="w-11 h-11 rounded-xl bg-purple-100/70 shrink-0" />
                  <div className="space-y-2 flex-1 max-w-sm">
                    <div className="h-3.5 w-32 rounded bg-purple-100/70" />
                    <div className="h-4 w-56 rounded bg-slate-100" />
                    <div className="h-3 w-40 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-5 w-24 rounded bg-purple-100/70 hidden sm:block" />
              </div>
            ))}
          </div>
        ) : recentTickets.length === 0 ? (
          <div className="cc-card rounded-2xl p-8 sm:p-10 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
              <Inbox size={24} />
            </div>
            <h3 className="font-bold text-[#1E1B4B] text-base">
              ยังไม่มีรายการแจ้งปัญหา
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              เมื่อมีการเชื่อมต่อ API และคุณเริ่มแจ้งปัญหา IT รายการล่าสุดจะแสดงที่นี่
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTickets.map((ticket) => {
              const Icon = getCategoryIcon(ticket.category);
              const statusMeta = TICKET_STATUS_MAP[ticket.status] ?? TICKET_STATUS_MAP.pending;
              return (
                <div
                  key={ticket.id}
                  className="cc-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-200 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#6D28D9] tracking-wide">
                          {ticket.ticketCode}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#1E1B4B] text-sm sm:text-base mt-1">
                        {ticket.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {ticket.location} • {formatThaiDate(ticket.createdAt)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="inline-flex items-center justify-end gap-1.5 text-sm font-semibold text-[#6D28D9] hover:text-[#5B21B6] transition-colors shrink-0 cursor-pointer"
                  >
                    ดูรายละเอียด
                    <ArrowRight size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Userpage;