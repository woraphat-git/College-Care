import { useEffect, useState } from 'react';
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
  Headset,
} from 'lucide-react';

interface StoredUser {
  firstname?: string;
  lastname?: string;
}

const stats = [
  { label: 'ทั้งหมด', value: 12, color: 'text-[#6D28D9]', bg: 'bg-purple-50', icon: Ticket },
  { label: 'รอตรวจสอบ', value: 3, color: 'text-amber-600', bg: 'bg-amber-50', icon: Clock },
  { label: 'กำลังดำเนินการ', value: 4, color: 'text-blue-600', bg: 'bg-blue-50', icon: Wrench },
  { label: 'เสร็จแล้ว', value: 5, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
];

const recentTickets = [
  {
    id: 'CC-2026-00001',
    title: 'คอมพิวเตอร์เปิดไม่ติด',
    location: 'อาคาร 2 ห้อง 203',
    date: '09 ธ.ค. 2569',
    status: 'กำลังดำเนินการ',
    statusStyle: 'bg-blue-50 text-blue-600 border-blue-200/60',
    icon: Monitor,
  },
  {
    id: 'CC-2026-00002',
    title: 'อินเทอร์เน็ตช้าและหลุดบ่อย',
    location: 'อาคาร 1 ห้อง 105',
    date: '08 ธ.ค. 2569',
    status: 'รอตรวจสอบ',
    statusStyle: 'bg-amber-50 text-amber-600 border-amber-200/60',
    icon: Wifi,
  },
  {
    id: 'CC-2026-00003',
    title: 'เครื่องพิมพ์ไม่ทำงาน',
    location: 'ห้องพักอาจารย์ ชั้น 3',
    date: '07 ธ.ค. 2569',
    status: 'แก้ไขแล้ว',
    statusStyle: 'bg-emerald-50 text-emerald-600 border-emerald-200/60',
    icon: Printer,
  },
];

function Userpage() {
  const [user, setUser] = useState<StoredUser | null>(null);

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
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-[#6D28D9] font-bold text-sm hover:bg-purple-50 shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Plus size={18} strokeWidth={2.5} />
            แจ้งปัญหาใหม่
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <section>
        <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B] mb-3.5">
          สรุปรายการของฉัน
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {stats.map((item) => {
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
                  <p className={`text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums ${item.color}`}>
                    {item.value}
                  </p>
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
          <span className="text-xs text-slate-400">ข้อมูลตัวอย่าง</span>
        </div>

        <div className="space-y-3">
          {recentTickets.map((ticket) => {
            const Icon = ticket.icon;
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
                        {ticket.id}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${ticket.statusStyle}`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-[#1E1B4B] text-sm sm:text-base mt-1">
                      {ticket.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {ticket.location} • {ticket.date}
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
      </section>
    </div>
  );
}

export default Userpage;