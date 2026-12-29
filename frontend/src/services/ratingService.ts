import { apiClient } from './ticketService';

export interface RateableTicketItem {
  id: string;
  ticketCode: string;
  title: string;
  resolvedAt: string;
  statusLabel?: string;
  hasRated?: boolean;
  existingScore?: number;
  existingComment?: string;
}

export interface SubmitRatingInput {
  ticketId: string;
  score: number;
  comment: string;
}

export const getRateableTickets = () =>
  apiClient.get<RateableTicketItem[]>('/ratings/tickets');

export const submitTicketRating = (payload: SubmitRatingInput) =>
  apiClient.post('/ratings', payload);
