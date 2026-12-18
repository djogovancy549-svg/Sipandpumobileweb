import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  PlayCircle,
  Shield,
  Users,
  Verified,
} from 'lucide-react';
import { SipanduPresets } from '../types/sipandu';
import { SecurityGuard } from '../utils/securityGuard';

interface HospitalInfoScreenProps {
  onOpenSecurityCenter: () => void;
  onShowToast: (msg: string) => void;
}

export const HospitalInfoScreen: React.FC<HospitalInfoScreenProps> = ({
  onOpenSecurityCenter,
  onShowToast,
}) => {
  const launchSafeExternal = (url: string) => {
    const check = SecurityGuard.validateExternalUrl(url);
    if (!check.ok) {
      onShowToast(check.error);
      return;
    }
    if (check.url.startsWith('tel:') || check.url.startsWith('mailto:')) {
      window.location.href = check.url;
    } else {
      window.open(check.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      data-testid="hospital_info_screen"
      className="mx-auto flex w-full max-w-[840px] flex-col gap-4 p-4 pb-8"
    >
      {/* Hospital Maklumat Banner */}
      <div
        className="overflow-hidden rounded-[16px] shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <img
          src="/assets/drawable/img_feedback_guide.jpg"
          alt="Pedoman Pasien RSUD"
          className="h-40 w-full object-cover"
        />
        <div className="p-4">
          <div className="flex items-center gap-2">
            <Verified
              className="h-5 w-5 shrink-0"
              style={{ color: 'var(--md-primary)' }}
            />
            <h2
              className="text-[16px] font-bold"
              style={{ color: 'var(--md-primary)' }}
            >
              Maklumat Pelayanan Pengaduan RSUD
            </h2>
          </div>
          <p
            className="mt-1.5 text-[12px] italic leading-relaxed"
            style={{ color: 'var(--md-on-surface)' }}
          >
            &ldquo;Dengan ini, kami pimpinan dan segenap pegawai Rumah Sakit Umum Daerah berjanji
            memberikan pelayanan pengaduan yang transparan, profesional, ramah, dan bebas dari
            pungutan liar demi keselamatan serta kepuasan pasien.&rdquo;
          </p>
          <p
            className="mt-1.5 text-[11px] font-bold"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            - Direktur &amp; Manajemen Mutu RSUD
          </p>
        </div>
      </div>

      {/* Standar Waktu Penanganan (SLA) */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <h3 className="text-[14px] font-bold">Standar Waktu Penanganan (SLA)</h3>
        <p
          className="text-[12px]"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Klasifikasi respon berdasarkan tingkat urgensi aduan
        </p>

        <div className="mt-3 flex flex-col gap-2">
          <SlaRow
            color="#C62828"
            title="Grading Merah (Darurat / Kritis)"
            description="Terkait keselamatan pasien, ancaman nyawa, atau insiden medis darurat."
            time="Maksimal 1 x 24 Jam"
          />
          <SlaRow
            color="#F57C00"
            title="Grading Kuning (Sedang / Tinggi)"
            description="Kendala layanan obat, jadwal dokter, pendaftaran BPJS, atau sarana utama."
            time="Maksimal 3 Hari Kerja"
          />
          <SlaRow
            color="#2E7D32"
            title="Grading Hijau (Rendah)"
            description="Saran perbaikan, kritik minor, atau masukan kebersihan umum."
            time="Maksimal 7 Hari Kerja"
          />
        </div>
      </div>

      {/* Kanal Layanan Pengaduan Resmi */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <h3 className="text-[14px] font-bold">Kanal Pengaduan &amp; Layanan Resmi</h3>
        <div className="mt-3 flex flex-col gap-2">
          <ContactItem
            icon={Phone}
            title="Hotline Darurat IGD 24 Jam"
            subtitle="Telepon: 119 / (021) 8899-7711"
            onClick={() => launchSafeExternal('tel:119')}
          />
          <ContactItem
            icon={Globe}
            title="WhatsApp Humas & UPM RSUD"
            subtitle="Chat: 0812-3456-7890 (Hari Kerja)"
            onClick={() => launchSafeExternal('https://wa.me/6281234567890')}
          />
          <ContactItem
            icon={Mail}
            title="Email Resmi Pengaduan"
            subtitle="pengaduan@rsud-sehat.go.id"
            onClick={() => launchSafeExternal('mailto:pengaduan@rsud-sehat.go.id')}
          />
          <ContactItem
            icon={Globe}
            title="Portal Nasional SP4N-LAPOR!"
            subtitle="https://www.lapor.go.id"
            onClick={() => launchSafeExternal('https://www.lapor.go.id')}
          />
          <ContactItem
            icon={PlayCircle}
            title="Video Panduan Pengaduan SIPANDU"
            subtitle="https://videopengaduan.pages.dev"
            onClick={() => launchSafeExternal(SipanduPresets.VIDEO_PANDUAN_URL)}
          />
          <ContactItem
            icon={Shield}
            title="Pusat Perlindungan Siber & Privasi"
            subtitle="Audit HTTPS, Anti-Injeksi, Keamanan Sesi & Mode Privasi"
            onClick={onOpenSecurityCenter}
          />
        </div>
      </div>

      {/* Lokasi & Jam Operasional UPM */}
      <div
        className="rounded-[16px] p-4"
        style={{ backgroundColor: 'var(--md-surface-variant)' }}
      >
        <div className="flex items-center gap-2">
          <MapPin
            className="h-[18px] w-[18px] shrink-0"
            style={{ color: 'var(--md-primary)' }}
          />
          <span className="text-[14px] font-bold">
            Unit Pengaduan Masyarakat (UPM) Tatap Muka
          </span>
        </div>
        <p className="mt-1.5 text-[12px]">
          Lokasi: Gedung A Utama Lantai 1 (Samping Loket Informasi &amp; BPJS)
        </p>
        <p className="mt-1 text-[12px]">
          Jam Layanan Tatap Muka: Senin - Jumat (08.00 - 15.00 WIB)
        </p>
        <p
          className="mt-0.5 text-[11px] font-bold"
          style={{ color: 'var(--md-primary)' }}
        >
          Layanan Aplikasi e-Pengaduan &amp; IGD: 24 Jam Setiap Hari
        </p>
      </div>

      {/* FAQ Section */}
      <div>
        <h3 className="mb-2 text-[14px] font-bold">
          Pertanyaan Sering Diajukan (FAQ)
        </h3>
        <div className="flex flex-col gap-1.5">
          <FaqAccordionItem
            question="Apakah identitas saya aman saat menyampaikan keluhan?"
            answer="Sangat aman. RSUD menjunjung tinggi kerahasiaan identitas pelapor. Anda juga dapat memilih 'Mode Pengaduan Anonim' sehingga nama Anda tidak ditampilkan kepada petugas operasional yang dilaporkan."
          />
          <FaqAccordionItem
            question="Apakah pengaduan pasien BPJS dilayani sama dengan pasien umum?"
            answer="Tentu saja. Semua pasien RSUD (BPJS Kesehatan, Asuransi, maupun Umum) memiliki hak yang sama atas pelayanan medis yang bermutu. Segala kendala antrean, penolakan kuota, atau obat BPJS akan ditindaklanjuti secara tegas."
          />
          <FaqAccordionItem
            question="Bagaimana jika tanggapan dari RSUD belum memuaskan saya?"
            answer="Anda dapat terus berinteraksi melalui fitur Ruang Diskusi di tiket Anda. Jika diperlukan, aduan dapat diekskalasi langsung ke Tim Kendali Mutu Direksi atau melalui kanal Ombudsman dan SP4N-LAPOR!."
          />
        </div>
      </div>
    </div>
  );
};

const SlaRow: React.FC<{
  color: string;
  title: string;
  description: string;
  time: string;
}> = ({ color, title, description, time }) => (
  <div
    className="flex items-center gap-2.5 rounded-[10px] p-2.5"
    style={{ backgroundColor: `${color}14` }}
  >
    <span
      className="h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
    />
    <div className="min-w-0 flex-1">
      <div className="text-[12px] font-bold" style={{ color }}>
        {title}
      </div>
      <div
        className="text-[11px]"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        {description}
      </div>
    </div>
    <span
      className="shrink-0 rounded-[6px] px-1.5 py-0.5 text-[9px] font-bold text-white"
      style={{ backgroundColor: color }}
    >
      {time}
    </span>
  </div>
);

const ContactItem: React.FC<{
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  subtitle: string;
  onClick: () => void;
}> = ({ icon: Icon, title, subtitle, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex w-full items-center gap-2.5 rounded-[10px] p-2.5 text-left transition-opacity hover:opacity-85"
    style={{
      backgroundColor: 'color-mix(in srgb, var(--md-surface-variant) 60%, transparent)',
    }}
  >
    <div
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
      style={{ backgroundColor: 'var(--md-primary-container)' }}
    >
      <Icon className="h-[18px] w-[18px]" style={{ color: 'var(--md-primary)' }} />
    </div>
    <div className="min-w-0 flex-1">
      <div className="text-[14px] font-semibold">{title}</div>
      <div
        className="truncate text-[11px]"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        {subtitle}
      </div>
    </div>
  </button>
);

const FaqAccordionItem: React.FC<{ question: string; answer: string }> = ({
  question,
  answer,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setIsExpanded((v) => !v)}
      className="w-full rounded-[12px] p-3 text-left shadow-xs transition-colors"
      style={{ backgroundColor: 'var(--md-surface)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <HelpCircle
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--md-primary)' }}
          />
          <span className="text-[12px] font-semibold">{question}</span>
        </div>
        {isExpanded ? (
          <ChevronUp
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--md-on-surface-variant)' }}
          />
        ) : (
          <ChevronDown
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--md-on-surface-variant)' }}
          />
        )}
      </div>
      {isExpanded && (
        <p
          className="mt-2 text-[12px]"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {answer}
        </p>
      )}
    </button>
  );
};
