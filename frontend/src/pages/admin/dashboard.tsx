import {
  ArrowRight,
  Ticket,
  Sparkles,
  Wrench,
  CheckCircle2,
  MapPin,
  BarChart3,
} from 'lucide-react';

const overviewStats = [
  { label: 'งานทั้งหมด', value: 15, color: 'text-[#6D28D9]', bg: 'bg-purple-50', icon: Ticket },
  { label: 'งานใหม่', value: 5, color: 'text-orange-600', bg: 'bg-orange-50', icon: Sparkles },
  { label: 'กำลังซ่อม', value: 7, color: 'text-blue-600', bg: 'bg-blue-50', icon: Wrench },
  { label: 'เสร็จแล้ว', value: 3, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
];

const priorityTasks = [
  {
    id: 'CC-2026-00012',
    title: 'เครื่องพิมพ์ไม่ทำงาน',
    location: 'อาคาร 2 • ห้องธุรการ',
    urgency: 'ความสำคัญสูง',
    urgencyStyle: 'bg-red-50 text-red-600 border-red-200/70',
    dotColor: 'bg-red-500',
  },
  {
    id: 'CC-2026-00008',
    title: 'อินเทอร์เน็ตช้าและหลุดบ่อย',
    location: 'อาคาร 1 • ชั้น 2',
    urgency: 'ปานกลาง',
    urgencyStyle: 'bg-amber-50 text-amber-600 border-amber-200/70',
    dotColor: 'bg-amber-500',
  },
  {
    id: 'CC-2026-00010',
    title: 'โปรเจกเตอร์เปิดไม่ติด',
    location: 'ห้องประชุมใหญ่ อาคาร 3',
    urgency: 'ปกติ',
    urgencyStyle: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    dotColor: 'bg-emerald-500',
  },
];

const monthlyBars = [
  { month: 'ส.ค.', value: 18, pct: 52 },
  { month: 'ก.ย.', value: 24, pct: 70 },
  { month: 'ต.ค.', value: 21, pct: 60 },
  { month: 'พ.ย.', value: 31, pct: 90 },
  { month: 'ธ.ค.', value: 34, pct: 100 },
];

export default function AdminDashboard() {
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
        <span className="text-xs text-slate-400 self-start sm:self-center">
          ข้อมูลตัวอย่าง
        </span>
      </div>

      {/* Overview Stats matching Design #8 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {overviewStats.map((stat) => {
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
                <p className={`text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums ${stat.color}`}>
                  {stat.value}
                </p>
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
            <span className="text-xs font-semibold text-[#6D28D9] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
              {priorityTasks.length} รายการ
            </span>
          </div>

          <div className="space-y-3">
            {priorityTasks.map((task) => (
              <div
                key={task.id}
                className="cc-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-purple-200 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full mt-2 shrink-0 ${task.dotColor}`} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#6D28D9] tracking-wide">
                        {task.id}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${task.urgencyStyle}`}
                      >
                        {task.urgency}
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
            ))}
          </div>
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
                  จำนวน Ticket ย้อนหลัง 5 เดือน
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center">
                <BarChart3 size={18} />
              </div>
            </div>

            <div className="flex-1 flex items-end justify-between gap-3 pt-4 min-h-[180px]">
              {monthlyBars.map((bar) => (
                <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-bold text-[#4C1D95] tabular-nums">
                    {bar.value}
                  </span>
                  <div className="w-full max-w-[42px] bg-[#F3EFFF] rounded-t-xl flex items-end overflow-hidden h-36">
                    <div
                      className="w-full bg-gradient-to-t from-[#6D28D9] to-[#9061F9] rounded-t-xl transition-all duration-300"
                      style={{ height: `${bar.pct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {bar.month}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}