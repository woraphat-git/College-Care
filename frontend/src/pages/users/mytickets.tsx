import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Wifi,
  Printer,
  Projector,
  Cpu,
  HelpCircle,
  MapPin,
  Clock,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Inbox,
  X,
} from 'lucide-react';
import {
  getMyTickets,
  type TicketCategory,
  type TicketItem,
  type TicketStatus,
} from '../../services/ticketService';

type StatusFilter = 'all' | 'pending' | 'in_progress' | 'resolved';
type ViewMode = 'calendar' | 'list';

const THAI_MONTHS = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

const WEEKDAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

const CALENDAR_STATUS_META: Record<
  TicketStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  pending: {
    label: 'รอดำเนินการ',
    badgeClass: 'bg-blue-50 text-blue-600 border-blue-200/70',
    dotClass: 'bg-blue-500',
  },
  assigned: {
    label: 'รอดำเนินการ',
    badgeClass: 'bg-blue-50 text-blue-600 border-blue-200/70',
    dotClass: 'bg-blue-500',
  },
  in_progress: {
    label: 'กำลังดำเนินการ',
    badgeClass: 'bg-amber-50 text-amber-600 border-amber-200/70',
    dotClass: 'bg-amber-400',
  },
  resolved: {
    label: 'เสร็จสิ้น',
    badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  },
  closed: {
    label: 'เสร็จสิ้น',
    badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  },
  rejected: {
    label: 'ยกเลิก',
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/70',
    dotClass: 'bg-rose-500',
  },
};

const CATEGORY_META: Record<
  TicketCategory,
  { label: string; icon: typeof Monitor }
> = {
  computer: { label: 'Hardware', icon: Monitor },
  network: { label: 'Network', icon: Wifi },
  printer: { label: 'Printer', icon: Printer },
  av: { label: 'AV / Projector', icon: Projector },
  software: { label: 'Software', icon: Cpu },
  other: { label: 'Other', icon: HelpCircle },
};

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toMonthParam(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function getTicketDateKey(createdAt: string): string {
  const parsed = new Date(createdAt);
  if (Number.isNaN(parsed.getTime())) return '';
  return toDateKey(parsed);
}

function formatThaiTime(createdAt: string): string {
  const parsed = new Date(createdAt);
  if (Number.isNaN(parsed.getTime())) return '';
  const hh = String(parsed.getHours()).padStart(2, '0');
  const mm = String(parsed.getMinutes()).padStart(2, '0');
  return `${hh}:${mm} น.`;
}

function formatThaiFullDate(date: Date): string {
  return `${date.getDate()} ${THAI_MONTHS[date.getMonth()]} ${date.getFullYear() + 543}`;
}

function matchesStatusFilter(status: TicketStatus, filter: StatusFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'pending') return status === 'pending' || status === 'assigned';
  if (filter === 'in_progress') return status === 'in_progress';
  if (filter === 'resolved') return status === 'resolved' || status === 'closed';
  return true;
}

interface CalendarDayCell {
  date: Date;
  dateKey: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

function buildCalendarGrid(viewMonth: Date): CalendarDayCell[] {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Sun
  const startDate = new Date(year, month, 1 - startWeekday);
  const todayKey = toDateKey(new Date());

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(startDate);
    cellDate.setDate(startDate.getDate() + i);
    const dateKey = toDateKey(cellDate);
    cells.push({
      date: cellDate,
      dateKey,
      isCurrentMonth: cellDate.getMonth() === month,
      isToday: dateKey === todayKey,
    });
  }
  return cells;
}

const FILTER_TABS: Array<{
  key: StatusFilter;
  label: string;
  dotColor?: string;
}> = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'pending', label: 'รอดำเนินการ', dotColor: 'bg-blue-500' },
  { key: 'in_progress', label: 'กำลังดำเนินการ', dotColor: 'bg-amber-400' },
  { key: 'resolved', label: 'เสร็จสิ้น', dotColor: 'bg-emerald-500' },
];

