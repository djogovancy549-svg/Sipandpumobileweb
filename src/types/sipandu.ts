export enum AppScreen {
  WELCOME = 'WELCOME',
  HOME = 'HOME',
  CREATE_COMPLAINT = 'CREATE_COMPLAINT',
  TRACK_TICKET = 'TRACK_TICKET',
  MY_COMPLAINTS = 'MY_COMPLAINTS',
  DASHBOARD_EVALUASI = 'DASHBOARD_EVALUASI',
  HOSPITAL_INFO = 'HOSPITAL_INFO',
  COMPLAINT_DETAIL = 'COMPLAINT_DETAIL',
  EDIT_PROFILE = 'EDIT_PROFILE',
}

export enum ComplaintStatus {
  MENUNGGU_VERIFIKASI = 'Menunggu Verifikasi',
  SEDANG_DIPROSES = 'Sedang Diproses',
  DITERUSKAN_KE_UNIT = 'Diteruskan ke Unit',
  SELESAI = 'Selesai Ditindaklanjuti',
  DITOLAK = 'Tidak Memenuhi Kriteria',
}

export enum UrgencyLevel {
  RENDAH = 'Rendah (Saran/Kritik)',
  SEDANG = 'Sedang (Kendala Layanan)',
  DARURAT_TINGGI = 'Darurat / Tinggi (Keselamatan Pasien)',
}

export const UrgencySlaDescription: Record<UrgencyLevel, string> = {
  [UrgencyLevel.RENDAH]: 'Respon maksimal 7 hari kerja',
  [UrgencyLevel.SEDANG]: 'Respon maksimal 3 hari kerja',
  [UrgencyLevel.DARURAT_TINGGI]: 'Respon maksimal 1x24 jam',
};

export const SipanduPresets = {
  VIDEO_PANDUAN_URL: 'https://videopengaduan.pages.dev',
  primaryCategories: ['Fasilitas Gedung', 'Mobilisasi', 'Pelayanan'] as const,
  ruanganList: [
    'IGD',
    'Poliklinik Rawat Jalan',
    'Klinik Fisioterapi',
    'Apotek',
    'Pendaftaran',
    'Radiologi',
    'Laboratorium',
    'Bangsal Anggrek',
    'Bangsal Cemara',
    'Bangsal Flamboyan',
    'Bangsal Asoka',
    'Kamar bersalin',
    'Ruangan Bayi',
    'ICU',
  ] as const,
  templateMasalah: {
    'Fasilitas Gedung': [
      'Ruangan kotor / kamar mandi bau / seprai tidak ganti',
      'AC tidak dingin / terlalu dingin, lampu mati',
      'Kebisingan dari pasien lain, TV, lorong',
      'Makanan RS tidak enak / porsi kecil / telat datang',
      'Parkir susah dan mahal, lift lama',
      'Lainnya...',
    ],
    Pelayanan: [
      'Antrian panjang di pendaftaran, kasir, farmasi',
      'Sistem ruwet/ribet BPJS vs umum, syarat tidak jelas',
      'Petugas kurang ramah / jutek / tidak informatif',
      'Data pasien salah / kartu berulang kali diminta',
      'Lama verifikasi BPJS dan sering ditolak',
      'Dokter datang terlambat / tidak sesuai jadwal praktek',
      'Dokter terburu-buru, kurang menjelaskan diagnosa & obat',
      'Susah dapat info kondisi pasien dari dokter',
      'Ganti-ganti dokter jaga, tidak ada kesinambungan',
      'Kesalahan diagnosa atau tindakan medis',
      'Perawat lama respon saat pasien pencet bel',
      'Sikap kurang empati / galak ke pasien & keluarga',
      'Infus lepas/telat ganti tidak langsung ditangani',
      'Kurang komunikasi saat ganti shift',
      'Obat kosong / disuruh beli di luar',
      'Antrian farmasi lama banget 1-2 jam',
      'Hasil lab/radiologi lama keluar',
      'Biaya tidak transparan, ada biaya tersembunyi',
      'Tagihan membengkak tidak sesuai estimasi awal',
      'Susah klaim asuransi/BPJS dipersulit',
      'Perbedaan tarif antara yang dijelaskan awal vs di akhir',
      'Lama ditangani saat kondisi gawat di IGD',
      'IGD penuh, pasien di lorong',
      'Alat kurang lengkap / harus rujuk',
      'Lainnya...',
    ],
    Mobilisasi: [
      'Respon Ambulans rujukan lama',
      'Layanan Bahagia Kita kurang responsif',
      'Driver tidak komunikatif / Ugal-ugalan',
      'Lainnya...',
    ],
  } as Record<string, string[]>,
};

