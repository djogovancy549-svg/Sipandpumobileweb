import {
  AppThemeMode,
  ColorPaletteStyle,
  ComplaintEntity,
  DiscussionEntity,
  UserProfile,
} from '../types/sipandu';

export const COOLDOWN_HOURS = 12;
export const COOLDOWN_DURATION_MS = 12 * 60 * 60 * 1000;

const KEYS = {
  THEME_MODE: 'rsud_aeramo_theme_mode',
  COLOR_PALETTE: 'rsud_aeramo_color_palette',
  USER_PROFILE: 'rsud_aeramo_user_profile',
  USER_TICKETS: 'rsud_aeramo_user_tickets',
  LAST_COMPLAINT_TIME: 'rsud_aeramo_last_complaint_time',
  SCREEN_PRIVACY: 'rsud_aeramo_screen_privacy',
  COMPLAINTS: 'rsud_aeramo_complaints_db',
  DISCUSSIONS: 'rsud_aeramo_discussions_db',
};

const DEFAULT_PROFILE: UserProfile = {
  fullName: '',
  phone: '',
  email: '',
  nik: '',
  noBpjs: '',
  address: '',
  gender: '',
  bloodType: '',
  avatarColorHex: 0xff0b4f6c,
  avatarUrl: '',
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export const storageService = {
  getThemeMode(): AppThemeMode {
    const val = localStorage.getItem(KEYS.THEME_MODE);
    if (val === AppThemeMode.LIGHT || val === AppThemeMode.DARK || val === AppThemeMode.SYSTEM) {
      return val;
    }
    return AppThemeMode.SYSTEM;
  },

  setThemeMode(mode: AppThemeMode): void {
    localStorage.setItem(KEYS.THEME_MODE, mode);
  },

  getColorPalette(): ColorPaletteStyle {
    const val = localStorage.getItem(KEYS.COLOR_PALETTE);
    if (
      val &&
      Object.values(ColorPaletteStyle).includes(val as ColorPaletteStyle)
    ) {
      return val as ColorPaletteStyle;
    }
    return ColorPaletteStyle.MEDICAL_TEAL;
  },

  setColorPalette(palette: ColorPaletteStyle): void {
    localStorage.setItem(KEYS.COLOR_PALETTE, palette);
  },

  getUserProfile(): UserProfile {
    const stored = safeReadJson<Partial<UserProfile>>(KEYS.USER_PROFILE, {});
    if (
      stored.email?.toLowerCase() === 'djogovancy549@gmail.com' &&
      stored.nik === '5316012304950001'
    ) {
      localStorage.removeItem(KEYS.USER_PROFILE);
      return { ...DEFAULT_PROFILE };
    }
    return {
      ...DEFAULT_PROFILE,
      ...stored,
    };
  },

  saveUserProfile(profile: UserProfile): void {
    const safeAvatarUrl =
      typeof profile.avatarUrl === 'string' && profile.avatarUrl.startsWith('data:image/')
        ? profile.avatarUrl
        : '';
    safeWriteJson(KEYS.USER_PROFILE, {
      ...profile,
      fullName: profile.fullName.trim(),
      phone: profile.phone.trim(),
      email: profile.email.trim(),
      nik: profile.nik.trim(),
      noBpjs: profile.noBpjs.trim(),
      address: profile.address.trim(),
      avatarUrl: safeAvatarUrl,
    });
  },

  getUserTicketNumbers(): string[] {
    const list = safeReadJson<string[]>(KEYS.USER_TICKETS, []);
    return Array.isArray(list) ? list : [];
  },

  addUserTicketNumber(ticket: string): string[] {
    if (!ticket.trim()) return this.getUserTicketNumbers();
    const current = new Set(this.getUserTicketNumbers());
    current.add(ticket.trim());
    const next = Array.from(current);
    safeWriteJson(KEYS.USER_TICKETS, next);
    return next;
  },

  getLastComplaintTime(): number {
    const raw = localStorage.getItem(KEYS.LAST_COMPLAINT_TIME);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  },

  setLastComplaintTime(timeMs: number): void {
    localStorage.setItem(KEYS.LAST_COMPLAINT_TIME, String(timeMs));
  },

  getRemainingCooldownMillis(nowMs: number = Date.now()): number {
    const lastTime = this.getLastComplaintTime();
    if (lastTime <= 0) return 0;
    const elapsed = nowMs - lastTime;
    if (elapsed < 0) return COOLDOWN_DURATION_MS;
    const remaining = COOLDOWN_DURATION_MS - elapsed;
    return remaining > 0 ? remaining : 0;
  },

  isScreenPrivacyEnabled(): boolean {
    return localStorage.getItem(KEYS.SCREEN_PRIVACY) === 'true';
  },

  setScreenPrivacyEnabled(enabled: boolean): void {
    localStorage.setItem(KEYS.SCREEN_PRIVACY, enabled ? 'true' : 'false');
  },

  getComplaints(): ComplaintEntity[] {
    const list = safeReadJson<ComplaintEntity[]>(KEYS.COMPLAINTS, []);
    return Array.isArray(list) ? list : [];
  },

  saveComplaints(complaints: ComplaintEntity[]): void {
    safeWriteJson(KEYS.COMPLAINTS, complaints);
  },

  getDiscussions(): DiscussionEntity[] {
    const list = safeReadJson<DiscussionEntity[]>(KEYS.DISCUSSIONS, []);
    return Array.isArray(list) ? list : [];
  },

  saveDiscussions(discussions: DiscussionEntity[]): void {
    safeWriteJson(KEYS.DISCUSSIONS, discussions);
  },
};
