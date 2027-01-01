import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type TicketStatus =
  | 'pending'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'rejected';

export type TicketUrgency = 'high' | 'medium' | 'normal';

export type TicketCategory =
  | 'computer'
  | 'network'
  | 'printer'
  | 'av'
  | 'software'
  | 'other';

export interface TicketItem {
  id: string;
  ticketCode: string;
  title: string;
  location: string;
  category?: TicketCategory;
  status: TicketStatus;
  urgency?: TicketUrgency;
  createdAt: string;
}

export interface UserTicketSummary {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export interface UserDashboardResponse {
  summary: UserTicketSummary;
  recentTickets: TicketItem[];
}

export interface AdminOverviewStats {
  total: number;
  newCount: number;
  inProgress: number;
  resolved: number;
}

export interface MonthlyTicketStat {
  month: string;
  count: number;
}

export interface AdminDashboardResponse {
  stats: AdminOverviewStats;
  priorityTasks: TicketItem[];
  monthlyStats: MonthlyTicketStat[];
}

/**
 * GET /tickets/my/dashboard
 * ดึงข้อมูลสรุปจำนวน Ticket และรายการล่าสุดของผู้ใช้งานที่ล็อกอินอยู่
 */
export const getUserDashboard = () =>
  apiClient.get<UserDashboardResponse>('/tickets/my/dashboard');

export interface MyTicketsParams {
  /** รูปแบบ YYYY-MM เช่น "2026-11" */
  month?: string;
  /** กรองตามสถานะ เช่น "pending" | "in_progress" | "resolved" | "rejected" */
  status?: TicketStatus;
}

/**
 * GET /tickets/my
 * ดึงรายการ Ticket ทั้งหมดของผู้ใช้งานที่ล็อกอินอยู่ (รองรับกรองตามเดือนและสถานะ)
 */
export const getMyTickets = (params?: MyTicketsParams) =>
  apiClient.get<TicketItem[]>('/tickets/my', { params });

/**
 * GET /admin/dashboard
 * ดึงข้อมูลภาพรวมงาน IT รายการที่ต้องดำเนินการ และสถิติรายเดือนสำหรับ Admin/ช่าง
 */
export const getAdminDashboard = () =>
  apiClient.get<AdminDashboardResponse>('/admin/dashboard');

/**
 * Helper แปลงสถานะจาก API เป็นข้อความและสไตล์ Badge ภาษาไทย
 */
export const TICKET_STATUS_MAP: Record<
  TicketStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'รอตรวจสอบ',
    className: 'bg-amber-50 text-amber-600 border-amber-200/60',
  },
  assigned: {
    label: 'มอบหมายแล้ว',
    className: 'bg-purple-50 text-purple-600 border-purple-200/60',
  },
  in_progress: {
    label: 'กำลังดำเนินการ',
    className: 'bg-blue-50 text-blue-600 border-blue-200/60',
  },
  resolved: {
    label: 'แก้ไขแล้ว',
    className: 'bg-emerald-50 text-emerald-600 border-emerald-200/60',
  },
  closed: {
    label: 'ปิดงาน',
    className: 'bg-slate-100 text-slate-600 border-slate-200/70',
  },
  rejected: {
    label: 'ปฏิเสธคำขอ',
    className: 'bg-red-50 text-red-600 border-red-200/60',
  },
};

export const TICKET_URGENCY_MAP: Record<
  TicketUrgency,
  { label: string; className: string; dotColor: string }
> = {
  high: {
    label: 'ความสำคัญสูง',
    className: 'bg-red-50 text-red-600 border-red-200/70',
    dotColor: 'bg-red-500',
  },
  medium: {
    label: 'ปานกลาง',
    className: 'bg-amber-50 text-amber-600 border-amber-200/70',
    dotColor: 'bg-amber-500',
  },
  normal: {
    label: 'ปกติ',
    className: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    dotColor: 'bg-emerald-500',
  },
};