export interface ComplaintEntity {
  ticketNumber: string;
  reporterName: string;
  category: string;
  title: string;
  description: string;
  responseType: string;
  officialResponse: string;
  timeStamp: number;
  bulanTahun: string;
  isArchived: boolean;
  location: string;
  urgency: string;
  incidentDate: string;
  incidentTime: string;
  reporterPhone: string;
  reporterEmail: string;
  medicalRecordNumber: string;
  isAnonymous: boolean;
  evidenceNote: string;
  status: string;
  assignedUnit: string;
  rating: number;
  feedbackReview: string;
  createdAt: number;
  updatedAt: number;
}

export interface DiscussionEntity {
  id: number;
  ticketNumber: string;
  senderName: string;
  isHospitalStaff: boolean;
  message: string;
  timestamp: number;
}

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  nik: string;
  noBpjs: string;
  address: string;
  gender: string;
  bloodType: string;
  avatarColorHex: number;
  avatarUrl?: string;
}

export enum AppThemeMode {
  SYSTEM = 'SYSTEM',
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export enum ColorPaletteStyle {
  MEDICAL_TEAL = 'MEDICAL_TEAL',
  ROYAL_BLUE = 'ROYAL_BLUE',
  EMERALD_GREEN = 'EMERALD_GREEN',
  SUNSET_ORANGE = 'SUNSET_ORANGE',
  PURPLE_VIOLET = 'PURPLE_VIOLET',
}

export const AppThemeModeDisplay: Record<AppThemeMode, string> = {
  [AppThemeMode.SYSTEM]: 'Ikuti Sistem',
  [AppThemeMode.LIGHT]: 'Mode Terang',
  [AppThemeMode.DARK]: 'Mode Gelap',
};

export const ColorPaletteMeta: Record<
  ColorPaletteStyle,
  { displayName: string; primaryColorHex: string }
> = {
  [ColorPaletteStyle.MEDICAL_TEAL]: {
    displayName: 'Medical Teal (Default)',
    primaryColorHex: '#006874',
  },
  [ColorPaletteStyle.ROYAL_BLUE]: {
    displayName: 'Royal Blue (Kemenkes)',
    primaryColorHex: '#1D4ED8',
  },
  [ColorPaletteStyle.EMERALD_GREEN]: {
    displayName: 'Emerald Green (Kesehatan)',
    primaryColorHex: '#059669',
  },
  [ColorPaletteStyle.SUNSET_ORANGE]: {
    displayName: 'Sunset Orange (Dinamis)',
    primaryColorHex: '#EA580C',
  },
  [ColorPaletteStyle.PURPLE_VIOLET]: {
    displayName: 'Purple Violet (Modern)',
    primaryColorHex: '#7C3AED',
  },
};

export interface DashboardStats {
  total: number;
  bulanan: Record<string, number>;
  triwulan: Record<string, number>;
  tahunan: Record<string, number>;
  kategori: Record<string, number>;
  bulanTertinggi: string;
  triwulanTertinggi: string;
}

export interface PivotRow {
  kategori: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  total: number;
}

export interface SecurityCheckItem {
  title: string;
  statusLabel: string;
  isSecure: boolean;
  detail: string;
}

export interface SecurityAuditReport {
  checks: SecurityCheckItem[];
  certificateFingerprint: string;
  isRootSuspected: boolean;
  isDebuggerAttached: boolean;
  overallScorePercent: number;
}

export interface CreateFormState {
  title: string;
  category: string;
  location: string;
  urgency: string;
  incidentDate: string;
  incidentTime: string;
  reporterName: string;
  reporterPhone: string;
  reporterEmail: string;
  medicalRecordNumber: string;
  isAnonymous: boolean;
  description: string;
  evidenceNote: string;
  errors: Record<string, string>;
  isSubmitting: boolean;
  submitError: string | null;
  submitSuccessMessage: string | null;
  aiReply: string | null;
  createdTicket: string | null;
}
