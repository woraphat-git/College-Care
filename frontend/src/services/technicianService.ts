import { apiClient, type TicketCategory, type TicketStatus, type TicketUrgency } from './ticketService';

export interface TicketTimelineItem {
  id: string;
  status: TicketStatus;
  label: string;
  note?: string;
  actorName?: string;
  createdAt: string;
}

export interface TicketReporter {
  id?: string;
  name: string;
  roleLabel?: string;
  phone?: string;
  email?: string;
}

export interface TechnicianWorkDetail {
  id: string;
  ticketCode: string;
  title: string;
  description: string;
  category?: TicketCategory;
  categoryName?: string;
  deviceName?: string;
  additionalDetail?: string;
  status: TicketStatus;
  urgency?: TicketUrgency;
  location: string;
  createdAt: string;
  /** วันครบกำหนดส่งงาน (ISO string จาก API) */
  dueDate?: string;
  reporter: TicketReporter;
  beforeImages: string[];
  afterImages: string[];
  resolutionNote?: string;
  assignedTechId?: string | null;
  assignedTechName?: string | null;
  timeline: TicketTimelineItem[];
}

export interface UpdateTicketStatusInput {
  status: TicketStatus;
  note?: string;
}

export interface TechnicianDashboardStats {
  total: number;
  newCount: number;
  inProgress: number;
  resolved: number;
}

export interface TechnicianDashboardResponse {
  stats: TechnicianDashboardStats;
  assignedTickets: TechnicianWorkDetail[];
}

export interface TechnicianTicketsParams {
  /** รูปแบบ YYYY-MM เช่น "2026-11" */
  month?: string;
  /** กรองตามสถานะ */
  status?: TicketStatus;
}

/**
 * GET /technician/tickets
 * ดึงรายการงานซ่อมของช่าง IT สำหรับแสดงในปฏิทิน (พร้อมวันที่แจ้งและกำหนดส่ง)
 */
export const getTechnicianCalendarTickets = (params?: TechnicianTicketsParams) =>
  apiClient.get<TechnicianWorkDetail[]>('/technician/tickets', { params });

/**
 * GET /technician/dashboard
 * ดึงข้อมูลภาพรวมงานและรายการที่ได้รับมอบหมายสำหรับช่าง IT
 */
export const getTechnicianDashboard = () =>
  apiClient.get<TechnicianDashboardResponse>('/technician/dashboard');

/**
 * GET /technician/tickets/:id
 * ดึงรายละเอียดงานซ่อมทั้งหมดสำหรับช่าง IT
 */
export const getTechnicianTicketDetail = (ticketId: string) =>
  apiClient.get<TechnicianWorkDetail>(`/technician/tickets/${ticketId}`);

/**
 * POST /technician/tickets/:id/accept
 * ช่างกดรับงาน
 */
export const acceptTechnicianTicket = (ticketId: string) =>
  apiClient.post<TechnicianWorkDetail>(`/technician/tickets/${ticketId}/accept`);

/**
 * PATCH /technician/tickets/:id/status
 * อัปเดตสถานะงานซ่อม
 */
export const updateTechnicianTicketStatus = (
  ticketId: string,
  payload: UpdateTicketStatusInput
) =>
  apiClient.patch<TechnicianWorkDetail>(
    `/technician/tickets/${ticketId}/status`,
    payload
  );

/**
 * POST /technician/tickets/:id/resolution
 * บันทึกวิธีแก้ไขและแนบรูปหลังซ่อม (FormData)
 */
export const saveTicketResolution = (
  ticketId: string,
  resolutionNote: string,
  images: File[]
) => {
  const formData = new FormData();
  formData.append('resolutionNote', resolutionNote);
  images.forEach((file) => {
    formData.append('afterImages', file);
  });
  return apiClient.post<TechnicianWorkDetail>(
    `/technician/tickets/${ticketId}/resolution`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
};
