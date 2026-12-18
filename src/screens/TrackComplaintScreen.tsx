import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Hospital,
  MapPin,
  MessageSquare,
  Search,
  Send,
  Star,
  User,
} from 'lucide-react';
import { ComplaintEntity, DiscussionEntity } from '../types/sipandu';
import {
  StatusBadge,
  UrgencyBadge,
  getCategoryIcon,
} from '../components/CommonComponents';

interface TrackComplaintScreenProps {
  complaint: ComplaintEntity | null;
  discussions: DiscussionEntity[];
  trackingInput: string;
  onInputChange: (val: string) => void;
  onSearchTicket: (ticket: string) => void;
  chatInput: string;
  onChatInputChange: (val: string) => void;
  onSendMessage: (isStaff: boolean) => void;
  isSendingReply: boolean;
  availableTickets: string[];
  onSubmitRating: (rating: number, review: string) => void;
  onShowToast: (msg: string) => void;
}

export const TrackComplaintScreen: React.FC<TrackComplaintScreenProps> = ({
  complaint,
  discussions,
  trackingInput,
  onInputChange,
  onSearchTicket,
  chatInput,
  onChatInputChange,
  onSendMessage,
  isSendingReply,
  availableTickets,
  onSubmitRating,
  onShowToast,
}) => {
  const [ratingStars, setRatingStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [isSubmittedReview, setIsSubmittedReview] = useState(false);

  const isResolved =
    complaint?.status.toLowerCase().includes('selesai') ?? false;

  const copyTicket = (ticket: string) => {
    navigator.clipboard?.writeText(ticket).catch(() => {});
    onShowToast('Nomor tiket disalin!');
  };

  // Parse officialResponse blocks
  const responseItems = (complaint?.officialResponse || '')
    .replace(/\\n\\n/g, '\n\n')
    .split('\n\n')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  return (
    <div
      data-testid="track_complaint_screen"
      className="mx-auto flex w-full max-w-[840px] flex-col gap-3.5 p-4 pb-8"
    >
      {/* Search Ticket Card */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <h2 className="text-[16px] font-bold">Lacak &amp; Pantau Tiket Pengaduan</h2>
        <p className="text-[12px]" style={{ color: 'var(--md-on-surface-variant)' }}>
          Masukkan nomor tiket pengaduan untuk melihat progres dan berdiskusi dengan petugas RSUD.
        </p>

        <div className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={trackingInput}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSearchTicket(trackingInput.trim());
            }}
            placeholder="Contoh: RSUD-202612-1234"
            data-testid="tracking_ticket_input"
            className="h-[52px] flex-1 rounded-[12px] border px-3.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderColor: 'var(--md-outline-variant)',
              color: 'var(--md-on-surface)',
            }}
          />
          <button
            type="button"
            onClick={() => onSearchTicket(trackingInput.trim())}
            data-testid="btn_search_ticket"
            aria-label="Cari"
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[12px] text-white"
            style={{ backgroundColor: 'var(--md-primary)' }}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
        </div>

        {availableTickets.length > 0 && (
          <div className="mt-2.5">
            <div
              className="text-[11px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Tiket Tersedia dari Google Sheet:
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {availableTickets.map((ticket) => {
                const isActive = trackingInput === ticket;
                return (
                  <button
                    key={ticket}
                    type="button"
                    onClick={() => {
                      onInputChange(ticket);
                      onSearchTicket(ticket);
                    }}
                    className="rounded-[8px] px-2 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--md-primary-container)'
                        : 'var(--md-surface-variant)',
                      color: isActive
                        ? 'var(--md-primary)'
                        : 'var(--md-on-surface-variant)',
                    }}
                  >
                    {ticket}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Empty or Found */}
      {!complaint ? (
        <div
          className="flex flex-col items-center rounded-[16px] p-6 text-center"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--md-surface-variant) 50%, transparent)',
          }}
        >
          <Search
            className="h-12 w-12"
            style={{ color: 'var(--md-on-surface-variant)' }}
          />
          <div className="mt-2 text-[16px] font-bold">
            {!trackingInput.trim() ? 'Belum Ada Tiket Dipilih' : 'Tiket Tidak Ditemukan'}
          </div>
          <p
            className="mt-1 max-w-md text-[12px]"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            {!trackingInput.trim()
              ? 'Masukkan nomor tiket pengaduan atau pilih laporan dari Papan Transparansi.'
              : 'Pastikan nomor tiket yang Anda masukkan sudah sesuai dengan data di Google Sheet.'}
          </p>
        </div>
      ) : (
        <>
          {/* Ticket Header & Current Status Stage */}
          <div
            className="rounded-[16px] p-4 shadow-sm"
            style={{ backgroundColor: 'var(--md-surface)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div
                  className="text-[11px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Nomor Tiket
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className="text-[16px] font-bold"
                    style={{ color: 'var(--md-primary)' }}
                  >
                    {complaint.ticketNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyTicket(complaint.ticketNumber)}
                    aria-label="Salin"
                    className="rounded p-1 hover:bg-black/5"
                  >
                    <Copy
                      className="h-4 w-4"
                      style={{ color: 'var(--md-primary)' }}
                    />
                  </button>
                </div>
              </div>
              <StatusBadge status={complaint.status} />
            </div>

            <div className="mt-3.5">
              <ComplaintProgressStepper status={complaint.status} />
            </div>

            <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div
                  className="text-[11px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Unit Penanggung Jawab:
                </div>
                <div
                  className="text-[12px] font-bold"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  {complaint.assignedUnit}
                </div>
              </div>
              <UrgencyBadge urgency={complaint.urgency} />
            </div>
          </div>

          {/* Complaint Content Detail */}
          <div
            className="rounded-[16px] p-4 shadow-sm"
            style={{ backgroundColor: 'var(--md-surface)' }}
          >
            <div className="flex items-center gap-2">
              {React.createElement(getCategoryIcon(complaint.category), {
                className: 'h-5 w-5',
                style: { color: 'var(--md-primary)' },
              })}
              <span
                className="text-[12px] font-bold"
                style={{ color: 'var(--md-primary)' }}
              >
                {complaint.category}
              </span>
            </div>

            <h3 className="mt-2 text-[16px] font-bold">{complaint.title}</h3>
            <p
              className="mt-2 whitespace-pre-line text-[14px]"
              style={{ color: 'var(--md-on-surface)' }}
            >
              {complaint.description}
            </p>

            {complaint.evidenceNote && (
              <div
                className="mt-2 rounded-[8px] p-2 text-[11px]"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--md-surface-variant) 50%, transparent)',
                  color: 'var(--md-on-surface-variant)',
                }}
              >
                Lampiran Bukti: {complaint.evidenceNote}
              </div>
            )}

            <div
              className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <div className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                <span>{complaint.location}</span>
              </div>
              <span>
                Kejadian: {complaint.incidentDate} ({complaint.incidentTime})
              </span>
            </div>

            <div
              className="mt-1 flex items-center gap-1 text-[11px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <User className="h-3.5 w-3.5" />
              <span>Pelapor: {complaint.reporterName}</span>
            </div>
          </div>

          {/* Official Hospital Response Card */}
          <div className="rounded-[16px] bg-[#E0F2F1] p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#006874]">
                <Hospital className="h-[18px] w-[18px] text-white" />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[#004D40]">
                  Tanggapan &amp; Solusi Resmi RSUD
                </div>
                <div className="text-[11px] text-[#004D40]/80">
                  Diverifikasi oleh Tim Humas &amp; Manajemen Mutu RSUD
                </div>
              </div>
            </div>

            <div className="mt-2.5 flex flex-col gap-2">
              {responseItems.length === 0 ? (
                <p className="text-[12px] text-[#004D40]/70">
                  Belum ada tanggapan resmi.
                </p>
              ) : (
                responseItems.map((rawItem, idx) => {
                  const match = rawItem.match(/^\[(.*?)\]\s*([\s\S]*)$/);
                  return (
                    <div
                      key={idx}
                      className="rounded-[10px] bg-white/85 p-2.5"
                    >
                      {match ? (
                        <>
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#006874]">
                            <Calendar className="h-3 w-3" />
                            <span>{match[1]}</span>
                          </div>
                          <p className="mt-1 text-[14px] text-[#00241B]">
                            {match[2].split(' | IMG: ')[0].trim()}
                          </p>
                        </>
                      ) : (
                        <p className="text-[14px] text-[#00241B]">
                          {rawItem.split(' | IMG: ')[0].trim()}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Interactive Discussion / Chat with Hospital Staff */}
          <div
            className="rounded-[16px] p-4 shadow-sm"
            style={{ backgroundColor: 'var(--md-surface)' }}
          >
            <div className="flex items-center gap-2">
              <MessageSquare
                className="h-[18px] w-[18px]"
                style={{ color: 'var(--md-primary)' }}
              />
              <span className="text-[14px] font-bold">
                Ruang Klarifikasi &amp; Diskusi Dua Arah
              </span>
            </div>
            <p
              className="mt-0.5 text-[12px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Kirim pesan langsung kepada petugas penanggung jawab tiket ini.
            </p>

            <div className="mt-3 flex flex-col gap-2">
              {discussions.length === 0 ? (
                <p
                  className="text-[12px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Belum ada pesan tambahan.
                </p>
              ) : (
                discussions.map((msg) => (
                  <DiscussionBubble key={msg.id} message={msg} />
                ))
              )}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => onChatInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && chatInput.trim() && !isSendingReply) {
                    onSendMessage(false);
                  }
                }}
                placeholder="Tulis pesan balasan / tanggapan..."
                className="h-11 flex-1 rounded-[12px] border px-3.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
                style={{
                  backgroundColor: 'var(--md-surface)',
                  borderColor: 'var(--md-outline-variant)',
                  color: 'var(--md-on-surface)',
                }}
              />
              <button
                type="button"
                disabled={isSendingReply || !chatInput.trim()}
                onClick={() => onSendMessage(false)}
                aria-label="Kirim balasan"
                data-testid="btn_send_reply"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--md-primary)' }}
              >
                {isSendingReply ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Satisfaction Survey (Shown when Resolved) */}
          {isResolved && (
            <div
              className="rounded-[16px] p-4 shadow-sm"
              style={{ backgroundColor: 'var(--md-surface)' }}
            >
              <h4 className="text-[14px] font-bold">
                Survei Kepuasan Penanganan Pengaduan
              </h4>

              {complaint.rating > 0 || isSubmittedReview ? (
                <div className="mt-2.5 flex items-center gap-2 text-[14px] font-semibold text-[#2E7D32]">
                  <Check className="h-5 w-5" />
                  <span>
                    Terima kasih! Anda memberi {complaint.rating || ratingStars} bintang.
                  </span>
                </div>
              ) : (
                <>
                  <p
                    className="mt-1 text-[12px]"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Apakah penanganan dari pihak RSUD sudah memuaskan? Berikan penilaian Anda:
                  </p>

                  <div className="mt-2 flex items-center justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingStars(star)}
                        aria-label={`${star} Bintang`}
                        className="p-1"
                      >
                        <Star
                          className="h-7 w-7 text-[#FFA000]"
                          fill={star <= ratingStars ? '#FFA000' : 'none'}
                        />
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Contoh: Respon cepat dan fasilitas langsung diperbaiki..."
                    className="mt-2.5 w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
                    style={{
                      backgroundColor: 'var(--md-surface)',
                      borderColor: 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      onSubmitRating(ratingStars, reviewText);
                      setIsSubmittedReview(true);
                      onShowToast('Terima kasih atas penilaian Anda!');
                    }}
                    data-testid="btn_submit_rating"
                    className="mt-2.5 h-11 w-full rounded-[12px] text-[13px] font-bold text-white"
                    style={{ backgroundColor: 'var(--md-primary)' }}
                  >
                    Kirim Penilaian Kepuasan
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

const ComplaintProgressStepper: React.FC<{ status: string }> = ({ status }) => {
  const lower = status.toLowerCase();
  const currentStep = lower.includes('menunggu')
    ? 1
    : lower.includes('diproses') || lower.includes('proses')
      ? 2
      : lower.includes('diteruskan')
        ? 3
        : lower.includes('selesai') || lower.includes('ditolak') || lower.includes('tidak memenuhi')
          ? 4
          : 1;

  const steps = ['Registrasi', 'Verifikasi', 'Investigasi Unit', 'Tuntas'];

  return (
    <div className="grid grid-cols-4 gap-1">
      {steps.map((stepName, index) => {
        const stepNum = index + 1;
        const isCompleted = stepNum <= currentStep;
        const isCurrent = stepNum === currentStep;
        return (
          <div key={stepName} className="flex flex-col items-center text-center">
            <div
              className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold"
              style={{
                backgroundColor: isCompleted
                  ? 'var(--md-primary)'
                  : 'var(--md-surface-variant)',
                color: isCompleted ? '#FFFFFF' : 'var(--md-on-surface-variant)',
              }}
            >
              {isCompleted ? <Check className="h-3.5 w-3.5" /> : stepNum}
            </div>
            <span
              className="mt-1 text-[10px]"
              style={{
                fontWeight: isCurrent ? 700 : 400,
                color: isCompleted
                  ? 'var(--md-primary)'
                  : 'var(--md-on-surface-variant)',
              }}
            >
              {stepName}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const DiscussionBubble: React.FC<{ message: DiscussionEntity }> = ({ message }) => {
  const isHospital = message.isHospitalStaff;
  const d = new Date(message.timestamp);
  const timeFormatted = `${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;

  return (
    <div className={`flex w-full ${isHospital ? 'justify-start' : 'justify-end'}`}>
      <div
        className="max-w-[85%] rounded-[12px] px-3 py-2"
        style={{
          backgroundColor: isHospital ? '#E0F2F1' : 'var(--md-primary-container)',
          color: isHospital ? '#00382E' : 'var(--md-on-primary-container)',
        }}
      >
        <div className="flex items-center gap-1.5 text-[11px]">
          {isHospital && <Hospital className="h-3 w-3 text-[#006874]" />}
          <span className="font-bold">{message.senderName}</span>
          <span className="text-[9px] opacity-70">{timeFormatted}</span>
        </div>
        <p className="mt-0.5 text-[12px]">{message.message}</p>
      </div>
    </div>
  );
};
