import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar as CalendarIcon,
  CalendarClock,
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
  User,
  Lightbulb,
  ArrowRight,
  RefreshCw,
  Inbox,
  AlertTriangle,
} from 'lucide-react';
import {
  TICKET_URGENCY_MAP,
  type TicketCategory,
  type TicketStatus,
} from '../../services/ticketService';
import {
  getTechnicianCalendarTickets,
  type TechnicianWorkDetail,
} from '../../services/technicianService';

type StatusFilter = 'all' | 'pending' | 'in_progress' | 'resolved';
type DateTypeFilter = 'all' | 'reported' | 'due';
type ViewMode = 'calendar' | 'list';

interface CalendarEvent {
  ticket: TechnicianWorkDetail;
  type: 'reported' | 'due';
  dateKey: string;
}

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
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'รอดำเนินการ',
    badgeClass: 'bg-blue-50 text-blue-600 border-blue-200/70',
  },
  assigned: {
    label: 'มอบหมายแล้ว',
    badgeClass: 'bg-purple-50 text-purple-600 border-purple-200/70',
  },
  in_progress: {
    label: 'กำลังดำเนินการ',
    badgeClass: 'bg-amber-50 text-amber-600 border-amber-200/70',
  },
  resolved: {
    label: 'เสร็จสิ้น',
    badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
  },
  closed: {
    label: 'ปิดงาน',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200/70',
  },
  rejected: {
    label: 'ยกเลิก',
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-200/70',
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

function getDateKeyFromIso(value?: string): string {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return toDateKey(parsed);
}

function formatThaiFullDate(date: Date): string {
  return `${date.getDate()} ${THAI_MONTHS[date.getMonth()]} ${date.getFullYear() + 543}`;
}

function formatThaiShortDate(value?: string): string {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  const time = `${String(parsed.getHours()).padStart(2, '0')}:${String(
    parsed.getMinutes()
  ).padStart(2, '0')} น.`;
  return `${parsed.getDate()} ${THAI_MONTHS[parsed.getMonth()]} ${
    parsed.getFullYear() + 543
  } • ${time}`;
}

function isTicketOverdue(ticket: TechnicianWorkDetail): boolean {
  if (!ticket.dueDate) return false;
  if (
    ticket.status === 'resolved' ||
    ticket.status === 'closed' ||
    ticket.status === 'rejected'
  ) {
    return false;
  }
  const due = new Date(ticket.dueDate);
  if (Number.isNaN(due.getTime())) return false;
  return due.getTime() < Date.now();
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
  const startWeekday = firstDayOfMonth.getDay();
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

const STATUS_TABS: Array<{
  key: StatusFilter;
  label: string;
  dotColor?: string;
}> = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'pending', label: 'รอดำเนินการ', dotColor: 'bg-blue-500' },
  { key: 'in_progress', label: 'กำลังดำเนินการ', dotColor: 'bg-amber-400' },
  { key: 'resolved', label: 'เสร็จสิ้น', dotColor: 'bg-emerald-500' },
];

const DATE_TYPE_TABS: Array<{
  key: DateTypeFilter;
  label: string;
  dotColor?: string;
}> = [
  { key: 'all', label: 'ทุกวันที่' },
  { key: 'reported', label: 'วันที่แจ้ง', dotColor: 'bg-blue-500' },
  { key: 'due', label: 'กำหนดส่ง', dotColor: 'bg-rose-500' },
];

