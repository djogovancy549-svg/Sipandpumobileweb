import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  Headset,
  Home,
  Hospital,
  Hourglass,
  Info,
  Menu,
  MoreHorizontal,
  Pill,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Stethoscope,
  Truck,
  UserCircle,
  Wallet,
} from 'lucide-react';
import { AppScreen, UserProfile } from '../types/sipandu';
import { StatusColors } from '../theme/colorPalettes';

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className = '',
}) => {
  const lower = status.toLowerCase();
  let bg = StatusColors.urgentBg;
  let text = StatusColors.urgentText;
  let Icon = Info;

  if (lower.includes('menunggu')) {
    bg = StatusColors.pendingBg;
    text = StatusColors.pendingText;
    Icon = Hourglass;
  } else if (
    lower.includes('diproses') ||
    lower.includes('proses') ||
    lower.includes('diteruskan')
  ) {
    bg = StatusColors.inProgressBg;
    text = StatusColors.inProgressText;
    Icon = RefreshCw;
  } else if (lower.includes('selesai')) {
    bg = StatusColors.resolvedBg;
    text = StatusColors.resolvedText;
    Icon = CheckCircle2;
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[20px] px-2.5 py-1 text-[11px] font-bold leading-none ${className}`}
      style={{ backgroundColor: bg, color: text }}
    >
      <Icon className="h-[13px] w-[13px] shrink-0" />
      <span>{status}</span>
    </span>
  );
};

export const UrgencyBadge: React.FC<{ urgency: string; className?: string }> = ({
  urgency,
  className = '',
}) => {
  const lower = urgency.toLowerCase();
  let bg = '#E8F5E9';
  let text = '#2E7D32';
  let Icon = Info;

  if (lower.includes('darurat') || lower.includes('tinggi')) {
    bg = StatusColors.urgentBg;
    text = StatusColors.urgentText;
    Icon = AlertCircle;
  } else if (lower.includes('sedang')) {
    bg = StatusColors.pendingBg;
    text = StatusColors.pendingText;
    Icon = AlertTriangle;
  }

  const label = urgency.split('(')[0].trim();

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[8px] px-2 py-[3px] text-[11px] font-semibold leading-none ${className}`}
      style={{ backgroundColor: bg, color: text }}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
};

export function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower === 'fasilitas gedung') return Building2;
  if (lower === 'mobilisasi') return Truck;
  if (lower === 'pelayanan') return Headset;
  if (lower.includes('medis') || lower.includes('dokter')) return Stethoscope;
  if (lower.includes('perawat') || lower.includes('kesehatan')) return Hospital;
  if (lower.includes('farmasi') || lower.includes('obat')) return Pill;
  if (lower.includes('kasir') || lower.includes('biaya')) return Wallet;
  if (lower.includes('bpjs') || lower.includes('pendaftaran')) return ClipboardList;
  if (
    lower.includes('fasilitas') ||
    lower.includes('kebersihan') ||
    lower.includes('keamanan') ||
    lower.includes('parkir')
  ) {
    return Shield;
  }
  return MoreHorizontal;
}

interface AppTopHeaderProps {
  userProfile?: UserProfile;
  onOpenDrawer: () => void;
  onReturnToWelcome: () => void;
  onOpenProfile: () => void;
  onOpenSecurityCenter: () => void;
}

