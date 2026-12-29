import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Star,
  RefreshCw,
  Inbox,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import {
  getRateableTickets,
  submitTicketRating,
  type RateableTicketItem,
} from '../../services/ratingService';

function formatThaiDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('th-TH', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const SCORE_LABELS: Record<number, string> = {
  1: 'ต้องปรับปรุง',
  2: 'พอใช้',
  3: 'ปานกลาง',
  4: 'ดีมาก',
  5: 'ยอดเยี่ยม',
};

export default function RatingPage() {
  const [tickets, setTickets] = useState<RateableTicketItem[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');
  const [score, setScore] = useState<number>(0);
  const [hoveredScore, setHoveredScore] = useState<number>(0);
  const [comment, setComment] = useState<string>('');

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const { data } = await getRateableTickets();
      const list = Array.isArray(data) ? data : [];
      setTickets(list);
      const firstUnrated = list.find((t) => !t.hasRated) ?? list[0];
      if (firstUnrated) {
        setSelectedTicketId(firstUnrated.id);
        setScore(firstUnrated.existingScore ?? 0);
        setComment(firstUnrated.existingComment ?? '');
      }
    } catch {
      setTickets([]);
      setErrorMessage(
        'ไม่สามารถโหลดรายการ Ticket ที่แก้ไขเสร็จแล้วได้ กรุณาลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchTickets();
  }, [fetchTickets]);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;

  const handleSelectTicket = (ticket: RateableTicketItem) => {
    setSelectedTicketId(ticket.id);
    setScore(ticket.existingScore ?? 0);
    setComment(ticket.existingComment ?? '');
    setSubmittedSuccess(false);
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    if (score < 1 || score > 5) {
      setErrorMessage('กรุณาเลือกคะแนนความพึงพอใจ 1–5 ดาว');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await submitTicketRating({
        ticketId: selectedTicket.id,
        score,
        comment: comment.trim(),
      });
      setSubmittedSuccess(true);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === selectedTicket.id
            ? { ...t, hasRated: true, existingScore: score, existingComment: comment.trim() }
            : t
        )
      );
    } catch {
      setErrorMessage('ไม่สามารถส่งแบบประเมินได้ กรุณาตรวจสอบการเชื่อมต่อ API');
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayScore = hoveredScore || score;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1B4B]">
          ประเมินความพึงพอใจ
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          ร่วมให้คะแนนและข้อเสนอแนะสำหรับงานที่ได้รับการแก้ไขเสร็จเรียบร้อยแล้ว
        </p>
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
            onClick={() => void fetchTickets()}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-amber-200 text-amber-700 hover:bg-amber-100/60 text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw size={14} />
            ลองใหม่
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="cc-card rounded-3xl p-8 space-y-5 animate-pulse">
          <div className="h-32 rounded-2xl bg-purple-100/70" />
          <div className="h-16 rounded-2xl bg-slate-100" />
          <div className="h-10 w-56 rounded-xl bg-purple-100/70" />
          <div className="h-24 rounded-2xl bg-slate-100" />
          <div className="h-12 rounded-xl bg-purple-100/70" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="cc-card rounded-3xl p-10 sm:p-14 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F3EFFF] text-[#6D28D9] flex items-center justify-center mb-4">
            <Inbox size={28} />
          </div>
          <h2 className="font-bold text-[#1E1B4B] text-lg">
            ยังไม่มี Ticket ที่รอการประเมิน
          </h2>
          <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
            เมื่อเชื่อมต่อ API และมีงานที่แก้ไขเสร็จสิ้นแล้ว รายการสำหรับให้คะแนน 1–5 ดาวจะแสดงที่นี่
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Selector strip if multiple resolved tickets */}
          {tickets.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {tickets.map((ticket) => {
                const isSelected = ticket.id === selectedTicketId;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => handleSelectTicket(ticket)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                        : 'bg-white text-slate-600 border-purple-100 hover:bg-purple-50'
                    }`}
                  >
                    {ticket.hasRated && <CheckCircle2 size={13} />}
                    {ticket.ticketCode}
                  </button>
                );
              })}
            </div>
          )}

          {/* Main Rating Card matching Showcase Mockup */}
          {selectedTicket && (
            <div className="cc-card rounded-3xl p-6 sm:p-8 space-y-6">
              {/* Top Thank You Banner */}
              <div className="rounded-2xl bg-gradient-to-br from-[#F3EFFF] to-[#EBE3FF] px-6 py-7 text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#6D28D9] text-white flex items-center justify-center shadow-lg shadow-purple-700/25 mb-3">
                  <Check size={28} strokeWidth={2.8} />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1E1B4B]">
                  ขอบคุณที่ใช้บริการ
                </h2>
                <p className="text-sm text-slate-600 mt-1 max-w-sm mx-auto">
                  กรุณาประเมินความพึงพอใจในการให้บริการ
                  เพื่อเราจะได้พัฒนาการให้บริการให้ดียิ่งขึ้น
                </p>
              </div>

              {/* Ticket Summary Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-purple-50">
                <div>
                  <p className="text-xs font-bold text-[#6D28D9]">
                    Ticket #{selectedTicket.ticketCode}
                  </p>
                  <p className="font-bold text-[#1E1B4B] text-base mt-0.5">
                    {selectedTicket.title}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-center">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200/70">
                    {selectedTicket.statusLabel || 'แก้ไขเรียบร้อย'}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatThaiDate(selectedTicket.resolvedAt)}
                  </span>
                </div>
              </div>

              {submittedSuccess ? (
                <div className="py-6 text-center space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 size={26} />
                  </div>
                  <h3 className="text-lg font-bold text-[#1E1B4B]">
                    ส่งแบบประเมินเรียบร้อยแล้ว
                  </h3>
                  <p className="text-sm text-slate-500">
                    ขอบคุณสำหรับคะแนน {score}/5 ดาว และความคิดเห็นของคุณ
                  </p>
                </div>
              ) : (
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
                  {/* Star Rating */}
                  <div>
                    <label className="block text-sm font-bold text-[#1E1B4B] mb-2.5">
                      ให้คะแนนความพึงพอใจ
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <div
                        className="flex items-center gap-1.5"
                        onMouseLeave={() => setHoveredScore(0)}
                      >
                        {[1, 2, 3, 4, 5].map((value) => {
                          const filled = value <= displayScore;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setScore(value)}
                              onMouseEnter={() => setHoveredScore(value)}
                              aria-label={`ให้คะแนน ${value} ดาว`}
                              className="p-1 transition-transform hover:scale-110 cursor-pointer focus:outline-none"
                            >
                              <Star
                                size={32}
                                className={
                                  filled
                                    ? 'text-[#6D28D9] fill-[#6D28D9]'
                                    : 'text-purple-200 fill-transparent'
                                }
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-base font-bold text-[#4C1D95] tabular-nums">
                        {displayScore}/5
                      </span>
                      {displayScore > 0 && (
                        <span className="text-xs font-semibold text-[#6D28D9] bg-[#EDE9FE] px-2.5 py-1 rounded-full">
                          {SCORE_LABELS[displayScore]}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label
                      htmlFor="ratingComment"
                      className="block text-sm font-bold text-[#1E1B4B] mb-1.5"
                    >
                      ความคิดเห็นเพิ่มเติม (ไม่บังคับ)
                    </label>
                    <textarea
                      id="ratingComment"
                      rows={4}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="เขียนข้อเสนอแนะหรือคำชื่นชมเจ้าหน้าที่ IT..."
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#6D28D9] focus:ring-3 focus:ring-purple-100 resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-purple-700/20 transition-all cursor-pointer"
                  >
                    {isSubmitting && <Loader2 size={17} className="animate-spin" />}
                    ส่งแบบประเมิน
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
