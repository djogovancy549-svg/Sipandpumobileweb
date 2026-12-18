import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Fingerprint,
  RefreshCw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { SecurityAuditReport, SecurityCheckItem } from '../types/sipandu';

interface SecurityCenterDialogProps {
  auditReport: SecurityAuditReport;
  isScreenPrivacyEnabled: boolean;
  onToggleScreenPrivacy: (enabled: boolean) => void;
  onRefreshAudit: () => void;
  onDismiss: () => void;
}

export const SecurityCenterDialog: React.FC<SecurityCenterDialogProps> = ({
  auditReport,
  isScreenPrivacyEnabled,
  onToggleScreenPrivacy,
  onRefreshAudit,
  onDismiss,
}) => {
  const highScore = auditReport.overallScorePercent >= 80;

  return (
    <div
      data-testid="security_center_dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onDismiss}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[24px] p-6 shadow-2xl"
        style={{ backgroundColor: 'var(--md-surface)', color: 'var(--md-on-surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#DCFCE7]">
            <ShieldCheck className="h-[30px] w-[30px] text-[#15803D]" />
          </div>
          <h3 className="mt-2.5 text-[16px] font-bold">
            Pusat Perlindungan Siber
          </h3>
          <span
            className="mt-1.5 rounded-full px-3 py-1 text-[12px] font-bold"
            style={{
              backgroundColor: highScore ? '#DCFCE7' : '#FEF3C7',
              color: highScore ? '#166534' : '#92400E',
            }}
          >
            Skor Keamanan: {auditReport.overallScorePercent}%
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="mt-4 flex max-h-[420px] flex-col gap-2.5 overflow-y-auto pr-1">
          {/* Screen Privacy Toggle */}
          <div
            className="flex items-center justify-between gap-2 rounded-[12px] p-3"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--md-surface-variant) 55%, transparent)',
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Shield
                className="h-5 w-5 shrink-0"
                style={{ color: 'var(--md-primary)' }}
              />
              <div>
                <div className="text-[13px] font-bold">Kunci Anti-Screenshot</div>
                <div
                  className="text-[11px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Blokir tangkapan &amp; seleksi layar sensitif
                </div>
              </div>
            </div>
            <label className="relative inline-flex shrink-0 cursor-pointer items-center">
              <input
                type="checkbox"
                checked={isScreenPrivacyEnabled}
                onChange={(e) => onToggleScreenPrivacy(e.target.checked)}
                data-testid="switch_screen_privacy"
                className="peer sr-only"
              />
              <div
                className="h-7 w-12 rounded-full bg-slate-300 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
                style={{
                  backgroundColor: isScreenPrivacyEnabled ? 'var(--md-primary)' : undefined,
                }}
              />
            </label>
          </div>

          {/* Certificate / Transport Card */}
          <div
            className="flex items-center gap-2 rounded-[12px] p-2.5"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--md-surface-variant) 40%, transparent)',
            }}
          >
            <Fingerprint
              className="h-[18px] w-[18px] shrink-0"
              style={{ color: 'var(--md-primary)' }}
            />
            <div>
              <div className="text-[11px] font-bold">
                Integritas Sesi &amp; Sertifikat Web (TLS)
              </div>
              <div
                className="font-mono text-[10px]"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                {auditReport.certificateFingerprint}
              </div>
            </div>
          </div>

          <div className="mt-1 text-[13px] font-bold">Audit Proteksi Real-Time</div>

          {auditReport.checks.map((check) => (
            <SecurityCheckRow key={check.title} item={check} />
          ))}
        </div>

        {/* Footer Buttons */}
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onRefreshAudit}
            data-testid="btn_refresh_security_audit"
            className="inline-flex items-center gap-1 rounded-[10px] px-3 py-2 text-[13px] font-semibold hover:bg-black/5"
            style={{ color: 'var(--md-primary)' }}
          >
            <RefreshCw className="h-4 w-4" />
            <span>Audit Ulang</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            data-testid="btn_close_security_center"
            className="rounded-[12px] px-4 py-2 text-[13px] font-bold text-white"
            style={{ backgroundColor: 'var(--md-primary)' }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

const SecurityCheckRow: React.FC<{ item: SecurityCheckItem }> = ({ item }) => {
  const bg = item.isSecure ? '#F0FDF4' : '#FFFBEB';
  const accent = item.isSecure ? '#15803D' : '#B45309';

  return (
    <div className="rounded-[10px] p-2.5" style={{ backgroundColor: bg }}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {item.isSecure ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: accent }} />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: accent }} />
          )}
          <span className="text-[12px] font-bold text-[#0F172A]">{item.title}</span>
        </div>
        <span
          className="shrink-0 rounded-[6px] px-1.5 py-0.5 text-[10px] font-bold"
          style={{
            backgroundColor: `${accent}24`,
            color: accent,
          }}
        >
          {item.statusLabel}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-[#475569]">{item.detail}</p>
    </div>
  );
};