export default function TechnicianCalendarPage() {
  const today = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(() => today);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateTypeFilter, setDateTypeFilter] = useState<DateTypeFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');

  const [tickets, setTickets] = useState<TechnicianWorkDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const monthParam = toMonthParam(viewMonth);

  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getTechnicianCalendarTickets({ month: monthParam });
      setTickets(Array.isArray(data) ? data : []);
    } catch {
      setTickets([]);
      setErrorMessage(
        'ไม่สามารถโหลดข้อมูลงานช่าง IT จาก API ได้ (รอเชื่อมต่อ GET /technician/tickets)'
      );
    } finally {
      setIsLoading(false);
    }
  }, [monthParam]);

  useEffect(() => {
    void fetchTickets();
  }, [fetchTickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) =>
      matchesStatusFilter(ticket.status, statusFilter)
    );
  }, [tickets, statusFilter]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    filteredTickets.forEach((ticket) => {
      if (dateTypeFilter === 'all' || dateTypeFilter === 'reported') {
        const reportedKey = getDateKeyFromIso(ticket.createdAt);
        if (reportedKey) {
          const list = map.get(reportedKey) ?? [];
          list.push({ ticket, type: 'reported', dateKey: reportedKey });
          map.set(reportedKey, list);
        }
      }
      if (dateTypeFilter === 'all' || dateTypeFilter === 'due') {
        const dueKey = getDateKeyFromIso(ticket.dueDate);
        if (dueKey) {
          const list = map.get(dueKey) ?? [];
          list.push({ ticket, type: 'due', dateKey: dueKey });
          map.set(dueKey, list);
        }
      }
    });
    return map;
  }, [filteredTickets, dateTypeFilter]);

  const selectedDateKey = toDateKey(selectedDate);
  const selectedDayEvents = eventsByDate.get(selectedDateKey) ?? [];

  // Group same ticket when both reported and due fall on the same date
  const selectedDayGroupedTickets = useMemo(() => {
    const grouped = new Map<
      string,
      { ticket: TechnicianWorkDetail; isReported: boolean; isDue: boolean }
    >();
    selectedDayEvents.forEach((event) => {
      const existing = grouped.get(event.ticket.id);
      if (existing) {
        if (event.type === 'reported') existing.isReported = true;
        if (event.type === 'due') existing.isDue = true;
      } else {
        grouped.set(event.ticket.id, {
          ticket: event.ticket,
          isReported: event.type === 'reported',
          isDue: event.type === 'due',
        });
      }
    });
    return Array.from(grouped.values());
  }, [selectedDayEvents]);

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

  const renderTicketCard = (
    ticket: TechnicianWorkDetail,
    flags?: { isReported?: boolean; isDue?: boolean }
  ) => {
    const categoryMeta =
      CATEGORY_META[ticket.category ?? 'computer'] ?? CATEGORY_META.computer;
    const Icon = categoryMeta.icon;
    const statusMeta =
      CALENDAR_STATUS_META[ticket.status] ?? CALENDAR_STATUS_META.pending;
    const urgencyMeta =
      TICKET_URGENCY_MAP[ticket.urgency ?? 'normal'] ?? TICKET_URGENCY_MAP.normal;
    const overdue = isTicketOverdue(ticket);

    return (
      <div
        key={ticket.id}
        className={`rounded-2xl border bg-white p-4 space-y-3 transition-all hover:shadow-md hover:shadow-purple-900/5 ${
          overdue ? 'border-rose-200' : 'border-purple-100/90 hover:border-purple-300'
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center shrink-0">
            <Icon size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#6D28D9] tracking-wide">
                {ticket.ticketCode}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold border shrink-0 ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <h3 className="font-bold text-[#1E1B4B] text-sm sm:text-[15px] mt-1">
              {ticket.title}
            </h3>

            {/* Event type badges */}
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {flags?.isReported && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  วันที่แจ้ง
                </span>
              )}
              {flags?.isDue && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-600 border border-rose-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  กำหนดส่ง
                </span>
              )}
              {overdue && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700 border border-rose-200">
                  <AlertTriangle size={11} />
                  เกินกำหนด
                </span>
              )}
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${urgencyMeta.className}`}
              >
                {urgencyMeta.label}
              </span>
            </div>

            {/* Meta */}
            <div className="mt-2.5 space-y-1 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <User size={12} className="text-slate-400" />
                  {ticket.reporter?.name || 'ไม่ระบุผู้แจ้ง'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} className="text-slate-400" />
                  {ticket.location}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <Clock size={12} className="text-blue-500 shrink-0" />
                <span>แจ้งเมื่อ: {formatThaiShortDate(ticket.createdAt)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <CalendarClock
                  size={12}
                  className={overdue ? 'text-rose-500 shrink-0' : 'text-amber-500 shrink-0'}
                />
                <span className={overdue ? 'text-rose-600 font-semibold' : ''}>
                  กำหนดส่ง: {ticket.dueDate ? formatThaiShortDate(ticket.dueDate) : 'ยังไม่ระบุ'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-purple-50 flex justify-end">
          <Link
            to={`/technician/work/${ticket.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F3EFFF] hover:bg-[#6D28D9] text-[#6D28D9] hover:text-white text-xs font-semibold transition-colors"
          >
            ดูรายละเอียดงาน
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#1E1B4B]">
            ปฏิทินงานซ่อม
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ตรวจสอบวันที่ผู้แจ้งส่งปัญหาและวันครบกำหนดส่งงานผ่านปฏิทิน
          </p>
        </div>
        <button
          type="button"
          onClick={() => void fetchTickets()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-purple-100 hover:bg-purple-50 text-[#6D28D9] text-xs font-semibold transition-colors self-start sm:self-center cursor-pointer disabled:opacity-60"
        >
          <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
          รีเฟรชข้อมูล
        </button>
      </div>

      {/* Filters & View Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="inline-flex flex-wrap items-center gap-1 bg-white border border-purple-100/90 rounded-2xl p-1 shadow-xs">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F3EFFF] text-[#6D28D9]'
                      : 'text-slate-600 hover:bg-purple-50/60'
                  }`}
                >
                  {tab.key === 'all' ? (
                    <Briefcase
                      size={14}
                      className={active ? 'text-[#6D28D9]' : 'text-slate-400'}
                    />
                  ) : (
                    <span className={`w-2 h-2 rounded-full ${tab.dotColor}`} />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Date Type Filter */}
          <div className="inline-flex flex-wrap items-center gap-1 bg-white border border-purple-100/90 rounded-2xl p-1 shadow-xs">
            {DATE_TYPE_TABS.map((tab) => {
              const active = dateTypeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setDateTypeFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E1B4B] text-white'
                      : 'text-slate-600 hover:bg-purple-50/60'
                  }`}
                >
                  {tab.dotColor && (
                    <span className={`w-2 h-2 rounded-full ${tab.dotColor}`} />
                  )}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* View Toggle */}
        <div className="inline-flex items-center gap-2 self-start lg:self-auto">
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
          {/* Left: Monthly Calendar */}
          <section className="lg:col-span-7 cc-card rounded-3xl p-4 sm:p-6">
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

            <div className="grid grid-cols-7 border-l border-purple-100/70 rounded-b-xl overflow-hidden">
              {calendarCells.map((cell) => {
                const dayEvents = eventsByDate.get(cell.dateKey) ?? [];
                const reportedCount = dayEvents.filter((e) => e.type === 'reported').length;
                const dueCount = dayEvents.filter((e) => e.type === 'due').length;
                const isSelected = cell.dateKey === selectedDateKey;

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

                    {(reportedCount > 0 || dueCount > 0) && (
                      <div className="flex items-center justify-center gap-1 mt-1">
                        {reportedCount > 0 && (
                          <span
                            title={`วันที่แจ้ง ${reportedCount} รายการ`}
                            className="w-1.5 h-1.5 rounded-full bg-blue-500"
                          />
                        )}
                        {dueCount > 0 && (
                          <span
                            title={`กำหนดส่ง ${dueCount} รายการ`}
                            className="w-1.5 h-1.5 rounded-full bg-rose-500"
                          />
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 px-3 py-2.5 rounded-xl bg-[#F8F6FE] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                วันที่ผู้แจ้งส่งปัญหา
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                วันครบกำหนดส่งงาน
              </span>
            </div>
          </section>

          {/* Right: Selected Day Details */}
          <section className="lg:col-span-5 cc-card rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#1E1B4B]">
                งานในวันที่ {formatThaiFullDate(selectedDate)}
              </h2>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F3EFFF] text-[#6D28D9] text-xs font-semibold shrink-0 tabular-nums">
                {selectedDayGroupedTickets.length} รายการ
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2].map((idx) => (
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
            ) : selectedDayGroupedTickets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-purple-200 bg-[#FAF8FF] p-8 text-center">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                  <Inbox size={24} />
                </div>
                <p className="font-bold text-sm text-[#1E1B4B]">
                  ไม่มีงานที่แจ้งหรือครบกำหนดในวันนี้
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  คลิกวันที่ที่มีจุดสีฟ้า (วันที่แจ้ง) หรือสีแดง (กำหนดส่ง) บนปฏิทิน
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayGroupedTickets.map(({ ticket, isReported, isDue }) =>
                  renderTicketCard(ticket, { isReported, isDue })
                )}
              </div>
            )}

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
                  ดูทั้งวันที่แจ้งและกำหนดส่งของแต่ละงาน
                  <br />
                  หรือกดเพื่อสลับไปมุมมองรายการทั้งหมด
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
              งานทั้งหมดในเดือน {THAI_MONTHS[viewMonth.getMonth()]}{' '}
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
                ไม่พบรายการงานซ่อมในเดือนนี้
              </p>
              <p className="text-xs text-slate-500 mt-1">
                เมื่อเชื่อมต่อ API แล้ว รายการงานและกำหนดส่งจะแสดงที่นี่
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTickets.map((ticket) => renderTicketCard(ticket))}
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
        <span>จัดการงานซ่อมและติดตามกำหนดส่งอย่างเป็นระบบ</span>
      </footer>
    </div>
  );
}