export const AppTopHeader: React.FC<AppTopHeaderProps> = ({
  userProfile,
  onOpenDrawer,
  onReturnToWelcome,
  onOpenProfile,
  onOpenSecurityCenter,
}) => {
  return (
    <header
      data-testid="app_top_bar"
      className="sticky top-0 z-30 flex h-16 w-full items-center justify-between px-2 shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
      style={{
        backgroundColor: 'var(--md-surface)',
        color: 'var(--md-on-surface)',
      }}
    >
      <div className="flex min-w-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenDrawer}
          aria-label="Buka Bilah Panel Samping"
          data-testid="btn_open_side_drawer"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 active:bg-black/10"
        >
          <Menu className="h-6 w-6" style={{ color: 'var(--md-on-surface)' }} />
        </button>

        <button
          type="button"
          onClick={onReturnToWelcome}
          className="flex min-w-0 items-center gap-2 rounded-xl px-1 py-1 text-left transition-opacity hover:opacity-85"
        >
          <div
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px]"
            style={{ backgroundColor: 'var(--md-primary-container)' }}
          >
            <Hospital className="h-5 w-5" style={{ color: 'var(--md-primary)' }} />
          </div>
          <div className="min-w-0">
            <div
              className="truncate text-[16px] font-bold leading-[20px]"
              style={{ color: 'var(--md-on-surface)' }}
            >
              e-Pengaduan RSUD
            </div>
            <div
              className="truncate text-[10px] font-medium leading-[13px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              RSUD Aeramo Nagekeo
            </div>
          </div>
        </button>
      </div>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={onReturnToWelcome}
          aria-label="Kembali ke Laman Depan"
          data-testid="btn_return_welcome"
          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-black/5"
        >
          <Home className="h-[22px] w-[22px]" style={{ color: 'var(--md-primary)' }} />
        </button>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Edit Profil Pasien"
          data-testid="btn_top_profile"
          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-black/5"
        >
          {userProfile?.avatarUrl ? (
            <img
              src={userProfile.avatarUrl}
              alt="Foto Profil"
              className="h-7 w-7 rounded-full object-cover ring-1 ring-[#0F766E]/40"
            />
          ) : (
            <UserCircle className="h-[22px] w-[22px] text-[#0F766E]" />
          )}
        </button>
        <button
          type="button"
          onClick={onOpenSecurityCenter}
          aria-label="Pusat Perlindungan Siber"
          data-testid="security_center_button"
          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-black/5"
        >
          <ShieldCheck className="h-[22px] w-[22px] text-[#059669]" />
        </button>
      </div>
    </header>
  );
};

interface AppBottomNavBarProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const BOTTOM_NAV_ITEMS: Array<{
  screen: AppScreen;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}> = [
  { screen: AppScreen.HOME, label: 'Beranda', icon: Home },
  { screen: AppScreen.DASHBOARD_EVALUASI, label: 'Evaluasi', icon: BarChart3 },
  { screen: AppScreen.CREATE_COMPLAINT, label: 'Lapor', icon: FilePlus2 },
  { screen: AppScreen.TRACK_TICKET, label: 'Lacak', icon: Search },
  { screen: AppScreen.MY_COMPLAINTS, label: 'Riwayat', icon: Archive },
];

export const AppBottomNavBar: React.FC<AppBottomNavBarProps> = ({
  currentScreen,
  onNavigate,
}) => {
  return (
    <nav
      data-testid="bottom_nav_bar"
      className="sticky bottom-0 z-30 w-full border-t px-2 py-2 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]"
      style={{
        backgroundColor: 'var(--md-surface)',
        borderColor: 'var(--md-outline-variant)',
      }}
    >
      <div className="mx-auto grid max-w-[840px] grid-cols-5 items-center gap-1">
        {BOTTOM_NAV_ITEMS.map(({ screen, label, icon: Icon }) => {
          const isSelected =
            currentScreen === screen ||
            (screen === AppScreen.TRACK_TICKET &&
              currentScreen === AppScreen.COMPLAINT_DETAIL);
          return (
            <button
              key={screen}
              type="button"
              onClick={() => onNavigate(screen)}
              className="flex flex-col items-center justify-center py-1 transition-transform active:scale-95"
            >
              <div
                className="flex h-8 w-16 items-center justify-center rounded-full transition-colors"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--md-primary-container)'
                    : 'transparent',
                }}
              >
                <Icon
                  className="h-[22px] w-[22px]"
                  style={{
                    color: isSelected
                      ? 'var(--md-primary)'
                      : 'var(--md-on-surface-variant)',
                  }}
                />
              </div>
              <span
                className="mt-0.5 truncate text-[10px] leading-tight"
                style={{
                  color: isSelected
                    ? 'var(--md-primary)'
                    : 'var(--md-on-surface-variant)',
                  fontWeight: isSelected ? 700 : 500,
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const ToastBanner: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 px-4">
      <div className="rounded-full bg-[#0F172A]/90 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg backdrop-blur-sm">
        {message}
      </div>
    </div>
  );
};
