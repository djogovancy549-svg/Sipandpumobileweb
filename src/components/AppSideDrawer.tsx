import React from 'react';
import {
  ArrowRight,
  BarChart3,
  FilePlus2,
  Home,
  Hospital,
  Info,
  Lock,
  Palette,
  Pencil,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AppScreen, UserProfile } from '../types/sipandu';

interface AppSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentScreen: AppScreen;
  userProfile: UserProfile;
  userComplaintCount: number;
  onNavigate: (screen: AppScreen) => void;
  onOpenEditProfile: () => void;
  onOpenSecurityCenter: () => void;
  onOpenThemeSettings: () => void;
}

export const AppSideDrawer: React.FC<AppSideDrawerProps> = ({
  isOpen,
  onClose,
  currentScreen,
  userProfile,
  userComplaintCount,
  onNavigate,
  onOpenEditProfile,
  onOpenSecurityCenter,
  onOpenThemeSettings,
}) => {
  if (!isOpen) return null;

  const initial = userProfile.fullName.trim().charAt(0).toUpperCase() || 'P';

  const menuItems = [
    {
      screen: AppScreen.WELCOME,
      title: 'Laman Depan / Sambutan',
      subtitle: 'Kembali ke laman depan beranimasi',
      icon: Home,
      badge: null as string | null,
    },
    {
      screen: AppScreen.HOME,
      title: 'Beranda Layanan',
      subtitle: 'Grid 8 menu super app & pelacak',
      icon: Hospital,
      badge: null as string | null,
    },
    {
      screen: AppScreen.MY_COMPLAINTS,
      title: 'Riwayat Pengaduan Saya',
      subtitle: 'Arsip khusus pengaduan milik Anda',
      icon: Lock,
      badge: userComplaintCount > 0 ? String(userComplaintCount) : null,
    },
    {
      screen: AppScreen.CREATE_COMPLAINT,
      title: 'Buat Pengaduan Baru',
      subtitle: 'Sampaikan aspirasi / keluhan resmi',
      icon: FilePlus2,
      badge: null as string | null,
    },
    {
      screen: AppScreen.TRACK_TICKET,
      title: 'Lacak Tiket Aduan',
      subtitle: 'Cek respon & balasan petugas',
      icon: Search,
      badge: null as string | null,
    },
    {
      screen: AppScreen.DASHBOARD_EVALUASI,
      title: 'Dashboard Evaluasi',
      subtitle: 'Grafik analitik & sinkron sheet',
      icon: BarChart3,
      badge: null as string | null,
    },
    {
      screen: AppScreen.HOSPITAL_INFO,
      title: 'Maklumat & Info RSUD',
      subtitle: 'Standar pelayanan & kontak darurat',
      icon: Info,
      badge: null as string | null,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Sheet (320dp matching Android ModalDrawerSheet) */}
      <aside
        data-testid="app_side_drawer"
        className="relative z-10 flex h-full w-[320px] max-w-[85vw] flex-col overflow-y-auto shadow-2xl"
        style={{ backgroundColor: 'var(--md-surface)' }}
      >
        {/* 1. Hospital Brand & Header */}
        <div
          className="px-5 py-6"
          style={{
            background: 'linear-gradient(180deg, #0F766E 0%, #0D9488 100%)',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/20">
                <Hospital className="h-[22px] w-[22px] text-white" />
              </div>
              <div>
                <div className="text-[16px] font-extrabold leading-tight text-white">
                  RSUD AERAMO
                </div>
                <div className="text-[11px] font-medium text-[#CCFBF1]">
                  Kabupaten Nagekeo
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Menu"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-[18px]">
            <button
              type="button"
              onClick={onOpenEditProfile}
              data-testid="btn_drawer_profile_card"
              className="flex w-full items-center gap-3 rounded-[16px] bg-white p-3 text-left shadow-sm transition-transform active:scale-[0.98]"
            >
              <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#CCFBF1] text-[16px] font-extrabold text-[#0F766E]">
                {userProfile.avatarUrl ? (
                  <img
                    src={userProfile.avatarUrl}
                    alt="Foto Profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-bold text-[#0F172A]">
                  {userProfile.fullName.trim() || 'Pasien / Pengguna'}
                </div>
                <div className="truncate text-[11px] text-[#64748B]">
                  {userProfile.phone.trim() ||
                    userProfile.email.trim() ||
                    'Ketuk untuk lengkapi data diri'}
                </div>
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9]">
                <Pencil className="h-4 w-4 text-[#0F766E]" />
              </div>
            </button>
          </div>
        </div>

        {/* 2. Navigation Menu Header */}
        <div className="px-5 py-3 text-[11px] font-bold tracking-wide text-[#94A3B8]">
          MENU UTAMA & NAVIGASI
        </div>

        {/* 3. Navigation Drawer Items */}
        <div className="flex flex-col gap-1 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isSelected = currentScreen === item.screen;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate(item.screen)}
                data-testid={`drawer_item_${item.screen}`}
                className="flex w-full items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-left transition-colors"
                style={{
                  backgroundColor: isSelected
                    ? 'rgba(204, 251, 241, 0.6)'
                    : 'transparent',
                }}
              >
                <Icon
                  className="h-[22px] w-[22px] shrink-0"
                  style={{
                    color: isSelected ? 'var(--md-primary)' : '#64748B',
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div
                    className="truncate text-[14px] leading-tight"
                    style={{
                      color: isSelected
                        ? 'var(--md-primary)'
                        : 'var(--md-on-surface)',
                      fontWeight: isSelected ? 800 : 600,
                    }}
                  >
                    {item.title}
                  </div>
                  <div
                    className="truncate text-[11px]"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    {item.subtitle}
                  </div>
                </div>
                {item.badge && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                    style={{
                      backgroundColor: 'var(--md-primary-container)',
                      color: 'var(--md-primary)',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="my-3 border-t border-[#E2E8F0] mx-5" />

        {/* 4. Secondary Actions */}
        <div className="flex flex-col gap-2 px-4 pb-6">
          <button
            type="button"
            onClick={onOpenEditProfile}
            data-testid="btn_drawer_edit_profile"
            className="flex w-full items-center gap-3 rounded-[12px] bg-[#F8FAFC] px-3.5 py-3 text-left transition-colors hover:bg-[#F1F5F9]"
          >
            <Pencil className="h-5 w-5 shrink-0 text-[#0F766E]" />
            <span className="flex-1 text-[14px] font-bold text-[#1E293B]">
              Edit Profil Saya
            </span>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={onOpenThemeSettings}
            data-testid="btn_drawer_theme_settings"
            className="flex w-full items-center gap-3 rounded-[12px] bg-[#F8FAFC] px-3.5 py-3 text-left transition-colors hover:bg-[#F1F5F9]"
          >
            <Palette className="h-5 w-5 shrink-0 text-[#7C3AED]" />
            <span className="flex-1 text-[14px] font-bold text-[#1E293B]">
              Tema & Mode Gelap
            </span>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={onOpenSecurityCenter}
            data-testid="btn_drawer_security"
            className="flex w-full items-center gap-3 rounded-[12px] bg-[#F8FAFC] px-3.5 py-3 text-left transition-colors hover:bg-[#F1F5F9]"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#059669]" />
            <span className="flex-1 text-[14px] font-bold text-[#1E293B]">
              Pusat Perlindungan Siber
            </span>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate(AppScreen.WELCOME)}
            data-testid="btn_drawer_welcome_return"
            className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#0F766E] py-3 text-[14px] font-bold text-white shadow-sm transition-colors hover:bg-[#0D665F]"
          >
            <Home className="h-[18px] w-[18px]" />
            <span>Kembali ke Laman Depan</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