export default function MyTicketsPage() {
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() => today);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');

  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<TicketItem | null>(null);

  const monthParam = toMonthParam(viewMonth);

  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getMyTickets({ month: monthParam });
      setTickets(Array.isArray(data) ? data : []);
    } catch {
      setTickets([]);
      setErrorMessage(
        'ไม่สามารถโหลดข้อมูลรายการแจ้งปัญหาจาก API ได้ (รอเชื่อมต่อ GET /tickets/my)'
      );
    } finally {
      setIsLoading(false);
    }
  }, [monthParam]);

  useEffect(() => {
    void fetchTickets();
  }, [fetchTickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => matchesStatusFilter(ticket.status, statusFilter));
  }, [tickets, statusFilter]);

  const ticketsByDate = useMemo(() => {
    const map = new Map<string, TicketItem[]>();
    filteredTickets.forEach((ticket) => {
      const key = getTicketDateKey(ticket.createdAt);
      if (!key) return;
      const list = map.get(key) ?? [];
      list.push(ticket);
      map.set(key, list);
    });
    return map;
  }, [filteredTickets]);

  const selectedDateKey = toDateKey(selectedDate);
  const selectedDayTickets = ticketsByDate.get(selectedDateKey) ?? [];

  const calendarCells = useMemo(() => buildCalendarGrid(viewMonth), [viewMonth]);

  const handlePrevMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleGoToday = () => {
    const now = new Date();
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(now);
  };

  const handleSelectDay = (cell: CalendarDayCell) => {
    setSelectedDate(cell.date);
    if (!cell.isCurrentMonth) {
      setViewMonth(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
    }
  };

  const renderTicketCard = (ticket: TicketItem, showDate = false) => {
    const categoryMeta =
      CATEGORY_META[ticket.category ?? 'computer'] ?? CATEGORY_META.computer;
    const Icon = categoryMeta.icon;
    const statusMeta =
      CALENDAR_STATUS_META[ticket.status] ?? CALENDAR_STATUS_META.pending;
    const timeText = formatThaiTime(ticket.createdAt);
    const createdDate = new Date(ticket.createdAt);
    const dateLabel = !Number.isNaN(createdDate.getTime())
      ? formatThaiFullDate(createdDate)
      : '';

    return (
      <button
        key={ticket.id}
        type="button"
        onClick={() => setSelectedTicket(ticket)}
        className="w-full text-left rounded-2xl border border-purple-100/90 bg-white hover:border-purple-300 hover:shadow-md hover:shadow-purple-900/5 p-4 flex items-center justify-between gap-3 transition-all cursor-pointer group"
      >
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center shrink-0">
            <Icon size={21} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-slate-400 tracking-wide">
                {ticket.ticketCode}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border shrink-0 ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <h3 className="font-bold text-[#1E1B4B] text-sm sm:text-[15px] mt-0.5 truncate">
              {ticket.title}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Icon size={12} className="text-slate-400" />
                {categoryMeta.label}
              </span>
              <span className="inline-flex items-center gap-1 min-w-0 truncate">
                <MapPin size={12} className="text-slate-400 shrink-0" />
                <span className="truncate">{ticket.location}</span>
              </span>
            </div>

            {(showDate || timeText) && (
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Clock size={12} />
                <span>
                  {showDate && dateLabel ? `${dateLabel} • ` : ''}
                  {timeText}
                </span>
              </div>
            )}
          </div>
        </div>

        <ChevronRight
          size={18}
          className="text-slate-300 group-hover:text-[#6D28D9] transition-colors shrink-0"
        />
      </button>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#1E1B4B]">
          รายการของฉัน
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          ดูรายการแจ้งปัญหา และติดตามสถานะการซ่อมผ่านปฏิทิน
        </p>
      </div>

      {/* Filter Pills + View Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 bg-white border border-purple-100/90 rounded-2xl p-1 shadow-xs">
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F3EFFF] text-[#6D28D9]'
                    : 'text-slate-600 hover:bg-purple-50/60'
                }`}
              >
                {tab.key === 'all' ? (
                  <Briefcase size={15} className={active ? 'text-[#6D28D9]' : 'text-slate-400'} />
                ) : (
                  <span className={`w-2.5 h-2.5 rounded-full ${tab.dotColor}`} />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-[#6D28D9] text-white shadow-sm shadow-purple-700/20'
                : 'bg-white border border-purple-100 text-slate-600 hover:bg-purple-50'
            }`}
          >
            <CalendarIcon size={16} />
            ปฏิทิน
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[#6D28D9] text-white shadow-sm shadow-purple-700/20'
                : 'bg-white border border-purple-100 text-slate-600 hover:bg-purple-50'
            }`}
          >
            <List size={16} />
            รายการ
          </button>
        </div>
      </div>

      {/* API Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="cc-card rounded-2xl px-4 py-3.5 border border-amber-200 bg-amber-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-800">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchTickets()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Calendar Card */}
          <section className="lg:col-span-7 cc-card rounded-3xl p-4 sm:p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="เดือนก่อนหน้า"
                  className="w-8 h-8 rounded-full border border-purple-100 bg-white hover:bg-purple-50 text-slate-500 hover:text-[#6D28D9] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="เดือนถัดไป"
                  className="w-8 h-8 rounded-full border border-purple-100 bg-white hover:bg-purple-50 text-slate-500 hover:text-[#6D28D9] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight size={17} />
                </button>
                <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B] ml-1">
                  {THAI_MONTHS[viewMonth.getMonth()]} {viewMonth.getFullYear() + 543}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleGoToday}
                className="px-3.5 py-1.5 rounded-xl border border-purple-200 bg-white hover:bg-purple-50 text-[#6D28D9] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                วันนี้
              </button>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 border-t border-l border-purple-100/70 rounded-t-xl overflow-hidden">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-2.5 text-center text-xs font-semibold text-slate-500 bg-[#FAF8FF] border-r border-b border-purple-100/70"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 border-l border-purple-100/70 rounded-b-xl overflow-hidden">
              {calendarCells.map((cell) => {
                const dayTickets = ticketsByDate.get(cell.dateKey) ?? [];
                const isSelected = cell.dateKey === selectedDateKey;
                const dotColors = dayTickets
                  .slice(0, 4)
                  .map(
                    (t) =>
                      (CALENDAR_STATUS_META[t.status] ?? CALENDAR_STATUS_META.pending)
                        .dotClass
                  );

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => handleSelectDay(cell)}
                    className={`relative h-14 sm:h-16 p-1.5 border-r border-b border-purple-100/70 flex flex-col items-center justify-start transition-colors cursor-pointer ${
                      cell.isCurrentMonth
                        ? 'bg-white hover:bg-purple-50/50'
                        : 'bg-slate-50/40 hover:bg-purple-50/30'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-[#6D28D9] text-white font-bold shadow-sm shadow-purple-700/30'
                          : cell.isToday
                            ? 'bg-[#EDE9FE] text-[#6D28D9] font-bold'
                            : cell.isCurrentMonth
                              ? 'text-[#1E1B4B] font-medium'
                              : 'text-slate-300 font-normal'
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>

                    {dotColors.length > 0 && (
                      <div className="flex items-center justify-center gap-1 mt-1">
                        {dotColors.map((dotClass, idx) => (
                          <span
                            key={`${cell.dateKey}-dot-${idx}`}
                            className={`w-1.5 h-1.5 rounded-full ${dotClass}`}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Status Legend */}
            <div className="mt-4 px-3 py-2.5 rounded-xl bg-[#F8F6FE] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                รอดำเนินการ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                กำลังดำเนินการ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                เสร็จสิ้น
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                ยกเลิก
              </span>
            </div>
          </section>

          {/* Right: Selected Day Tickets */}
          <section className="lg:col-span-5 cc-card rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
                รายการในวันที่ {formatThaiFullDate(selectedDate)}
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F3EFFF] text-[#6D28D9] text-xs font-semibold shrink-0 tabular-nums">
                {selectedDayTickets.length} รายการ
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-purple-100 p-4 flex items-center gap-3.5 animate-pulse"
                  >
                    <div className="w-11 h-11 rounded-xl bg-purple-100/70 shrink-0" />
                    <div className="space-y-2 flex-1">
                      <div className="h-3 w-28 rounded bg-purple-100/70" />
                      <div className="h-4 w-44 rounded bg-slate-100" />
                      <div className="h-3 w-36 rounded bg-slate-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : selectedDayTickets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-purple-200 bg-[#FAF8FF] p-8 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                  <Inbox size={24} />
                </div>
                <p className="font-bold text-sm text-[#1E1B4B]">
                  ไม่มีรายการแจ้งปัญหาในวันนี้
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  ลองคลิกวันที่ที่มีจุดสีในปฏิทิน เพื่อดูรายละเอียดรายการที่เคยแจ้ง
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayTickets.map((ticket) => renderTicketCard(ticket))}
              </div>
            )}

            {/* Helper Tip Card */}
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="w-full text-left rounded-2xl bg-[#F5F2FF] hover:bg-[#EDE9FE] border border-purple-100/90 p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white text-[#6D28D9] flex items-center justify-center shrink-0 shadow-2xs">
                  <Lightbulb size={17} />
                </div>
                <p className="text-xs text-[#4C1D95] leading-relaxed">
                  คลิกวันที่ในปฏิทินเพื่อดูรายละเอียดงาน
                  <br />
                  หรือเลือกแท็บด้านบนเพื่อดูรายการทั้งหมด
                </p>
              </div>
              <ArrowRight size={17} className="text-[#6D28D9] shrink-0" />
            </button>
          </section>
        </div>
      ) : (
        /* List View */
        <section className="cc-card rounded-3xl p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
              รายการทั้งหมดในเดือน {THAI_MONTHS[viewMonth.getMonth()]}{' '}
              {viewMonth.getFullYear() + 543}
            </h2>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F3EFFF] text-[#6D28D9] text-xs font-semibold shrink-0 tabular-nums">
              {filteredTickets.length} รายการ
            </span>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-purple-100 p-4 flex items-center gap-3.5 animate-pulse"
                >
                  <div className="w-11 h-11 rounded-xl bg-purple-100/70 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 w-28 rounded bg-purple-100/70" />
                    <div className="h-4 w-56 rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-purple-200 bg-[#FAF8FF] p-10 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                <Inbox size={24} />
              </div>
              <p className="font-bold text-sm text-[#1E1B4B]">
                ไม่พบรายการแจ้งปัญหาในเดือนนี้
              </p>
              <p className="text-xs text-slate-500 mt-1">
                เมื่อ API พร้อมใช้งานและคุณมีการแจ้งปัญหา รายการจะแสดงที่นี่
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTickets.map((ticket) => renderTicketCard(ticket, true))}
            </div>
          )}
        </section>
      )}

      {/* Subtle Footer */}
      <footer className="pt-2 pb-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
        <div>
          <span className="font-bold text-[#6D28D9]">College Care</span>
          <span className="mx-2 text-slate-300">|</span>
          <span>IT Helpdesk System</span>
        </div>
        <span>ดูแลทุกปัญหา เพื่อการเรียนรู้ที่ดีกว่า</span>
      </footer>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#6D28D9] tracking-wide">
                  {selectedTicket.ticketCode}
                </span>
                <h3 className="text-lg font-bold text-[#1E1B4B] mt-0.5">
                  {selectedTicket.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                aria-label="ปิด"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="rounded-xl bg-[#F6F4FD] border border-purple-100/80 p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">สถานะ</span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${
                    (CALENDAR_STATUS_META[selectedTicket.status] ?? CALENDAR_STATUS_META.pending)
                      .badgeClass
                  }`}
                >
                  {(CALENDAR_STATUS_META[selectedTicket.status] ?? CALENDAR_STATUS_META.pending)
                    .label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">หมวดหมู่</span>
                <span className="font-medium text-[#1E1B4B]">
                  {(CATEGORY_META[selectedTicket.category ?? 'computer'] ?? CATEGORY_META.computer)
                    .label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">สถานที่</span>
                <span className="font-medium text-[#1E1B4B]">
                  {selectedTicket.location}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">วันที่แจ้ง</span>
                <span className="font-medium text-[#1E1B4B]">
                  {formatThaiFullDate(new Date(selectedTicket.createdAt))}{' '}
                  {formatThaiTime(selectedTicket.createdAt)}
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-5 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
