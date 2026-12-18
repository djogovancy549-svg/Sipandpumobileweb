import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Copy,
  Hourglass,
  Lock,
  Paperclip,
  Search,
  Send,
  Shield,
  Zap,
} from 'lucide-react';
import {
  AppScreen,
  CreateFormState,
  SipanduPresets,
  UrgencyLevel,
  UrgencySlaDescription,
} from '../types/sipandu';
import { getCategoryIcon } from '../components/CommonComponents';

interface CreateComplaintScreenProps {
  formState: CreateFormState;
  onFormChange: (patch: Partial<CreateFormState>) => void;
  onSubmit: (onSuccess: (ticket: string, msg: string, aiReply: string | null) => void) => void;
  onNavigate: (screen: AppScreen) => void;
  onResetForm: () => void;
  cooldownRemainingMillis: number;
  onShowToast: (msg: string) => void;
}

export const CreateComplaintScreen: React.FC<CreateComplaintScreenProps> = ({
  formState,
  onFormChange,
  onSubmit,
  onNavigate,
  onResetForm,
  cooldownRemainingMillis,
  onShowToast,
}) => {
  const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [generatedTicketResult, setGeneratedTicketResult] = useState('');
  const [successMessageSnapshot, setSuccessMessageSnapshot] = useState(
    'Laporan berhasil dikirim ke Google Sheet!'
  );
  const [aiReplySnapshot, setAiReplySnapshot] = useState<string | null>(null);

  const isCooldownActive = cooldownRemainingMillis > 0;
  const cdTotalSeconds = Math.ceil(cooldownRemainingMillis / 1000);
  const cdHours = Math.floor(cdTotalSeconds / 3600);
  const cdMinutes = Math.floor((cdTotalSeconds % 3600) / 60);
  const cdSeconds = cdTotalSeconds % 60;
  const countdownClockText = `${String(cdHours).padStart(2, '0')}:${String(cdMinutes).padStart(
    2,
    '0'
  )}:${String(cdSeconds).padStart(2, '0')}`;

  const nextAvailableTimeText = useMemo(() => {
    if (!isCooldownActive) return '';
    const d = new Date(Date.now() + cooldownRemainingMillis);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${String(
      d.getHours()
    ).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} WIB`;
  }, [isCooldownActive, cooldownRemainingMillis]);

  const templatesForCategory = SipanduPresets.templateMasalah[formState.category] || [];

  const applyRoomToDescription = (newRoom: string) => {
    const currentDesc = formState.description;
    if (currentDesc.trim()) {
      const idx = currentDesc.indexOf(' di ruangan ');
      const baseText = idx >= 0 ? currentDesc.slice(0, idx) : currentDesc;
      onFormChange({ location: newRoom, description: `${baseText} di ruangan ${newRoom}` });
    } else {
      onFormChange({ location: newRoom });
    }
  };

  const categoryColors: Record<string, string> = {
    'Fasilitas Gedung': '#1D4ED8',
    Mobilisasi: '#0F766E',
    Pelayanan: '#6D28D9',
  };

  const urgencyLevels = [
    UrgencyLevel.RENDAH,
    UrgencyLevel.SEDANG,
    UrgencyLevel.DARURAT_TINGGI,
  ];

  const handleCopyTicket = () => {
    if (!generatedTicketResult) return;
    navigator.clipboard?.writeText(generatedTicketResult).catch(() => {});
    onShowToast('Nomor tiket disalin!');
  };

  return (
    <div
      data-testid="create_complaint_screen"
      className="mx-auto flex w-full max-w-[840px] flex-col gap-4 p-4 pb-9"
    >
      {/* Form Header Banner */}
      <div
        className="flex items-center gap-3 rounded-[16px] p-3.5"
        style={{ backgroundColor: 'var(--md-primary-container)' }}
      >
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--md-primary)' }}
        >
          <Shield className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2
            className="text-[16px] font-bold leading-snug"
            style={{ color: 'var(--md-on-primary-container)' }}
          >
            Formulir Pengaduan SIPANDU RSUD
          </h2>
          <p
            className="text-[12px] opacity-85"
            style={{ color: 'var(--md-on-primary-container)' }}
          >
            Laporan langsung terkirim ke Google Sheet RSUD Aeramo &amp; ditindaklanjuti oleh Tim UPM.
          </p>
        </div>
      </div>

      {/* Live 12-Hour Anti-Spam Cooldown Banner */}
      {isCooldownActive && (
        <div
          data-testid="cooldown_banner_12h"
          className="flex items-center gap-3 rounded-[16px] border p-3.5"
          style={{
            backgroundColor: 'var(--md-tertiary-container)',
            borderColor: 'color-mix(in srgb, var(--md-tertiary) 55%, transparent)',
          }}
        >
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor: 'var(--md-tertiary)',
              color: 'var(--md-on-tertiary)',
            }}
          >
            <Hourglass className="h-[22px] w-[22px]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-[14px] font-extrabold"
                style={{ color: 'var(--md-on-tertiary-container)' }}
              >
                Batas Jeda 12 Jam Aktif
              </span>
              <span
                className="rounded-[8px] px-2 py-0.5 text-[12px] font-extrabold"
                style={{
                  backgroundColor: 'var(--md-tertiary)',
                  color: 'var(--md-on-tertiary)',
                }}
              >
                {countdownClockText}
              </span>
            </div>
            <p
              className="mt-1 text-[12px] opacity-90"
              style={{ color: 'var(--md-on-tertiary-container)' }}
            >
              Anda baru saja mengirim pengaduan. Tunggu {cdHours} jam {cdMinutes} menit {cdSeconds}{' '}
              detik lagi untuk melapor kembali (Dapat melapor: {nextAvailableTimeText}).
            </p>
          </div>
        </div>
      )}

      {/* Section 1: Anonymous Mode & Reporter Identity */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="h-[18px] w-[18px]" style={{ color: 'var(--md-primary)' }} />
            <span className="text-[14px] font-bold">Mode Pengaduan Anonim</span>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={formState.isAnonymous}
              onChange={(e) => onFormChange({ isAnonymous: e.target.checked })}
              data-testid="switch_anonymous"
              className="peer sr-only"
            />
            <div
              className="h-7 w-12 rounded-full bg-slate-300 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
              style={{
                backgroundColor: formState.isAnonymous ? 'var(--md-primary)' : undefined,
              }}
            />
          </label>
        </div>

        <p
          className="mt-1 text-[12px]"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {formState.isAnonymous
            ? 'Identitas Anda tidak akan ditampilkan di Papan Transparansi.'
            : 'Nama boleh dikosongkan jika ingin melapor sebagai Anonim.'}
        </p>

        <div className="mt-3">
          {!formState.isAnonymous ? (
            <div className="flex flex-col gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--md-on-surface-variant)' }}>
                  Nama Anda (Boleh Anonim / Kosong)
                </label>
                <input
                  type="text"
                  value={formState.reporterName}
                  onChange={(e) => onFormChange({ reporterName: e.target.value })}
                  placeholder="Masukkan nama Anda (opsional)"
                  data-testid="input_reporter_name"
                  className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--md-primary)]"
                  style={{
                    backgroundColor: 'var(--md-surface)',
                    borderColor: 'var(--md-outline-variant)',
                    color: 'var(--md-on-surface)',
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--md-on-surface-variant)' }}>
                    No. HP (Opsional)
                  </label>
                  <input
                    type="tel"
                    value={formState.reporterPhone}
                    onChange={(e) => onFormChange({ reporterPhone: e.target.value })}
                    placeholder="08xxxxxxxxxx"
                    data-testid="input_reporter_phone"
                    className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--md-primary)]"
                    style={{
                      backgroundColor: 'var(--md-surface)',
                      borderColor: formState.errors.reporterPhone
                        ? 'var(--md-error)'
                        : 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  />
                  {formState.errors.reporterPhone && (
                    <p className="mt-1 text-[11px]" style={{ color: 'var(--md-error)' }}>
                      {formState.errors.reporterPhone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--md-on-surface-variant)' }}>
                    No. RM (Opsional)
                  </label>
                  <input
                    type="text"
                    value={formState.medicalRecordNumber}
                    onChange={(e) => onFormChange({ medicalRecordNumber: e.target.value })}
                    placeholder="No. Rekam Medis"
                    data-testid="input_medical_record"
                    className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--md-primary)]"
                    style={{
                      backgroundColor: 'var(--md-surface)',
                      borderColor: 'var(--md-outline-variant)',
                      color: 'var(--md-on-surface)',
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              className="rounded-[8px] p-2.5 text-[12px]"
              style={{
                backgroundColor: 'var(--md-surface-variant)',
                color: 'var(--md-on-surface-variant)',
              }}
            >
              Pengaduan akan dikirim sebagai &apos;Anonim&apos; ke Google Sheet RSUD Aeramo.
            </div>
          )}
        </div>
      </div>

      {/* Section 2: 3 Kategori Utama SIPANDU, Pintasan Masalah & Lokasi Ruangan */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <div className="text-[14px] font-bold">Pilih Kategori Pengaduan *</div>

        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {SipanduPresets.primaryCategories.map((catName) => {
            const isSelected = formState.category === catName;
            const accentColor = categoryColors[catName] || '#006874';
            const Icon = getCategoryIcon(catName);
            return (
              <button
                key={catName}
                type="button"
                onClick={() => onFormChange({ category: catName })}
                data-testid={`category_card_${catName}`}
                className="flex flex-col items-center rounded-[16px] px-1.5 py-3 transition-all"
                style={{
                  backgroundColor: isSelected ? `${accentColor}29` : `${accentColor}0F`,
                  border: `${isSelected ? '2px' : '1px'} solid ${
                    isSelected ? accentColor : 'var(--md-outline-variant)'
                  }`,
                }}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: `${accentColor}${isSelected ? '38' : '1A'}`,
                  }}
                >
                  <Icon
                    className="h-[22px] w-[22px]"
                    style={{ color: isSelected ? accentColor : `${accentColor}B3` }}
                  />
                </div>
                <span
                  className="mt-1.5 truncate text-center text-[11px]"
                  style={{
                    color: isSelected ? accentColor : 'var(--md-on-surface-variant)',
                    fontWeight: isSelected ? 800 : 600,
                  }}
                >
                  {catName.replace(' Gedung', '')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Pintasan Masalah Dropdown */}
        {templatesForCategory.length > 0 && (
          <div className="relative mt-3.5">
            <button
              type="button"
              onClick={() => setShowTemplateDropdown((v) => !v)}
              data-testid="btn_problem_shortcut"
              className="flex w-full items-center justify-between rounded-[14px] border px-3.5 py-3 text-left transition-colors"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--md-primary-container) 40%, transparent)',
                borderColor: 'color-mix(in srgb, var(--md-primary) 50%, transparent)',
              }}
            >
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 shrink-0 text-[#F59E0B]" />
                <span
                  className="text-[12px] font-bold"
                  style={{ color: 'var(--md-primary)' }}
                >
                  Pilih Pintasan Masalah ({formState.category})...
                </span>
              </div>
              <ChevronDown
                className={`h-5 w-5 transition-transform ${
                  showTemplateDropdown ? 'rotate-180' : ''
                }`}
                style={{ color: 'var(--md-primary)' }}
              />
            </button>

            {showTemplateDropdown && (
              <div
                className="absolute left-0 right-0 z-20 mt-1.5 max-h-64 overflow-y-auto rounded-[14px] border py-1 shadow-xl"
                style={{
                  backgroundColor: 'var(--md-surface)',
                  borderColor: 'var(--md-outline-variant)',
                }}
              >
                {templatesForCategory.map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => {
                      setShowTemplateDropdown(false);
                      if (template !== 'Lainnya...') {
                        const roomSuffix = formState.location.trim()
                          ? ` di ruangan ${formState.location}`
                          : '';
                        const newText = `${template}${roomSuffix}`;
                        const combinedDesc = !formState.description.trim()
                          ? newText
                          : `${formState.description}\n${newText}`;
                        onFormChange({ description: combinedDesc });
                      }
                    }}
                    className="block w-full px-4 py-2.5 text-left text-[12px] font-medium transition-colors hover:bg-black/5"
                    style={{ color: 'var(--md-on-surface)' }}
                  >
                    {template}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Lokasi Unit / Ruangan RS */}
        <div className="mt-3.5">
          <div className="text-[14px] font-bold">Lokasi Unit / Ruangan RS *</div>
          <input
            type="text"
            value={formState.location}
            onChange={(e) => onFormChange({ location: e.target.value })}
            placeholder="Pilih atau ketik ruangan (Contoh: Bangsal Anggrek)"
            data-testid="input_location"
            className="mt-1.5 w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
            style={{
              backgroundColor: 'var(--md-surface)',
              borderColor: 'var(--md-outline-variant)',
              color: 'var(--md-on-surface)',
            }}
          />

          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {SipanduPresets.ruanganList.map((loc) => {
              const isSelected = formState.location === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => applyRoomToDescription(loc)}
                  className="shrink-0 rounded-[14px] px-3 py-2 text-[11px] transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--md-primary)'
                      : 'color-mix(in srgb, var(--md-surface-variant) 60%, transparent)',
                    color: isSelected ? '#FFFFFF' : 'var(--md-on-surface-variant)',
                    fontWeight: isSelected ? 700 : 500,
                  }}
                >
                  {loc}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 3: Judul (Opsional) & Kronologi Detail */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <div className="text-[14px] font-bold">Uraian Pengaduan &amp; Detail Keluhan *</div>

        <div className="mt-2 flex flex-col gap-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--md-on-surface-variant)' }}>
              Judul Ringkas (Opsional)
            </label>
            <input
              type="text"
              value={formState.title}
              onChange={(e) => onFormChange({ title: e.target.value })}
              placeholder="Otomatis terisi dari detail jika dikosongkan"
              data-testid="input_complaint_title"
              className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
              style={{
                backgroundColor: 'var(--md-surface)',
                borderColor: 'var(--md-outline-variant)',
                color: 'var(--md-on-surface)',
              }}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--md-on-surface-variant)' }}>
              Pesan / Detail Laporan *
            </label>
            <textarea
              rows={4}
              value={formState.description}
              onChange={(e) => onFormChange({ description: e.target.value })}
              placeholder="Ketikkan keluhan atau pilih pintasan masalah di atas..."
              data-testid="input_complaint_description"
              className="w-full rounded-[12px] border px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
              style={{
                backgroundColor: 'var(--md-surface)',
                borderColor: formState.errors.description
                  ? 'var(--md-error)'
                  : 'var(--md-outline-variant)',
                color: 'var(--md-on-surface)',
              }}
            />
            <p
              className="mt-1 text-[11px]"
              style={{
                color: formState.errors.description
                  ? 'var(--md-error)'
                  : 'var(--md-on-surface-variant)',
              }}
            >
              {formState.errors.description ||
                `${formState.description.length} karakter (minimal 5)`}
            </p>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold" style={{ color: 'var(--md-on-surface-variant)' }}>
              Keterangan Tambahan (Opsional)
            </label>
            <div className="relative">
              <Paperclip
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--md-on-surface-variant)' }}
              />
              <input
                type="text"
                value={formState.evidenceNote}
                onChange={(e) => onFormChange({ evidenceNote: e.target.value })}
                placeholder="Contoh: Nomor kamar / jam kejadian"
                className="w-full rounded-[12px] border py-2.5 pl-10 pr-3.5 text-[14px] outline-none focus:border-[var(--md-primary)]"
                style={{
                  backgroundColor: 'var(--md-surface)',
                  borderColor: 'var(--md-outline-variant)',
                  color: 'var(--md-on-surface)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Tingkat Urgensi */}
      <div
        className="rounded-[16px] p-4 shadow-sm"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        <div className="text-[14px] font-bold">Tingkat Urgensi &amp; Prioritas</div>
        <div className="mt-2 flex flex-col gap-1.5">
          {urgencyLevels.map((level) => {
            const isSelected = formState.urgency === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => onFormChange({ urgency: level })}
                className="flex w-full items-center gap-3 rounded-[10px] p-2 text-left transition-colors"
                style={{
                  backgroundColor: isSelected
                    ? 'color-mix(in srgb, var(--md-primary-container) 35%, transparent)'
                    : 'transparent',
                }}
              >
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2"
                  style={{
                    borderColor: isSelected
                      ? 'var(--md-primary)'
                      : 'var(--md-on-surface-variant)',
                  }}
                >
                  {isSelected && (
                    <div
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--md-primary)' }}
                    />
                  )}
                </div>
                <div>
                  <div className="text-[14px] font-semibold">{level}</div>
                  <div
                    className="text-[11px]"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    {UrgencySlaDescription[level]}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Error Banner */}
      {formState.submitError && (
        <div
          className="flex items-center gap-2.5 rounded-[14px] p-3.5"
          style={{
            backgroundColor: 'var(--md-error-container)',
            color: 'var(--md-on-error-container)',
          }}
        >
          <AlertCircle className="h-5 w-5 shrink-0" style={{ color: 'var(--md-error)' }} />
          <span className="text-[12px] font-medium">{formState.submitError}</span>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="button"
        disabled={formState.isSubmitting || isCooldownActive}
        onClick={() => {
          onSubmit((newTicket, msg, aiReply) => {
            setGeneratedTicketResult(newTicket);
            setSuccessMessageSnapshot(msg || 'Laporan berhasil masuk ke Google Sheet!');
            setAiReplySnapshot(aiReply);
            setShowSuccessDialog(true);
          });
        }}
        data-testid="submit_complaint_button"
        className="flex h-[54px] w-full items-center justify-center gap-2.5 rounded-[14px] text-[14px] font-bold text-white shadow-md transition-opacity disabled:opacity-55"
        style={{ backgroundColor: 'var(--md-primary)' }}
      >
        {formState.isSubmitting ? (
          <>
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            <span>Mengirim ke Google Sheet...</span>
          </>
        ) : isCooldownActive ? (
          <>
            <Hourglass className="h-[18px] w-[18px]" />
            <span>JEDA 12 JAM AKTIF ({countdownClockText})</span>
          </>
        ) : (
          <>
            <Send className="h-[18px] w-[18px]" />
            <span>KIRIM LAPORAN KE RSUD</span>
          </>
        )}
      </button>

      {/* Success Submission Dialog */}
      {showSuccessDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            className="w-full max-w-md rounded-[24px] p-6 shadow-2xl"
            style={{ backgroundColor: 'var(--md-surface)', color: 'var(--md-on-surface)' }}
          >
            <div className="flex flex-col items-center text-center">
              <CheckCircle2 className="h-12 w-12 text-[#2E7D32]" />
              <h3 className="mt-3 text-[16px] font-bold">
                Laporan Terkirim ke Google Sheet!
              </h3>
            </div>

            <p className="mt-3 text-[12px]" style={{ color: 'var(--md-on-surface-variant)' }}>
              {formState.submitSuccessMessage || successMessageSnapshot}
            </p>

            {(formState.aiReply || aiReplySnapshot) && (
              <div className="mt-2.5 rounded-[10px] bg-[#E0F2F1] p-2.5 text-[12px] text-[#004D40]">
                {formState.aiReply || aiReplySnapshot}
              </div>
            )}

            <div
              className="mt-3 flex items-center justify-between rounded-[10px] p-3"
              style={{ backgroundColor: 'var(--md-primary-container)' }}
            >
              <span
                className="text-[16px] font-bold"
                style={{ color: 'var(--md-on-primary-container)' }}
              >
                {generatedTicketResult}
              </span>
              <button
                type="button"
                onClick={handleCopyTicket}
                aria-label="Salin Tiket"
                className="rounded-lg p-1.5 hover:bg-black/10"
              >
                <Copy className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessDialog(false);
                  onResetForm();
                  onNavigate(AppScreen.HOME);
                }}
                className="rounded-[10px] px-3 py-2 text-[13px] font-semibold"
                style={{ color: 'var(--md-primary)' }}
              >
                Kembali ke Beranda
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSuccessDialog(false);
                  onResetForm();
                  onNavigate(AppScreen.MY_COMPLAINTS);
                }}
                data-testid="dialog_track_ticket_button"
                className="inline-flex items-center gap-1.5 rounded-[12px] px-4 py-2.5 text-[13px] font-bold text-white"
                style={{ backgroundColor: 'var(--md-primary)' }}
              >
                <Search className="h-4 w-4" />
                <span>Lihat Riwayat Saya</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
