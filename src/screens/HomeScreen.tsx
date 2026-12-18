import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  ChevronDown,
  ClipboardList,
  Clock,
  FilePlus2,
  Headset,
  HeartPulse,
  Hospital,
  Hourglass,
  Info,
  MapPin,
  MousePointerClick,
  ParkingCircle,
  Phone,
  PieChart,
  Pill,
  PlayCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Ticket,
  TrendingUp,
  Truck,
  Verified,
  Wallet,
  X,
  Gauge,
  Bed,
  Target,
  Activity,
} from 'lucide-react';
import { AppScreen, ComplaintEntity, SipanduPresets } from '../types/sipandu';
import { StatusBadge, UrgencyBadge, getCategoryIcon } from '../components/CommonComponents';
import { SecurityGuard } from '../utils/securityGuard';

interface ServiceHighlightItem {
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  onClick: () => void;
}

interface SuperAppServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  slaInfo: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  iconColor: string;
  bgColor: string;
  badge?: string;
  actionLabel: string;
  highlights: ServiceHighlightItem[];
  onClick: () => void;
}

interface HomeScreenProps {
  complaints: ComplaintEntity[];
  onNavigate: (screen: AppScreen) => void;
  onSelectComplaint: (ticket: string) => void;
  onPrefillComplaint: (category: string, location?: string | null, title?: string | null) => void;
  isSyncingFeed: boolean;
  onRefreshFeed: () => void;
  onShowToast: (msg: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  complaints,
  onNavigate,
  onSelectComplaint,
  onPrefillComplaint,
  isSyncingFeed,
  onRefreshFeed,
  onShowToast,
}) => {
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [expandedTicketCode, setExpandedTicketCode] = useState<string | null>(null);

  const totalCount = complaints.length;
  const resolvedCount = complaints.filter((c) =>
    c.status.toLowerCase().includes('selesai')
  ).length;
  const inProgressCount = complaints.filter(
    (c) =>
      c.status.toLowerCase().includes('diproses') ||
      c.status.toLowerCase().includes('diteruskan')
  ).length;
  const latestComplaint = complaints[0] ?? null;

  const openSafeExternal = (url: string) => {
    const check = SecurityGuard.validateExternalUrl(url);
    if (!check.ok) {
      onShowToast(check.error);
      return;
    }
    window.open(check.url, '_blank', 'noopener,noreferrer');
  };

  const dial119 = () => {
    const check = SecurityGuard.validateExternalUrl('tel:119');
    if (!check.ok) {
      onShowToast(check.error);
      return;
    }
    window.location.href = check.url;
  };

  const serviceItems: SuperAppServiceItem[] = [
    {
      id: 'layanan_medis',
      title: 'Layanan Medis',
      subtitle: 'Dokter, Perawat & IGD',
      description:
        'Sampaikan keluhan atau apresiasi terkait pelayanan dokter spesialis, perawat bangsal, maupun penanganan cepat di IGD RSUD Aeramo.',
      slaInfo: 'Respon Petugas ≤ 24 Jam',
      icon: Stethoscope,
      iconColor: '#0D9488',
      bgColor: '#CCFBF1',
      badge: 'UTAMA',
      actionLabel: 'Buat Aduan Medis',
      highlights: [
        {
          label: 'Jadwal Dokter & Poli',
          icon: Calendar,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Poliklinik Rawat Jalan', 'Jadwal Dokter & Antrian Poli'),
        },
        {
          label: 'Pelayanan Perawat',
          icon: HeartPulse,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Bangsal Anggrek', 'Pelayanan Perawat Ruangan'),
        },
        {
          label: 'Penanganan IGD',
          icon: ShieldAlert,
          onClick: () => onPrefillComplaint('Pelayanan', 'IGD', 'Kecepatan Penanganan IGD'),
        },
      ],
      onClick: () => onPrefillComplaint('Pelayanan', 'Poliklinik Rawat Jalan', null),
    },
    {
      id: 'apotek_obat',
      title: 'Apotek & Obat',
      subtitle: 'Farmasi & Resep Pasien',
      description:
        'Laporkan antrian farmasi yang terlalu lama, kekosongan stok obat resep, atau kendala informasi aturan minum obat.',
      slaInfo: 'Verifikasi Unit Farmasi',
      icon: Pill,
      iconColor: '#0284C7',
      bgColor: '#E0F2FE',
      actionLabel: 'Lapor Kendala Obat',
      highlights: [
        {
          label: 'Antrian Farmasi',
          icon: Hourglass,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Apotek', 'Antrian Pengambilan Obat di Apotek'),
        },
        {
          label: 'Ketersediaan Obat',
          icon: Pill,
          onClick: () => onPrefillComplaint('Pelayanan', 'Apotek', 'Kekosongan Obat Resep'),
        },
        {
          label: 'Informasi Obat',
          icon: Info,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Apotek', 'Penjelasan Dosis & Aturan Pakai'),
        },
      ],
      onClick: () => onPrefillComplaint('Pelayanan', 'Apotek', null),
    },
    {
      id: 'fasilitas_kamar',
      title: 'Fasilitas Kamar',
      subtitle: 'Sarana, Kebersihan & AC',
      description:
        'Bantu kami menjaga kenyamanan RSUD dengan melaporkan kerusakan AC, kebersihan kamar mandi, kebisingan, atau kendala area parkir.',
      slaInfo: 'Tindak Lanjut IPSRS ≤ 48 Jam',
      icon: Building2,
      iconColor: '#D97706',
      bgColor: '#FEF3C7',
      actionLabel: 'Lapor Fasilitas',
      highlights: [
        {
          label: 'Kebersihan & AC',
          icon: Sparkles,
          onClick: () =>
            onPrefillComplaint('Fasilitas Gedung', 'Bangsal Anggrek', 'Kebersihan Kamar & Suhu AC'),
        },
        {
          label: 'Ruang Rawat Inap',
          icon: Bed,
          onClick: () =>
            onPrefillComplaint(
              'Fasilitas Gedung',
              'Bangsal Cemara',
              'Kelengkapan Fasilitas Kamar Rawat'
            ),
        },
        {
          label: 'Parkir & Gedung',
          icon: ParkingCircle,
          onClick: () =>
            onPrefillComplaint(
              'Fasilitas Gedung',
              'Poliklinik Rawat Jalan',
              'Sarana Parkir & Akses Gedung'
            ),
        },
      ],
      onClick: () => onPrefillComplaint('Fasilitas Gedung', 'Bangsal Anggrek', null),
    },
    {
      id: 'loket_bpjs',
      title: 'Loket & BPJS',
      subtitle: 'Pendaftaran, JKN & Kasir',
      description:
        'Ajukan pengaduan seputar antrian loket pendaftaran, verifikasi rujukan BPJS Kesehatan, maupun kejelasan rincian biaya administrasi.',
      slaInfo: 'Prioritas Administrasi JKN',
      icon: ClipboardList,
      iconColor: '#7C3AED',
      bgColor: '#EDE9FE',
      badge: 'BPJS',
      actionLabel: 'Lapor Kendala Loket',
      highlights: [
        {
          label: 'Antrian Loket',
          icon: Ticket,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Pendaftaran', 'Antrian Panjang di Loket Pendaftaran'),
        },
        {
          label: 'Verifikasi BPJS',
          icon: Verified,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Pendaftaran', 'Kendala Verifikasi Rujukan BPJS'),
        },
        {
          label: 'Transparansi Biaya',
          icon: Wallet,
          onClick: () =>
            onPrefillComplaint('Pelayanan', 'Pendaftaran', 'Kejelasan Tarif & Administrasi'),
        },
      ],
      onClick: () => onPrefillComplaint('Pelayanan', 'Pendaftaran', null),
    },
    {
      id: 'lacak_tiket',
      title: 'Lacak Tiket',
      subtitle: 'Pantau Status & Balasan',
      description:
        'Masukkan nomor tiket pengaduan Anda untuk memantau progres verifikasi unit, membaca tanggapan resmi petugas, serta memberi rating.',
      slaInfo: 'Sinkronisasi Real-Time',
      icon: Search,
      iconColor: '#059669',
      bgColor: '#D1FAE5',
      actionLabel: 'Buka Pelacakan Tiket',
      highlights: [
        {
          label: 'Status Real-Time',
          icon: Target,
          onClick: () => onNavigate(AppScreen.TRACK_TICKET),
        },
        {
          label: 'Diskusi Petugas',
          icon: Headset,
          onClick: () => onNavigate(AppScreen.TRACK_TICKET),
        },
        {
          label: 'Riwayat Aduan',
          icon: ClipboardList,
          onClick: () => onNavigate(AppScreen.MY_COMPLAINTS),
        },
      ],
      onClick: () => onNavigate(AppScreen.TRACK_TICKET),
    },
    {
      id: 'hotline_119',
      title: 'Hotline 119',
      subtitle: 'Gawat Darurat & Ambulans',
      description:
        'Layanan panggilan cepat darurat medis RSUD Aeramo & PSC 119 untuk kebutuhan ambulans, evakuasi, atau kondisi gawat darurat.',
      slaInfo: 'Siaga 24 Jam Nonstop',
      icon: Phone,
      iconColor: '#DC2626',
      bgColor: '#FEE2E2',
      badge: '24 JAM',
      actionLabel: 'Hubungi 119 Sekarang',
      highlights: [
        {
          label: 'IGD Gawat Darurat',
          icon: Hospital,
          onClick: dial119,
        },
        {
          label: 'Ambulans Rujukan',
          icon: Truck,
          onClick: () => onPrefillComplaint('Mobilisasi', 'IGD', 'Permintaan / Respon Ambulans'),
        },
        {
          label: 'Respon 24 Jam',
          icon: Clock,
          onClick: dial119,
        },
      ],
      onClick: dial119,
    },
    {
      id: 'evaluasi_arsip',
      title: 'Evaluasi Arsip',
      subtitle: 'Statistik & Kinerja Mutu',
      description:
        'Lihat grafik transparansi penanganan pengaduan bulanan, kategori terbanyak, serta tingkat penyelesaian masalah di RSUD Aeramo.',
      slaInfo: 'Data Transparansi Publik',
      icon: BarChart3,
      iconColor: '#4F46E5',
      bgColor: '#EEF2FF',
      actionLabel: 'Buka Dashboard Evaluasi',
      highlights: [
        {
          label: 'Grafik Bulanan',
          icon: TrendingUp,
          onClick: () => onNavigate(AppScreen.DASHBOARD_EVALUASI),
        },
        {
          label: 'Rekap Kategori',
          icon: PieChart,
          onClick: () => onNavigate(AppScreen.DASHBOARD_EVALUASI),
        },
        {
          label: 'Arsip Terpadu',
          icon: Activity,
          onClick: () => onNavigate(AppScreen.MY_COMPLAINTS),
        },
      ],
      onClick: () => onNavigate(AppScreen.DASHBOARD_EVALUASI),
    },
    {
      id: 'maklumat_sop',
      title: 'Maklumat SOP',
      subtitle: 'Standar Layanan & Kontak',
      description:
        'Pelajari janji pelayanan, standar waktu penyelesaian (SLA) berdasarkan tingkat urgensi, serta kontak resmi Humas RSUD Aeramo.',
      slaInfo: 'Pedoman Resmi Pasien',
      icon: Info,
      iconColor: '#0891B2',
      bgColor: '#CFFAFE',
      actionLabel: 'Lihat Maklumat & SOP',
      highlights: [
        {
          label: 'Standar SLA',
          icon: Gauge,
          onClick: () => onNavigate(AppScreen.HOSPITAL_INFO),
        },
        {
          label: 'Janji Layanan',
          icon: Verified,
          onClick: () => onNavigate(AppScreen.HOSPITAL_INFO),
        },
        {
          label: 'Kontak Humas',
          icon: Headset,
          onClick: () => onNavigate(AppScreen.HOSPITAL_INFO),
        },
      ],
      onClick: () => onNavigate(AppScreen.HOSPITAL_INFO),
    },
  ];

  const selectedService = serviceItems.find((s) => s.id === selectedServiceId) ?? null;

  // Matrix items & pairs (2 columns)
  const matrixItems = complaints.slice(0, 12);
  const rows: ComplaintEntity[][] = [];
  for (let i = 0; i < matrixItems.length; i += 2) {
    rows.push(matrixItems.slice(i, i + 2));
  }
  const matrixAccents = [
    '#006874',
    '#1D4ED8',
    '#059669',
    '#D97706',
    '#7C3AED',
    '#DC2626',
  ];

  return (
    <div
      data-testid="home_screen"
      className="flex w-full flex-col pb-6"
      style={{ backgroundColor: 'var(--md-background)' }}
    >
      {/* 1. Top Search Bar & Hospital Brand Header (Gojek / Grab Style) */}
      <div
        className="w-full px-4 py-3"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span
                className="text-[16px] font-extrabold"
                style={{ color: 'var(--md-primary)' }}
              >
                RSUD AERAMO
              </span>
              <span className="inline-flex items-center gap-1 rounded-[12px] bg-[#DCFCE7] px-1.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                <span>24 Jam</span>
              </span>
            </div>
            <div
              className="text-[12px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Kabupaten Nagekeo • Portal Aspirasi Pasien
            </div>
          </div>

          <button
            type="button"
            onClick={onRefreshFeed}
            disabled={isSyncingFeed}
            className="inline-flex items-center gap-1 rounded-[20px] px-2.5 py-1.5 text-[11px] font-bold transition-opacity hover:opacity-85 disabled:opacity-70"
            style={{
              backgroundColor: 'var(--md-surface-variant)',
              color: 'var(--md-primary)',
            }}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncingFeed ? 'animate-spin' : ''}`}
            />
            <span>{isSyncingFeed ? 'Sync...' : 'Live'}</span>
          </button>
        </div>

        {/* Modern Search Pill Bar */}
        <button
          type="button"
          onClick={() => onNavigate(AppScreen.MY_COMPLAINTS)}
          className="mt-2.5 flex w-full items-center gap-2.5 rounded-[24px] px-3.5 py-2.5 text-left transition-opacity hover:opacity-90"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--md-surface-variant) 65%, transparent)',
          }}
        >
          <Search
            className="h-5 w-5 shrink-0"
            style={{ color: 'var(--md-on-surface-variant)' }}
          />
          <span
            className="text-[12px]"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Cari pengaduan, ruangan, dokter, topik...
          </span>
        </button>
      </div>

      {/* 2. "Gopay / GrabPay" Style Hospital Status & Wallet Card */}
      <div className="px-4 py-2.5">
        <div
          className="flex items-center justify-between rounded-[16px] p-3.5 shadow-[0_2px_6px_rgba(0,0,0,0.06)]"
          style={{ backgroundColor: 'var(--md-surface)' }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span
                className="text-[10px] font-bold tracking-[0.5px]"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                LAYANAN DIGITAL
              </span>
            </div>
            <div
              className="mt-0.5 text-[16px] font-extrabold"
              style={{ color: 'var(--md-on-surface)' }}
            >
              {totalCount} Aduan Masuk
            </div>
            <div className="text-[11px] font-semibold text-[#10B981]">
              {resolvedCount} Selesai • {inProgressCount} Diproses
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <QuickActionPill
              icon={FilePlus2}
              label="Lapor"
              badgeColor="var(--md-primary)"
              onClick={() => onNavigate(AppScreen.CREATE_COMPLAINT)}
            />
            <QuickActionPill
              icon={Search}
              label="Lacak"
              badgeColor="#059669"
              onClick={() => onNavigate(AppScreen.TRACK_TICKET)}
            />
            <QuickActionPill
              icon={Phone}
              label="119"
              badgeColor="#DC2626"
              onClick={dial119}
            />
          </div>
        </div>
      </div>

      {/* 3. The Iconic Interactive Grab / Gojek 8-Service Flexbox Grid + Animated Detail Card */}
      <div className="px-4 py-1">
        <div
          className="rounded-[18px] p-4 shadow-[0_2px_6px_rgba(0,0,0,0.06)]"
          style={{ backgroundColor: 'var(--md-surface)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div
                className="text-[14px] font-bold"
                style={{ color: 'var(--md-on-surface)' }}
              >
                Layanan Rumah Sakit &amp; Aspirasi
              </div>
              <div className="mt-0.5 flex items-center gap-1">
                <MousePointerClick
                  className="h-3 w-3 shrink-0"
                  style={{ color: 'var(--md-primary)' }}
                />
                <span
                  className="text-[11px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {selectedService == null
                    ? 'Ketuk ikon menu untuk melihat detail interaktif'
                    : `Menampilkan detail: ${selectedService.title}`}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(AppScreen.MY_COMPLAINTS)}
              className="shrink-0 rounded-[8px] px-1.5 py-1 text-[11px] font-bold transition-colors hover:bg-black/5"
              style={{ color: 'var(--md-primary)' }}
            >
              Riwayat Saya
            </button>
          </div>

          {/* 4 Columns x 2 Rows Interactive Grid */}
          <div className="mt-3.5 grid grid-cols-4 gap-x-2 gap-y-4">
            {serviceItems.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedServiceId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setSelectedServiceId(isSelected ? null : item.id)
                  }
                  data-testid={`service_menu_${item.id}`}
                  className="group flex flex-col items-center rounded-[14px] p-1 transition-transform active:scale-90"
                >
                  <div className="relative">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-[16px] transition-all duration-200 ${
                        isSelected ? 'scale-105 -rotate-3 shadow-md' : ''
                      }`}
                      style={{
                        backgroundColor: isSelected ? item.iconColor : item.bgColor,
                        border: isSelected ? `2px solid ${item.iconColor}` : 'none',
                      }}
                    >
                      <Icon
                        className="h-6 w-6 transition-colors"
                        style={{ color: isSelected ? '#FFFFFF' : item.iconColor }}
                      />
                    </div>
                    {item.badge && (
                      <span
                        className="absolute -right-1.5 -top-1 rounded-[6px] px-1 py-0.5 text-[8px] font-extrabold leading-none text-white shadow-xs"
                        style={{ backgroundColor: item.iconColor }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className="mt-1.5 line-clamp-2 text-center text-[11px] leading-[13px]"
                    style={{
                      color: isSelected ? item.iconColor : 'var(--md-on-surface)',
                      fontWeight: isSelected ? 800 : 600,
                    }}
                  >
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Animated Service Detail Panel */}
          {selectedService && (
            <div className="mt-3.5 overflow-hidden rounded-[16px] border transition-all duration-200"
              style={{
                backgroundColor: 'var(--md-surface)',
                borderColor: `${selectedService.iconColor}55`,
              }}
              data-testid={`service_detail_${selectedService.id}`}
            >
              <div
                className="flex items-center justify-between px-3.5 py-2.5"
                style={{ backgroundColor: `${selectedService.iconColor}1A` }}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-white"
                    style={{ backgroundColor: selectedService.iconColor }}
                  >
                    <selectedService.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div
                      className="text-[14px] font-extrabold"
                      style={{ color: 'var(--md-on-surface)' }}
                    >
                      {selectedService.title}
                    </div>
                    <div
                      className="text-[11px] font-semibold"
                      style={{ color: selectedService.iconColor }}
                    >
                      {selectedService.subtitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedServiceId(null)}
                  data-testid="btn_close_service_detail"
                  aria-label="Tutup Detail Layanan"
                  className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5"
                >
                  <X
                    className="h-[18px] w-[18px]"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  />
                </button>
              </div>

              <div className="p-3.5">
                <span
                  className="inline-flex items-center gap-1.5 rounded-[20px] px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    backgroundColor: selectedService.bgColor,
                    color: selectedService.iconColor,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: selectedService.iconColor }}
                  />
                  <span>{selectedService.slaInfo}</span>
                </span>

                <p
                  className="mt-2.5 text-[12px] leading-[18px]"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  {selectedService.description}
                </p>

                <div
                  className="my-3 border-t"
                  style={{ borderColor: `${selectedService.iconColor}26` }}
                />

                <div
                  className="text-[11px] font-bold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Pilih Topik Cepat:
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedService.highlights.map((h) => {
                    const HighlightIcon = h.icon;
                    return (
                      <button
                        key={h.label}
                        type="button"
                        onClick={h.onClick}
                        className="inline-flex items-center gap-1.5 rounded-[10px] border px-2.5 py-[7px] text-[11px] font-semibold transition-colors hover:bg-black/5"
                        style={{
                          backgroundColor: 'var(--md-surface)',
                          borderColor: `${selectedService.iconColor}47`,
                          color: 'var(--md-on-surface)',
                        }}
                      >
                        <HighlightIcon
                          className="h-3.5 w-3.5"
                          style={{ color: selectedService.iconColor }}
                        />
                        <span>{h.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={selectedService.onClick}
                  data-testid={`btn_service_action_${selectedService.id}`}
                  className="mt-3.5 flex h-12 w-full items-center justify-center gap-2 rounded-[12px] text-[14px] font-bold text-white shadow-sm transition-opacity hover:opacity-95"
                  style={{ backgroundColor: selectedService.iconColor }}
                >
                  <selectedService.icon className="h-[18px] w-[18px]" />
                  <span>{selectedService.actionLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Active Order / Ongoing Ticket Card */}
      {latestComplaint && (
        <div className="px-4 py-2">
          <div
            className="mb-1.5 text-[14px] font-bold"
            style={{ color: 'var(--md-on-surface)' }}
          >
            Aduan Terbaru Anda
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectComplaint(latestComplaint.ticketNumber);
              onNavigate(AppScreen.COMPLAINT_DETAIL);
            }}
            className="w-full rounded-[16px] p-3.5 text-left shadow-[0_2px_6px_rgba(0,0,0,0.06)] transition-transform active:scale-[0.99]"
            style={{ backgroundColor: 'var(--md-surface)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#059669]" />
                <span
                  className="text-[11px] font-extrabold"
                  style={{ color: 'var(--md-primary)' }}
                >
                  {latestComplaint.ticketNumber}
                </span>
              </div>
              <StatusBadge status={latestComplaint.status} />
            </div>
            <div
              className="mt-2 truncate text-[14px] font-bold"
              style={{ color: 'var(--md-on-surface)' }}
            >
              {latestComplaint.title}
            </div>
            <p
              className="mt-1 line-clamp-2 text-[12px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {latestComplaint.description}
            </p>
            <div className="mt-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <MapPin
                  className="h-3.5 w-3.5"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                />
                <span
                  className="text-[11px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {latestComplaint.location}
                </span>
              </div>
              <div
                className="flex items-center gap-1 text-[11px] font-bold"
                style={{ color: 'var(--md-primary)' }}
              >
                <span>Pantau Status</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </div>
          </button>
        </div>
      )}

      {/* 5. Video Panduan Banner */}
      <div className="px-4 py-1.5">
        <button
          type="button"
          onClick={() => openSafeExternal(SipanduPresets.VIDEO_PANDUAN_URL)}
          className="flex w-full items-center gap-3 rounded-[16px] bg-[#0B4F6C] p-4 text-left shadow-sm transition-opacity hover:opacity-95"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20">
            <PlayCircle className="h-[26px] w-[26px] text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold text-white">
              Video Panduan SIPANDU
            </div>
            <div className="text-[12px] text-[#E2E8F0]">
              Pelajari alur penyampaian keluhan dan tindak lanjut tim RSUD
            </div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-white" />
        </button>
      </div>

      {/* 6. Recent Public Feed / Riwayat Kode Aduan Anda */}
      <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
        <div>
          <div
            className="text-[16px] font-bold"
            style={{ color: 'var(--md-on-surface)' }}
          >
            Riwayat Kode Aduan Anda
          </div>
          <div
            className="text-[12px]"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Matriks kode pribadi Anda • Ketuk sel untuk detail
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(AppScreen.MY_COMPLAINTS)}
          className="inline-flex h-[34px] items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition-colors hover:bg-black/5"
          style={{
            borderColor: 'var(--md-outline-variant)',
            color: 'var(--md-primary)',
          }}
        >
          <span>Riwayat Saya</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      {complaints.length === 0 ? (
        <div className="px-4 py-1.5">
          <div
            className="flex flex-col items-center rounded-[14px] p-5 text-center shadow-xs"
            style={{ backgroundColor: 'var(--md-surface)' }}
          >
            <div
              className="text-[14px] font-bold"
              style={{ color: 'var(--md-on-surface)' }}
            >
              Belum ada riwayat pengaduan Anda
            </div>
            <p
              className="mt-1.5 text-[12px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Pengaduan yang Anda kirimkan akan tersimpan secara pribadi di perangkat ini untuk menjaga kerahasiaan data Anda.
            </p>
            <button
              type="button"
              onClick={() => onNavigate(AppScreen.CREATE_COMPLAINT)}
              className="mt-3.5 inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-[13px] font-bold text-white"
              style={{ backgroundColor: 'var(--md-primary)' }}
            >
              <FilePlus2 className="h-4 w-4" />
              <span>Buat Pengaduan Sekarang</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 py-1">
          <div
            data-testid="transparency_matrix_table"
            className="overflow-hidden rounded-[18px] border shadow-xs"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderColor: 'var(--md-outline-variant)',
            }}
          >
            {/* Matrix Header Bar */}
            <div
              className="flex items-center justify-between px-3.5 py-2.5"
              style={{
                background:
                  'linear-gradient(90deg, color-mix(in srgb, var(--md-primary-container) 75%, transparent), color-mix(in srgb, var(--md-secondary-container) 55%, transparent))',
              }}
            >
              <div className="flex items-center gap-1.5">
                <Ticket
                  className="h-4 w-4"
                  style={{ color: 'var(--md-primary)' }}
                />
                <span
                  className="text-[11px] font-extrabold tracking-[0.6px]"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  TABEL MATRIKS KODE ADUAN
                </span>
              </div>
              <span
                className="rounded-[12px] px-2 py-0.5 text-[11px] font-bold"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--md-primary) 14%, transparent)',
                  color: 'var(--md-primary)',
                }}
              >
                {matrixItems.length} Kode
              </span>
            </div>

            <div
              className="border-t"
              style={{ borderColor: 'var(--md-outline-variant)' }}
            />

            {/* Matrix Grid Rows (2 Columns x N Rows) */}
            <div className="flex flex-col gap-2 p-2.5">
              {rows.map((rowPair, rowIndex) => {
                const selectedInThisRow = rowPair.findIndex(
                  (c) => c.ticketNumber === expandedTicketCode
                );
                const activeComplaint =
                  selectedInThisRow >= 0 ? rowPair[selectedInThisRow] : null;
                const activeAccent =
                  selectedInThisRow >= 0
                    ? matrixAccents[(rowIndex * 2 + selectedInThisRow) % matrixAccents.length]
                    : 'var(--md-primary)';

                return (
                  <React.Fragment key={rowIndex}>
                    <div className="grid grid-cols-2 gap-2">
                      {rowPair.map((complaint, colIndex) => {
                        const globalIndex = rowIndex * 2 + colIndex;
                        const accentColor =
                          matrixAccents[globalIndex % matrixAccents.length];
                        const isSelected =
                          expandedTicketCode === complaint.ticketNumber;
                        const CatIcon = getCategoryIcon(complaint.category);
                        return (
                          <button
                            key={complaint.ticketNumber}
                            type="button"
                            onClick={() =>
                              setExpandedTicketCode(
                                isSelected ? null : complaint.ticketNumber
                              )
                            }
                            data-testid={`matrix_cell_${complaint.ticketNumber}`}
                            className={`flex flex-col rounded-[12px] border p-2.5 text-left transition-all active:scale-95 ${
                              isSelected ? 'scale-[1.01] shadow-sm' : ''
                            }`}
                            style={{
                              backgroundColor: isSelected
                                ? `${accentColor}1C`
                                : 'color-mix(in srgb, var(--md-surface-variant) 35%, transparent)',
                              borderColor: isSelected
                                ? accentColor
                                : 'var(--md-outline-variant)',
                              borderWidth: isSelected ? '1.5px' : '1px',
                            }}
                          >
                            <div className="flex w-full items-center justify-between gap-1">
                              <span
                                className="rounded-[6px] px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                                style={{ backgroundColor: accentColor }}
                              >
                                #{globalIndex + 1}
                              </span>
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  isSelected ? 'rotate-180' : ''
                                }`}
                                style={{ color: accentColor }}
                              />
                            </div>
                            <div
                              className="mt-1.5 truncate text-[12px] font-extrabold"
                              style={{ color: 'var(--md-on-surface)' }}
                            >
                              {complaint.ticketNumber}
                            </div>
                            <div className="mt-1 flex items-center gap-1">
                              <CatIcon
                                className="h-3 w-3 shrink-0"
                                style={{ color: accentColor }}
                              />
                              <span
                                className="truncate text-[10px]"
                                style={{ color: 'var(--md-on-surface-variant)' }}
                              >
                                {complaint.category}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {activeComplaint && (
                      <div
                        data-testid={`complaint_detail_expanded_${activeComplaint.ticketNumber}`}
                        className="overflow-hidden rounded-[14px] border transition-all"
                        style={{
                          backgroundColor:
                            'color-mix(in srgb, var(--md-surface-variant) 45%, transparent)',
                          borderColor: activeAccent,
                        }}
                      >
                        <div
                          className="flex items-center justify-between px-3 py-2"
                          style={{ backgroundColor: `${activeAccent}22` }}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="rounded-[8px] px-2 py-1 text-[11px] font-extrabold text-white"
                              style={{ backgroundColor: activeAccent }}
                            >
                              {activeComplaint.ticketNumber}
                            </span>
                            <StatusBadge status={activeComplaint.status} />
                          </div>
                          <button
                            type="button"
                            onClick={() => setExpandedTicketCode(null)}
                            aria-label="Tutup detail"
                            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/5"
                          >
                            <X
                              className="h-4 w-4"
                              style={{ color: 'var(--md-on-surface-variant)' }}
                            />
                          </button>
                        </div>

                        <div className="p-3">
                          <div
                            className="text-[14px] font-bold"
                            style={{ color: 'var(--md-on-surface)' }}
                          >
                            {activeComplaint.title}
                          </div>
                          <p
                            className="mt-1 text-[12px] leading-[18px]"
                            style={{ color: 'var(--md-on-surface-variant)' }}
                          >
                            {activeComplaint.description}
                          </p>

                          {activeComplaint.officialResponse && (
                            <div
                              className="mt-2.5 rounded-[10px] border p-2.5"
                              style={{
                                backgroundColor: `${activeAccent}18`,
                                borderColor: `${activeAccent}40`,
                              }}
                            >
                              <div
                                className="text-[11px] font-bold"
                                style={{ color: activeAccent }}
                              >
                                Tanggapan RSUD:
                              </div>
                              <p
                                className="mt-0.5 line-clamp-3 text-[12px]"
                                style={{ color: 'var(--md-on-surface)' }}
                              >
                                {activeComplaint.officialResponse}
                              </p>
                            </div>
                          )}

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                              {React.createElement(
                                getCategoryIcon(activeComplaint.category),
                                {
                                  className: 'h-3.5 w-3.5',
                                  style: { color: activeAccent },
                                }
                              )}
                              <span
                                className="text-[11px]"
                                style={{ color: 'var(--md-on-surface-variant)' }}
                              >
                                {activeComplaint.category} • {activeComplaint.location}
                              </span>
                            </div>
                            <UrgencyBadge urgency={activeComplaint.urgency} />
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              onSelectComplaint(activeComplaint.ticketNumber);
                              onNavigate(AppScreen.COMPLAINT_DETAIL);
                            }}
                            data-testid={`btn_open_detail_${activeComplaint.ticketNumber}`}
                            className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-[10px] text-[12px] font-bold text-white"
                            style={{ backgroundColor: activeAccent }}
                          >
                            <span>Buka Lacak &amp; Diskusi Lengkap</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const QuickActionPill: React.FC<{
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  badgeColor: string;
  onClick: () => void;
}> = ({ icon: Icon, label, badgeColor, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex flex-col items-center rounded-[10px] p-1 transition-transform active:scale-90"
  >
    <div
      className="flex h-10 w-10 items-center justify-center rounded-full"
      style={{
        backgroundColor: `color-mix(in srgb, ${badgeColor} 14%, transparent)`,
      }}
    >
      <Icon className="h-5 w-5" style={{ color: badgeColor }} />
    </div>
    <span
      className="mt-1 text-[11px] font-bold"
      style={{ color: 'var(--md-on-surface)' }}
    >
      {label}
    </span>
  </button>
);
