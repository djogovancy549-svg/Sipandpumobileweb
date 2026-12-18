import React from 'react';
import { X } from 'lucide-react';
import { ComplaintEntity } from '../types/sipandu';
import { formatIndonesianDate } from '../services/appsScriptService';

interface ComplaintDetailModalProps {
  complaint: ComplaintEntity;
  onDismiss: () => void;
}

export const ComplaintDetailModal: React.FC<ComplaintDetailModalProps> = ({
  complaint,
  onDismiss,
}) => {
  const ts = complaint.timeStamp > 0 ? complaint.timeStamp : complaint.createdAt;
  const dateFormatted = formatIndonesianDate(ts);
  const jenisJawab = complaint.responseType.trim() || 'Tanggapan Resmi';

  return (
    <div
      data-testid="complaint_detail_modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onDismiss}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-[24px] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center">
            <span className="text-[16px] font-extrabold text-[#0F172A]">
              Detail Pengaduan&nbsp;
            </span>
            <span className="text-[16px] font-extrabold text-[#4F46E5]">
              {complaint.ticketNumber}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B] hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="mt-4 flex flex-col gap-3.5 overflow-y-auto pr-1">
          {/* Row 1: Nama Pengadu & Tanggal Arsip */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[10px] font-bold tracking-[0.5px] text-[#94A3B8]">
                NAMA PENGADU
              </div>
              <div className="mt-0.5 text-[14px] font-bold text-[#1E293B]">
                {complaint.isAnonymous
                  ? 'Anonim'
                  : complaint.reporterName.trim() || 'Anonim'}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-[0.5px] text-[#94A3B8]">
                TANGGAL ARSIP
              </div>
              <div className="mt-0.5 text-[14px] font-bold text-[#1E293B]">
                {dateFormatted}
              </div>
            </div>
          </div>

          {/* Kategori & Hal */}
          <div>
            <div className="text-[10px] font-bold tracking-[0.5px] text-[#94A3B8]">
              KATEGORI &amp; HAL
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="rounded-[8px] border border-[#E0E7FF] bg-[#EEF2FF] px-2 py-1 text-[11px] font-bold text-[#4338CA]">
                {complaint.category}
              </span>
              <span className="text-[14px] font-semibold text-[#334155]">
                {complaint.title}
              </span>
            </div>
          </div>

          {/* Isi Pengaduan (Soft Rose Box) */}
          <div>
            <div className="text-[10px] font-bold tracking-[0.5px] text-[#94A3B8]">
              ISI PENGADUAN
            </div>
            <div className="mt-1 rounded-[14px] border border-[#FFE4E6] bg-[#FFF1F2] p-3">
              <p className="whitespace-pre-line text-[12px] leading-[20px] text-[#334155]">
                {complaint.description}
              </p>
            </div>
          </div>

          {/* Jawaban Resmi (Soft Emerald Box) */}
          <div>
            <div className="text-[10px] font-bold tracking-[0.5px] text-[#94A3B8]">
              JAWABAN ({jenisJawab})
            </div>
            <div className="mt-1 rounded-[14px] border border-[#D1FAE5] bg-[#ECFDF5] p-3">
              <p className="whitespace-pre-line text-[12px] leading-[20px] text-[#065F46]">
                {complaint.officialResponse.trim() ||
                  'Sedang dalam proses verifikasi dan investigasi oleh unit terkait.'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-[10px] bg-[#1E293B] px-4 py-2 text-[12px] font-bold text-white hover:bg-[#0F172A]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
