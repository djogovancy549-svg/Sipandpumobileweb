import React, { useState } from 'react';
import {
  Eye,
  FilePlus2,
  Lock,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { AppScreen, ComplaintEntity } from '../types/sipandu';
import { StatusBadge } from '../components/CommonComponents';
import { ComplaintDetailModal } from './ComplaintDetailModal';
import { formatIndonesianDate } from '../services/appsScriptService';

interface ComplaintListScreenProps {
  complaints: ComplaintEntity[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string | null;
  onCategorySelect: (cat: string | null) => void;
  selectedBulanTahun: string | null;
  onBulanTahunSelect: (bt: string | null) => void;
  availableBulanTahunList: string[];
  archiveTabFilter: 'ALL' | 'ARCHIVE' | 'ACTIVE';
  onArchiveTabChange: (tab: 'ALL' | 'ARCHIVE' | 'ACTIVE') => void;
  onSelectComplaint: (ticket: string) => void;
  onNavigate: (screen: AppScreen) => void;
  isSyncingFeed: boolean;
  onRefreshFeed: () => void;
}

export const ComplaintListScreen: React.FC<ComplaintListScreenProps> = ({
  complaints,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  selectedBulanTahun,
  onBulanTahunSelect,
  availableBulanTahunList,
  archiveTabFilter,
  onArchiveTabChange,
  onSelectComplaint,
  onNavigate,
  isSyncingFeed,
  onRefreshFeed,
}) => {
  const [modalDetailTarget, setModalDetailTarget] = useState<ComplaintEntity | null>(null);

  const categories = ['Fasilitas Gedung', 'Mobilisasi', 'Pelayanan'];

  return (
    <div
      data-testid="complaint_list_screen"
      className="mx-auto flex w-full max-w-[840px] flex-col gap-3 p-4 pb-8"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-bold text-[#0F172A] dark:text-[var(--md-on-surface)]">
            Riwayat Pengaduan Saya
          </h2>
          <p className="text-[12px] text-[#64748B] dark:text-[var(--md-on-surface-variant)]">
            Arsip &amp; riwayat khusus pengaduan milik Anda
          </p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-[20px] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
            <Lock className="h-[11px] w-[11px] text-[#2563EB]" />
            <span>Privasi Terjaga • Khusus Akun Anda</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onRefreshFeed}
          disabled={isSyncingFeed}
          data-testid="btn_refresh_feed"
          className="inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0F172A] hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isSyncingFeed ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Archive Tab Switcher */}
      <div className="grid grid-cols-3 overflow-hidden rounded-[12px] border border-[#E2E8F0] bg-white">
        {(
          [
            { key: 'ALL', label: `Semua (${complaints.length})` },
            { key: 'ARCHIVE', label: 'Master Arsip' },
            { key: 'ACTIVE', label: 'Aduan Aktif' },
          ] as const
        ).map((tab) => {
          const isSelected = archiveTabFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => onArchiveTabChange(tab.key)}
              className="border-b-2 py-2.5 text-[11px] font-bold transition-colors"
              style={{
                borderColor: isSelected ? 'var(--md-primary)' : 'transparent',
                color: isSelected ? 'var(--md-primary)' : '#64748B',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari ID, Nama, atau Isi pengaduan..."
          data-testid="search_complaints_field"
          className="w-full rounded-[14px] border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-10 text-[14px] text-[#0F172A] outline-none focus:border-[var(--md-primary)]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Hapus"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Bulan & Tahun Filter Chips */}
      <div>
        <div className="text-[11px] font-bold text-[#64748B]">
          Filter Bulan &amp; Tahun Arsip:
        </div>
        <div className="mt-1 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onBulanTahunSelect(null)}
            className="shrink-0 rounded-[20px] px-3 py-1.5 text-[11px]"
            style={{
              backgroundColor: selectedBulanTahun === null ? '#4F46E5' : '#F1F5F9',
              color: selectedBulanTahun === null ? '#FFFFFF' : '#475569',
              fontWeight: selectedBulanTahun === null ? 700 : 400,
            }}
          >
            Semua Bulan &amp; Tahun
          </button>
          {availableBulanTahunList.map((bt) => {
            const isSelected = selectedBulanTahun === bt;
            return (
              <button
                key={bt}
                type="button"
                onClick={() => onBulanTahunSelect(bt)}
                className="shrink-0 rounded-[20px] px-3 py-1.5 text-[11px]"
                style={{
                  backgroundColor: isSelected ? '#4F46E5' : '#F1F5F9',
                  color: isSelected ? '#FFFFFF' : '#475569',
                  fontWeight: isSelected ? 700 : 400,
                }}
              >
                {bt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onCategorySelect(null)}
          className="shrink-0 rounded-[20px] px-3 py-1.5 text-[11px]"
          style={{
            backgroundColor: selectedCategory === null ? 'var(--md-primary)' : '#F1F5F9',
            color: selectedCategory === null ? '#FFFFFF' : '#475569',
            fontWeight: selectedCategory === null ? 700 : 500,
          }}
        >
          Semua Kategori
        </button>
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategorySelect(cat)}
              className="shrink-0 rounded-[20px] px-3 py-1.5 text-[11px]"
              style={{
                backgroundColor: isSelected ? 'var(--md-primary)' : '#F1F5F9',
                color: isSelected ? '#FFFFFF' : '#475569',
                fontWeight: isSelected ? 700 : 500,
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Empty or List */}
      {complaints.length === 0 ? (
        <div className="flex flex-col items-center rounded-[16px] bg-white p-6 text-center shadow-xs">
          <Lock className="h-10 w-10 text-[#64748B]" />
          <div className="mt-2.5 text-[15px] font-bold text-[#0F172A]">
            Belum ada pengaduan yang Anda kirim
          </div>
          <p className="mt-1 text-[12px] text-[#64748B]">
            Riwayat di halaman ini hanya menampilkan pengaduan milik Anda sendiri untuk menjaga kerahasiaan data.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(AppScreen.CREATE_COMPLAINT)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-[13px] font-bold text-white"
            style={{ backgroundColor: 'var(--md-primary)' }}
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Buat Pengaduan Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {complaints.map((complaint) => {
            const ts = complaint.timeStamp > 0 ? complaint.timeStamp : complaint.createdAt;
            const tglStr = formatIndonesianDate(ts);
            return (
              <div
                key={complaint.ticketNumber}
                data-testid={`complaint_item_${complaint.ticketNumber}`}
                className="rounded-[16px] bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-[6px] bg-[#EEF2FF] px-2 py-0.5 text-[11px] font-bold text-[#4338CA]">
                      {complaint.ticketNumber}
                    </span>
                    {complaint.isArchived && (
                      <span className="rounded-[6px] bg-[#F1F5F9] px-1.5 py-0.5 text-[9px] font-bold text-[#475569]">
                        Diarsipkan
                      </span>
                    )}
                  </div>
                  <StatusBadge status={complaint.status} />
                </div>

                <h3 className="mt-2 text-[14px] font-bold text-[#0F172A]">
                  {complaint.title || complaint.description}
                </h3>
                <p className="mt-1 line-clamp-2 text-[12px] text-[#475569]">
                  {complaint.description}
                </p>

                <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>
                    Pengadu: {complaint.isAnonymous ? 'Anonim' : complaint.reporterName}
                  </span>
                  <span>Tgl: {tglStr}</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModalDetailTarget(complaint)}
                    data-testid={`btn_modal_detail_${complaint.ticketNumber}`}
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-[10px] border border-[#CBD5E1] text-[11px] font-bold text-[#0F172A] hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Lihat Detail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectComplaint(complaint.ticketNumber);
                      onNavigate(AppScreen.COMPLAINT_DETAIL);
                    }}
                    data-testid={`btn_track_item_${complaint.ticketNumber}`}
                    className="inline-flex h-9 items-center justify-center rounded-[10px] text-[11px] font-bold text-white"
                    style={{ backgroundColor: 'var(--md-primary)' }}
                  >
                    Lacak / Balas
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalDetailTarget && (
        <ComplaintDetailModal
          complaint={modalDetailTarget}
          onDismiss={() => setModalDetailTarget(null)}
        />
      )}
    </div>
  );
};
