import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Wrench,
  UserCheck,
  MessageSquare,
  Megaphone,
  RefreshCw,
  CheckCheck,
} from 'lucide-react';
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type NotificationItem,
  type NotificationType,
} from '../../services/notificationService';

function getNotificationStyle(type: NotificationType) {
  switch (type) {
    case 'in_progress':
      return {
        icon: Wrench,
        bg: 'bg-purple-100',
        text: 'text-[#6D28D9]',
      };
    case 'resolved':
      return {
        icon: CheckCircle2,
        bg: 'bg-emerald-100',
        text: 'text-emerald-600',
      };
    case 'assigned':
      return {
        icon: UserCheck,
        bg: 'bg-blue-100',
        text: 'text-blue-600',
      };
    case 'comment':
      return {
        icon: MessageSquare,
        bg: 'bg-indigo-100',
        text: 'text-indigo-600',
      };
    case 'system':
    default:
      return {
        icon: Megaphone,
        bg: 'bg-slate-200',
        text: 'text-slate-600',
      };
  }
}

function formatThaiDateTime(value: string) {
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

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'read'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getNotifications();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
      setErrorMessage(
        'ไม่สามารถโหลดการแจ้งเตือนจากเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.isRead).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === 'unread') return items.filter((i) => !i.isRead);
    if (activeTab === 'read') return items.filter((i) => i.isRead);
    return items;
  }, [items, activeTab]);

  const handleMarkAsRead = async (item: NotificationItem) => {
    if (item.isRead) return;
    try {
      await markNotificationAsRead(item.id);
      setItems((prev) =>
        prev.map((entry) =>
          entry.id === item.id ? { ...entry, isRead: true } : entry
        )
      );
    } catch {
      setErrorMessage('ไม่สามารถอัปเดตสถานะการอ่านได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;
    setIsMarkingAll(true);
    setErrorMessage('');
    try {
      await markAllNotificationsAsRead();
      setItems((prev) => prev.map((entry) => ({ ...entry, isRead: true })));
    } catch {
      setErrorMessage('ไม่สามารถทำเครื่องหมายว่าอ่านทั้งหมดได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
            การแจ้งเตือน
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ติดตามความคืบหน้า การรับงาน และการแก้ไขเสร็จสิ้นจากเจ้าหน้าที่ IT
          </p>
        </div>
      </div>

      {/* Error Notice */}
      {errorMessage && (
        <div
          role="alert"
          className="cc-card rounded-2xl px-4 py-3.5 border border-amber-200 bg-amber-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-amber-800">{errorMessage}</p>
          <button
            type="button"
            onClick={() => void fetchNotifications()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* Main Card */}
      <div className="cc-card rounded-3xl overflow-hidden">
        {/* Tabs + Mark all as read */}
        <div className="px-4 sm:px-6 py-4 border-b border-purple-50 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 bg-[#F6F4FD] rounded-xl p-1">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-[#6D28D9] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#6D28D9]'
              }`}
            >
              ทั้งหมด
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('unread')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'unread'
                  ? 'bg-[#6D28D9] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#6D28D9]'
              }`}
            >
              ยังไม่อ่าน
              {unreadCount > 0 && (
                <span
                  className={`min-w-5 h-5 px-1 rounded-full text-[11px] font-bold inline-flex items-center justify-center ${
                    activeTab === 'unread'
                      ? 'bg-white text-[#6D28D9]'
                      : 'bg-red-500 text-white'
                  }`}
                >
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('read')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'read'
                  ? 'bg-[#6D28D9] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#6D28D9]'
              }`}
            >
              อ่านแล้ว
            </button>
          </div>

          <button
            type="button"
            onClick={() => void handleMarkAllAsRead()}
            disabled={unreadCount === 0 || isMarkingAll}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#6D28D9] hover:text-[#5B21B6] disabled:text-slate-300 transition-colors cursor-pointer disabled:cursor-default"
          >
            <CheckCheck size={16} />
            อ่านทั้งหมด
          </button>
        </div>

        {/* Notification List */}
        <div className="divide-y divide-purple-50">
          {isLoading ? (
            [1, 2, 3, 4].map((idx) => (
              <div key={idx} className="px-5 py-4 flex items-start gap-4 animate-pulse">
                <div className="w-11 h-11 rounded-full bg-purple-100/70 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-56 rounded bg-slate-100" />
                  <div className="h-3.5 w-72 rounded bg-purple-50" />
                  <div className="h-3 w-32 rounded bg-slate-100" />
                </div>
              </div>
            ))
          ) : filteredItems.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-3">
                <Bell size={26} />
              </div>
              <h2 className="font-bold text-[#1E1B4B] text-base">
                {activeTab === 'unread'
                  ? 'ไม่มีการแจ้งเตือนที่ยังไม่อ่าน'
                  : activeTab === 'read'
                    ? 'ไม่มีการแจ้งเตือนที่อ่านแล้ว'
                    : 'ยังไม่มีการแจ้งเตือน'}
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                เมื่อเชื่อมต่อ API และมีการอัปเดตสถานะงานซ่อม การแจ้งเตือนจะแสดงที่นี่
              </p>
            </div>
          ) : (
            filteredItems.map((item) => {
              const style = getNotificationStyle(item.type);
              const Icon = style.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleMarkAsRead(item)}
                  className={`w-full text-left px-5 sm:px-6 py-4 flex items-start gap-4 transition-colors cursor-pointer ${
                    item.isRead
                      ? 'bg-white hover:bg-slate-50/70'
                      : 'bg-[#FAF8FF] hover:bg-[#F3EFFF]/60'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-full ${style.bg} ${style.text} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className={`text-sm sm:text-base leading-snug ${
                          item.isRead
                            ? 'font-medium text-slate-700'
                            : 'font-bold text-[#1E1B4B]'
                        }`}
                      >
                        {item.title}
                      </p>
                      {!item.isRead && (
                        <span
                          aria-label="ยังไม่อ่าน"
                          className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 mt-1.5"
                        />
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      {item.ticketCode && (
                        <span className="font-semibold text-[#6D28D9] mr-1.5">
                          Ticket #{item.ticketCode}
                        </span>
                      )}
                      {item.message}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-400 mt-1.5">
                      {formatThaiDateTime(item.createdAt)}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
