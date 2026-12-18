import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AppScreen,
  AppThemeMode,
  ColorPaletteStyle,
  ComplaintEntity,
  ComplaintStatus,
  CreateFormState,
  DashboardStats,
  DiscussionEntity,
  PivotRow,
  SecurityAuditReport,
  SipanduPresets,
  UrgencyLevel,
  UserProfile,
} from '../types/sipandu';
import {
  applyThemeCssVars,
  getCustomColorScheme,
  MaterialColorScheme,
} from '../theme/colorPalettes';
import {
  appsScriptService,
  formatIndonesianDate,
  formatIndonesianTime,
} from '../services/appsScriptService';
import { COOLDOWN_DURATION_MS, COOLDOWN_HOURS, storageService } from '../services/storageService';
import { SecurityGuard } from '../utils/securityGuard';

const BULAN_NAMA = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function createInitialFormState(profile: UserProfile): CreateFormState {
  const now = Date.now();
  return {
    title: '',
    category: SipanduPresets.primaryCategories[0],
    location: 'IGD',
    urgency: UrgencyLevel.SEDANG,
    incidentDate: formatIndonesianDate(now),
    incidentTime: formatIndonesianTime(now),
    reporterName: profile.fullName,
    reporterPhone: profile.phone,
    reporterEmail: profile.email,
    medicalRecordNumber: '',
    isAnonymous: false,
    description: '',
    evidenceNote: '',
    errors: {},
    isSubmitting: false,
    submitError: null,
    submitSuccessMessage: null,
    aiReply: null,
    createdTicket: null,
  };
}

interface SipanduContextValue {
  currentScreen: AppScreen;
  navigateTo: (screen: AppScreen) => void;
  navigateBack: () => boolean;
  userProfile: UserProfile;
  updateUserProfile: (profile: UserProfile) => void;
  userComplaints: ComplaintEntity[];
  filteredComplaints: ComplaintEntity[];
  searchFilter: string;
  setSearchFilter: (q: string) => void;
  categoryFilter: string | null;
  setCategoryFilter: (cat: string | null) => void;
  statusFilter: string | null;
  setStatusFilter: (status: string | null) => void;
  bulanTahunFilter: string | null;
  setBulanTahunFilter: (bt: string | null) => void;
  archiveTabFilter: 'ALL' | 'ARCHIVE' | 'ACTIVE';
  setArchiveTabFilter: (tab: 'ALL' | 'ARCHIVE' | 'ACTIVE') => void;
  availableBulanTahunList: string[];
  dashboardStats: DashboardStats;
  pivotData: { rows: PivotRow[]; grandRow: PivotRow };
  selectedTicketNumber: string | null;
  selectedComplaint: ComplaintEntity | null;
  selectedDiscussions: DiscussionEntity[];
  trackingInput: string;
  setTrackingInput: (val: string) => void;
  selectTicket: (ticket: string) => void;
  chatMessageInput: string;
  setChatMessageInput: (val: string) => void;
  isSendingReply: boolean;
  sendDiscussionMessage: (
    isStaff: boolean,
    onResult?: (ok: boolean, msg: string) => void
  ) => void;
  formState: CreateFormState;
  updateForm: (patch: Partial<CreateFormState>) => void;
  resetForm: () => void;
  submitComplaint: (onSuccess: (ticket: string, msg: string, aiReply: string | null) => void) => void;
  submitSatisfactionSurvey: (ticketNumber: string, rating: number, review: string) => void;
  cooldownRemainingMillis: number;
  isSyncingFeed: boolean;
  syncStatusMessage: string | null;
  refreshFeed: (onResult?: (ok: boolean, msg: string) => void) => void;
  syncWithAppsScript: (onResult: (ok: boolean, msg: string) => void) => void;
  runAutomation: (onComplete: (archived: number, deleted: number) => void) => void;
  themeMode: AppThemeMode;
  setThemeMode: (mode: AppThemeMode) => void;
  colorPalette: ColorPaletteStyle;
  setColorPalette: (palette: ColorPaletteStyle) => void;
  isDarkTheme: boolean;
  colorScheme: MaterialColorScheme;
  isScreenPrivacyEnabled: boolean;
  toggleScreenPrivacy: (enabled: boolean) => void;
  securityAuditReport: SecurityAuditReport;
  refreshSecurityAudit: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const SipanduContext = createContext<SipanduContextValue | null>(null);

export const SipanduProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.WELCOME);
  const [screenHistory, setScreenHistory] = useState<AppScreen[]>([]);

  const [userProfile, setUserProfile] = useState<UserProfile>(() =>
    storageService.getUserProfile()
  );
  const [userTicketNumbers, setUserTicketNumbers] = useState<string[]>(() =>
    storageService.getUserTicketNumbers()
  );

  const [allComplaints, setAllComplaints] = useState<ComplaintEntity[]>(() => {
    const ownSet = new Set(storageService.getUserTicketNumbers());
    const stored = storageService.getComplaints().filter((c) => ownSet.has(c.ticketNumber));
    storageService.saveComplaints(stored);
    return stored;
  });

  const [allDiscussions, setAllDiscussions] = useState<DiscussionEntity[]>(() => {
    const ownSet = new Set(storageService.getUserTicketNumbers());
    const stored = storageService.getDiscussions().filter((d) => ownSet.has(d.ticketNumber));
    storageService.saveDiscussions(stored);
    return stored;
  });

  const [themeMode, setThemeModeState] = useState<AppThemeMode>(() =>
    storageService.getThemeMode()
  );
  const [colorPalette, setColorPaletteState] = useState<ColorPaletteStyle>(() =>
    storageService.getColorPalette()
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDarkTheme =
    themeMode === AppThemeMode.DARK ||
    (themeMode === AppThemeMode.SYSTEM && systemPrefersDark);

  const colorScheme = useMemo(
    () => getCustomColorScheme(colorPalette, isDarkTheme),
    [colorPalette, isDarkTheme]
  );

  useEffect(() => {
    applyThemeCssVars(colorScheme, isDarkTheme);
  }, [colorScheme, isDarkTheme]);

  const setThemeMode = useCallback((mode: AppThemeMode) => {
    storageService.setThemeMode(mode);
    setThemeModeState(mode);
  }, []);

  const setColorPalette = useCallback((palette: ColorPaletteStyle) => {
    storageService.setColorPalette(palette);
    setColorPaletteState(palette);
  }, []);

  const [isScreenPrivacyEnabled, setIsScreenPrivacyEnabled] = useState<boolean>(() =>
    storageService.isScreenPrivacyEnabled()
  );
  const [securityAuditReport, setSecurityAuditReport] = useState<SecurityAuditReport>(() =>
    SecurityGuard.runSecurityAudit(storageService.isScreenPrivacyEnabled())
  );

  const refreshSecurityAudit = useCallback(() => {
    setSecurityAuditReport(SecurityGuard.runSecurityAudit(storageService.isScreenPrivacyEnabled()));
  }, []);

  const toggleScreenPrivacy = useCallback((enabled: boolean) => {
    storageService.setScreenPrivacyEnabled(enabled);
    setIsScreenPrivacyEnabled(enabled);
    setSecurityAuditReport(SecurityGuard.runSecurityAudit(enabled));
  }, []);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  // 12-Hour Anti-Spam Cooldown
  const [lastComplaintTimeMs, setLastComplaintTimeMs] = useState<number>(() =>
    storageService.getLastComplaintTime()
  );
  const [cooldownRemainingMillis, setCooldownRemainingMillis] = useState<number>(() =>
    storageService.getRemainingCooldownMillis()
  );

  useEffect(() => {
    if (lastComplaintTimeMs <= 0) {
      setCooldownRemainingMillis(0);
      return;
    }
    const tick = () => {
      const elapsed = Date.now() - lastComplaintTimeMs;
      const rem = elapsed < 0 ? COOLDOWN_DURATION_MS : Math.max(0, COOLDOWN_DURATION_MS - elapsed);
      setCooldownRemainingMillis(rem);
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [lastComplaintTimeMs]);

  // Restore cooldown anchor if user tickets exist within last 12 hours
  useEffect(() => {
    const ownSet = new Set(userTicketNumbers);
    const now = Date.now();
    const latest = allComplaints
      .filter((c) => ownSet.has(c.ticketNumber))
      .reduce((max, c) => Math.max(max, c.createdAt, c.timeStamp), 0);
    if (
      latest > lastComplaintTimeMs &&
      now - latest >= 0 &&
      now - latest < COOLDOWN_DURATION_MS
    ) {
      storageService.setLastComplaintTime(latest);
      setLastComplaintTimeMs(latest);
    }
  }, [allComplaints, userTicketNumbers, lastComplaintTimeMs]);

  // Navigation
  const navigateTo = useCallback(
    (screen: AppScreen) => {
      setCurrentScreen((prev) => {
        if (prev !== screen) {
          setScreenHistory((hist) => [...hist, prev]);
        }
        return screen;
      });
    },
    []
  );

  const navigateBack = useCallback((): boolean => {
    if (screenHistory.length === 0) return false;
    const prev = screenHistory[screenHistory.length - 1];
    setScreenHistory((hist) => hist.slice(0, -1));
    setCurrentScreen(prev);
    return true;
  }, [screenHistory]);

  // User complaints
  const userComplaints = useMemo(() => {
    if (userTicketNumbers.length === 0) return [];
    const set = new Set(userTicketNumbers);
    return allComplaints
      .filter((c) => set.has(c.ticketNumber))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [allComplaints, userTicketNumbers]);

  // Filters
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilterState] = useState<string | null>(null);
  const [statusFilter, setStatusFilterState] = useState<string | null>(null);
  const [bulanTahunFilter, setBulanTahunFilterState] = useState<string | null>(null);
  const [archiveTabFilter, setArchiveTabFilter] = useState<'ALL' | 'ARCHIVE' | 'ACTIVE'>('ALL');

  const setCategoryFilter = useCallback((cat: string | null) => {
    setCategoryFilterState((prev) => (prev === cat ? null : cat));
  }, []);
  const setStatusFilter = useCallback((status: string | null) => {
    setStatusFilterState((prev) => (prev === status ? null : status));
  }, []);
  const setBulanTahunFilter = useCallback((bt: string | null) => {
    setBulanTahunFilterState((prev) => (prev === bt ? null : bt));
  }, []);

  const availableBulanTahunList = useMemo(
    () =>
      Array.from(
        new Set(userComplaints.map((c) => c.bulanTahun).filter((bt) => bt.trim().length > 0))
      ),
    [userComplaints]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return userComplaints.filter((item) => {
      const matchesTab =
        archiveTabFilter === 'ARCHIVE'
          ? item.isArchived
          : archiveTabFilter === 'ACTIVE'
            ? !item.isArchived
            : true;
      const matchesSearch =
        !q ||
        item.ticketNumber.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.reporterName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === null || item.category.toLowerCase() === categoryFilter.toLowerCase();
      const matchesStatus =
        statusFilter === null || item.status.toLowerCase().includes(statusFilter.toLowerCase());
      const matchesBulanTahun =
        bulanTahunFilter === null || item.bulanTahun === bulanTahunFilter;
      return matchesTab && matchesSearch && matchesCategory && matchesStatus && matchesBulanTahun;
    });
  }, [
    userComplaints,
    archiveTabFilter,
    searchFilter,
    categoryFilter,
    statusFilter,
    bulanTahunFilter,
  ]);

  // Dashboard Stats
  const dashboardStats = useMemo<DashboardStats>(() => {
    const bulananMap: Record<string, number> = {};
    BULAN_NAMA.forEach((b) => (bulananMap[b] = 0));
    const triwulanMap: Record<string, number> = { Q1: 0, Q2: 0, Q3: 0, Q4: 0 };
    const tahunanMap: Record<string, number> = {};
    const kategoriMap: Record<string, number> = {};

    userComplaints.forEach((item) => {
      const ts = item.timeStamp > 0 ? item.timeStamp : item.createdAt;
      const d = new Date(ts);
      const m = d.getMonth();
      const y = String(d.getFullYear());
      const bName = BULAN_NAMA[m] || 'Jan';
      bulananMap[bName] = (bulananMap[bName] || 0) + 1;
      if (m <= 2) triwulanMap.Q1 += 1;
      else if (m <= 5) triwulanMap.Q2 += 1;
      else if (m <= 8) triwulanMap.Q3 += 1;
      else triwulanMap.Q4 += 1;
      tahunanMap[y] = (tahunanMap[y] || 0) + 1;
      const kat = item.category.trim() || 'Lainnya';
      kategoriMap[kat] = (kategoriMap[kat] || 0) + 1;
    });

    let maxBulanKey = '-';
    let maxBulanVal = 0;
    for (const [k, v] of Object.entries(bulananMap)) {
      if (v > maxBulanVal) {
        maxBulanVal = v;
        maxBulanKey = k;
      }
    }
    const bulanTertinggi = maxBulanVal > 0 ? `${maxBulanKey} (${maxBulanVal})` : '-';

    let maxQKey = '-';
    let maxQVal = 0;
    for (const [k, v] of Object.entries(triwulanMap)) {
      if (v > maxQVal) {
        maxQVal = v;
        maxQKey = k;
      }
    }
    const triwulanTertinggi = maxQVal > 0 ? `${maxQKey} (${maxQVal})` : '-';

    return {
      total: userComplaints.length,
      bulanan: bulananMap,
      triwulan: triwulanMap,
      tahunan: tahunanMap,
      kategori: kategoriMap,
      bulanTertinggi,
      triwulanTertinggi,
    };
  }, [userComplaints]);

  // Pivot Table Data
  const pivotData = useMemo<{ rows: PivotRow[]; grandRow: PivotRow }>(() => {
    const kategoriSet = Array.from(
      new Set(userComplaints.map((c) => c.category.trim() || 'Lainnya'))
    ).sort();
    const rows: PivotRow[] = [];
    let grandQ1 = 0;
    let grandQ2 = 0;
    let grandQ3 = 0;
    let grandQ4 = 0;

    kategoriSet.forEach((kat) => {
      let q1 = 0;
      let q2 = 0;
      let q3 = 0;
      let q4 = 0;
      userComplaints
        .filter((c) => (c.category.trim() || 'Lainnya') === kat)
        .forEach((item) => {
          const ts = item.timeStamp > 0 ? item.timeStamp : item.createdAt;
          const m = new Date(ts).getMonth();
          if (m <= 2) q1++;
          else if (m <= 5) q2++;
          else if (m <= 8) q3++;
          else q4++;
        });
      const total = q1 + q2 + q3 + q4;
      grandQ1 += q1;
      grandQ2 += q2;
      grandQ3 += q3;
      grandQ4 += q4;
      rows.push({ kategori: kat, q1, q2, q3, q4, total });
    });

    const grandRow: PivotRow = {
      kategori: 'Total Keseluruhan',
      q1: grandQ1,
      q2: grandQ2,
      q3: grandQ3,
      q4: grandQ4,
      total: grandQ1 + grandQ2 + grandQ3 + grandQ4,
    };
    return { rows, grandRow };
  }, [userComplaints]);

  // Syncing
  const [isSyncingFeed, setIsSyncingFeed] = useState(false);
  const [syncStatusMessage, setSyncStatusMessage] = useState<string | null>(null);

  const syncFeedFromRemote = useCallback(
    async (silent: boolean): Promise<number> => {
      const ownTickets = new Set(storageService.getUserTicketNumbers());
      if (ownTickets.size === 0) {
        if (!silent) setSyncStatusMessage('Belum ada pengaduan yang Anda catat.');
        return 0;
      }
      setIsSyncingFeed(true);
      try {
        const feedResult = await appsScriptService.fetchFeed();
        let updatedCount = 0;
        setAllComplaints((prev) => {
          const next = prev.map((local) => {
            if (!ownTickets.has(local.ticketNumber)) return local;
            const snippet = local.description.trim().slice(0, 36).toLowerCase();
            const remoteMatch = feedResult.complaints.find(
              (r) =>
                r.ticketNumber === local.ticketNumber ||
                (snippet.length > 0 &&
                  r.category.toLowerCase() === local.category.toLowerCase() &&
                  r.description.toLowerCase().includes(snippet))
            );
            if (!remoteMatch) return local;
            updatedCount++;
            const matchedDiscussions = feedResult.discussions
              .filter((d) => d.ticketNumber === remoteMatch.ticketNumber)
              .map((d) => ({ ...d, ticketNumber: local.ticketNumber }));
            if (matchedDiscussions.length > 0) {
              setAllDiscussions((prevDisc) => {
                const kept = prevDisc.filter((d) => d.ticketNumber !== local.ticketNumber);
                const merged = [...kept, ...matchedDiscussions];
                storageService.saveDiscussions(merged);
                return merged;
              });
            }
            return {
              ...local,
              status: remoteMatch.status,
              officialResponse: remoteMatch.officialResponse || local.officialResponse,
              responseType: remoteMatch.responseType || local.responseType,
              updatedAt: Date.now(),
            };
          });
          storageService.saveComplaints(next);
          return next;
        });

        setSyncStatusMessage(
          updatedCount > 0
            ? `Pembaruan status ${updatedCount} pengaduan Anda dimuat`
            : 'Riwayat pengaduan Anda sudah terbaru'
        );
        return updatedCount;
      } catch (err) {
        if (!silent) {
          const msg = err instanceof Error ? err.message : 'Periksa koneksi internet';
          setSyncStatusMessage(`Gagal memuat pembaruan: ${msg}`);
        }
        throw err;
      } finally {
        setIsSyncingFeed(false);
      }
    },
    []
  );

  useEffect(() => {
    if (userTicketNumbers.length > 0) {
      syncFeedFromRemote(true).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshFeed = useCallback(
    async (onResult?: (ok: boolean, msg: string) => void) => {
      const ownTickets = storageService.getUserTicketNumbers();
      if (ownTickets.length === 0) {
        onResult?.(true, 'Belum ada pengaduan yang Anda buat di perangkat ini.');
        return;
      }
      try {
        const count = await syncFeedFromRemote(false);
        const msg =
          count > 0
            ? `Berhasil memperbarui status ${count} pengaduan milik Anda.`
            : 'Data pengaduan Anda sudah paling baru.';
        onResult?.(true, msg);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Periksa koneksi internet';
        onResult?.(false, `Gagal memuat pembaruan: ${msg}`);
      }
    },
    [syncFeedFromRemote]
  );

  const syncWithAppsScript = useCallback(
    async (onResult: (ok: boolean, msg: string) => void) => {
      const ownTickets = new Set(storageService.getUserTicketNumbers());
      if (ownTickets.size === 0) {
        onResult(true, 'Belum ada pengaduan milik Anda untuk disinkronkan.');
        return;
      }
      let feedCount = 0;
      try {
        feedCount = await syncFeedFromRemote(true);
      } catch {
        feedCount = -1;
      }
      try {
        const fetchedList = await appsScriptService.fetchDashboardData();
        let archiveUpdated = 0;
        setAllComplaints((prev) => {
          const next = prev.map((local) => {
            if (!ownTickets.has(local.ticketNumber)) return local;
            const snippet = local.description.trim().slice(0, 36).toLowerCase();
            const remoteMatch = fetchedList.find(
              (r) =>
                r.ticketNumber === local.ticketNumber ||
                (snippet.length > 0 &&
                  r.category.toLowerCase() === local.category.toLowerCase() &&
                  r.description.toLowerCase().includes(snippet))
            );
            if (!remoteMatch) return local;
            archiveUpdated++;
            return {
              ...local,
              isArchived: true,
              status: remoteMatch.status,
              officialResponse: remoteMatch.officialResponse || local.officialResponse,
              responseType: remoteMatch.responseType || local.responseType,
              updatedAt: Date.now(),
            };
          });
          storageService.saveComplaints(next);
          return next;
        });
        onResult(
          true,
          `Berhasil menyinkronkan ${archiveUpdated + (feedCount > 0 ? feedCount : 0)} pembaruan pengaduan Anda.`
        );
      } catch (err) {
        if (feedCount >= 0) {
          onResult(true, `Berhasil menyinkronkan ${feedCount} pembaruan pengaduan Anda.`);
        } else {
          const msg = err instanceof Error ? err.message : 'Periksa koneksi internet Anda';
          onResult(false, `Gagal sinkronisasi Google Sheet: ${msg}`);
        }
      }
    },
    [syncFeedFromRemote]
  );

  const runAutomation = useCallback(
    (onComplete: (archived: number, deleted: number) => void) => {
      const now = Date.now();
      const dayMs = 86_400_000;
      const fourteenDaysMs = 14 * dayMs;
      const sixYearsMs = 6 * 365 * dayMs;
      const cutoffTime = now - sixYearsMs;

      let archivedCount = 0;
      let deletedCount = 0;

      setAllComplaints((prev) => {
        const next: ComplaintEntity[] = [];
        for (const item of prev) {
          if (item.isArchived && item.timeStamp < cutoffTime) {
            deletedCount++;
            continue;
          }
          if (!item.isArchived && item.responseType.trim() !== '' && now - item.timeStamp >= fourteenDaysMs) {
            archivedCount++;
            next.push({ ...item, isArchived: true, updatedAt: now });
          } else {
            next.push(item);
          }
        }
        storageService.saveComplaints(next);
        return next;
      });

      onComplete(archivedCount, deletedCount);
    },
    []
  );

  // Tracking & Selected Ticket
  const [selectedTicketNumber, setSelectedTicketNumber] = useState<string | null>(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [chatMessageInput, setChatMessageInput] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  const selectTicket = useCallback((ticket: string) => {
    setSelectedTicketNumber(ticket);
    setTrackingInput(ticket);
  }, []);

  const selectedComplaint = useMemo(() => {
    if (!selectedTicketNumber || !userTicketNumbers.includes(selectedTicketNumber)) return null;
    return allComplaints.find((c) => c.ticketNumber === selectedTicketNumber) || null;
  }, [selectedTicketNumber, userTicketNumbers, allComplaints]);

  const selectedDiscussions = useMemo(() => {
    if (!selectedTicketNumber || !userTicketNumbers.includes(selectedTicketNumber)) return [];
    return allDiscussions
      .filter((d) => d.ticketNumber === selectedTicketNumber)
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [selectedTicketNumber, userTicketNumbers, allDiscussions]);

  const sendDiscussionMessage = useCallback(
    async (isStaff: boolean, onResult?: (ok: boolean, msg: string) => void) => {
      const ticket = selectedTicketNumber;
      if (!ticket || isSendingReply) return;
      const sanitized = SecurityGuard.sanitizeForSheet(
        chatMessageInput,
        SecurityGuard.MAX_REPLY_LENGTH
      );
      if (!sanitized) return;

      const rate = SecurityGuard.checkReplyRateLimit();
      if (!rate.ok) {
        onResult?.(false, rate.error);
        return;
      }

      const senderName = isStaff
        ? 'Petugas UPM RSUD'
        : selectedComplaint?.reporterName.trim() || 'Pelapor';

      setIsSendingReply(true);
      try {
        const msg = await appsScriptService.replyComplaint(ticket, sanitized);
        SecurityGuard.recordReplySuccess();
        const newMsg: DiscussionEntity = {
          id: Date.now(),
          ticketNumber: ticket,
          senderName,
          isHospitalStaff: isStaff,
          message: sanitized,
          timestamp: Date.now(),
        };
        setAllDiscussions((prev) => {
          const next = [...prev, newMsg];
          storageService.saveDiscussions(next);
          return next;
        });
        setChatMessageInput('');
        onResult?.(true, msg);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Cek koneksi internet';
        onResult?.(false, `Gagal mengirim balasan ke Google Sheet: ${msg}`);
      } finally {
        setIsSendingReply(false);
      }
    },
    [selectedTicketNumber, isSendingReply, chatMessageInput, selectedComplaint]
  );

  // Create Form
  const [formState, setFormState] = useState<CreateFormState>(() =>
    createInitialFormState(storageService.getUserProfile())
  );

  const updateForm = useCallback((patch: Partial<CreateFormState>) => {
    setFormState((prev) => ({
      ...prev,
      ...patch,
      errors: patch.errors ?? {},
      submitError: patch.submitError !== undefined ? patch.submitError : null,
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormState(createInitialFormState(userProfile));
  }, [userProfile]);

  const submitComplaint = useCallback(
    async (onSuccess: (ticket: string, msg: string, aiReply: string | null) => void) => {
      if (formState.isSubmitting) return;

      const remaining = storageService.getRemainingCooldownMillis();
      if (remaining > 0) {
        setCooldownRemainingMillis(remaining);
        const totalSeconds = Math.ceil(remaining / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        setFormState((prev) => ({
          ...prev,
          submitError: `Harap tunggu ${hours} jam ${minutes} menit ${seconds} detik lagi sebelum membuat pengaduan baru (Jeda ${COOLDOWN_HOURS} jam untuk mencegah spam).`,
        }));
        return;
      }

      const rate = SecurityGuard.checkSubmitRateLimit();
      if (!rate.ok) {
        setFormState((prev) => ({ ...prev, submitError: rate.error }));
        return;
      }

      const cleanDesc = SecurityGuard.sanitizeText(
        formState.description,
        SecurityGuard.MAX_DESCRIPTION_LENGTH
      );
      const cleanPhone = SecurityGuard.sanitizeText(
        formState.reporterPhone,
        SecurityGuard.MAX_PHONE_LENGTH
      );

      const errors: Record<string, string> = {};
      if (cleanDesc.length < 5) {
        errors.description = 'Pesan / detail keluhan minimal 5 karakter';
      }
      if (cleanPhone && cleanPhone.length < 9) {
        errors.reporterPhone = 'Nomor kontak minimal 9 digit';
      }
      if (Object.keys(errors).length > 0) {
        setFormState((prev) => ({ ...prev, errors, submitError: null }));
        return;
      }

      const now = new Date();
      const datePrefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const generatedTicket = `RSUD-${datePrefix}-${randomSuffix}`;

      const cleanName = SecurityGuard.sanitizeForSheet(
        formState.reporterName,
        SecurityGuard.MAX_NAME_LENGTH
      );
      const isEffectivelyAnonymous = formState.isAnonymous || !cleanName;
      const effectiveName = isEffectivelyAnonymous ? 'Anonim' : cleanName;
      const cleanTitleInput = SecurityGuard.sanitizeText(
        formState.title,
        SecurityGuard.MAX_TITLE_LENGTH
      );
      const firstLine =
        cleanDesc.split('\n').find((l) => l.trim().length > 0) || cleanDesc;
      const effectiveTitle =
        cleanTitleInput || (firstLine.length > 65 ? `${firstLine.slice(0, 62)}...` : firstLine);
      const currentBulanTahun = `${BULAN_NAMA[now.getMonth()]} ${now.getFullYear()}`;
      const ts = Date.now();

      const newComplaint: ComplaintEntity = {
        ticketNumber: generatedTicket,
        reporterName: effectiveName,
        category: SecurityGuard.sanitizeForSheet(
          formState.category,
          SecurityGuard.MAX_TITLE_LENGTH
        ),
        title: effectiveTitle,
        description: cleanDesc,
        responseType: '',
        officialResponse:
          'Laporan telah berhasil masuk ke server Google Sheet RSUD Aeramo dan sedang diproses petugas.',
        timeStamp: ts,
        bulanTahun: currentBulanTahun,
        isArchived: false,
        location:
          SecurityGuard.sanitizeText(formState.location, SecurityGuard.MAX_LOCATION_LENGTH) ||
          'Tidak Disebutkan',
        urgency: formState.urgency,
        incidentDate: formState.incidentDate,
        incidentTime: formState.incidentTime,
        reporterPhone: cleanPhone,
        reporterEmail: SecurityGuard.sanitizeText(formState.reporterEmail, 80),
        medicalRecordNumber: SecurityGuard.sanitizeText(
          formState.medicalRecordNumber,
          SecurityGuard.MAX_MRN_LENGTH
        ),
        isAnonymous: isEffectivelyAnonymous,
        evidenceNote: SecurityGuard.sanitizeText(
          formState.evidenceNote,
          SecurityGuard.MAX_EVIDENCE_LENGTH
        ),
        status: ComplaintStatus.SEDANG_DIPROSES,
        assignedUnit: 'Unit Pengaduan Masyarakat (UPM) RSUD',
        rating: 0,
        feedbackReview: '',
        createdAt: ts,
        updatedAt: ts,
      };

      const fullDetail = [
        newComplaint.title &&
        !newComplaint.description.toLowerCase().startsWith(newComplaint.title.toLowerCase())
          ? `${newComplaint.title} - ${newComplaint.description}`
          : newComplaint.description,
        newComplaint.evidenceNote && newComplaint.evidenceNote !== 'Foto resep / kartu antrean'
          ? `\n(Lampiran: ${newComplaint.evidenceNote})`
          : '',
      ]
        .join('')
        .trim();

      setFormState((prev) => ({ ...prev, isSubmitting: true, submitError: null }));

      try {
        const res = await appsScriptService.submitComplaint({
          nama: isEffectivelyAnonymous ? 'Anonim' : newComplaint.reporterName,
          kategori: newComplaint.category,
          ruangan: newComplaint.location,
          detail: fullDetail,
        });

        const savedComplaint: ComplaintEntity = res.aiReply
          ? { ...newComplaint, officialResponse: res.aiReply }
          : newComplaint;

        const submittedAt = Date.now();
        SecurityGuard.recordSubmitSuccess(submittedAt);
        const updatedTickets = storageService.addUserTicketNumber(generatedTicket);
        storageService.setLastComplaintTime(submittedAt);
        setLastComplaintTimeMs(submittedAt);
        setCooldownRemainingMillis(COOLDOWN_DURATION_MS);
        setUserTicketNumbers(updatedTickets);

        setAllComplaints((prev) => {
          const next = [savedComplaint, ...prev];
          storageService.saveComplaints(next);
          return next;
        });

        setFormState({
          ...createInitialFormState(userProfile),
          createdTicket: generatedTicket,
          submitSuccessMessage: res.message,
          aiReply: res.aiReply ?? null,
        });
        selectTicket(generatedTicket);
        onSuccess(generatedTicket, res.message, res.aiReply ?? null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Periksa koneksi internet Anda';
        setFormState((prev) => ({
          ...prev,
          isSubmitting: false,
          submitError: `Gagal mengirim laporan ke Google Sheet: ${msg}`,
        }));
      }
    },
    [formState, userProfile, selectTicket]
  );

  const updateUserProfile = useCallback((profile: UserProfile) => {
    storageService.saveUserProfile(profile);
    setUserProfile(profile);
    setFormState((prev) => {
      if (!prev.reporterName.trim() || prev.reporterName === 'Anonim') {
        return {
          ...prev,
          reporterName: profile.fullName,
          reporterPhone: profile.phone,
          reporterEmail: profile.email,
        };
      }
      return prev;
    });
  }, []);

  const submitSatisfactionSurvey = useCallback(
    (ticketNumber: string, rating: number, review: string) => {
      setAllComplaints((prev) => {
        const next = prev.map((c) =>
          c.ticketNumber === ticketNumber
            ? { ...c, rating, feedbackReview: review, updatedAt: Date.now() }
            : c
        );
        storageService.saveComplaints(next);
        return next;
      });
    },
    []
  );

  const value: SipanduContextValue = {
    currentScreen,
    navigateTo,
    navigateBack,
    userProfile,
    updateUserProfile,
    userComplaints,
    filteredComplaints,
    searchFilter,
    setSearchFilter,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    bulanTahunFilter,
    setBulanTahunFilter,
    archiveTabFilter,
    setArchiveTabFilter,
    availableBulanTahunList,
    dashboardStats,
    pivotData,
    selectedTicketNumber,
    selectedComplaint,
    selectedDiscussions,
    trackingInput,
    setTrackingInput,
    selectTicket,
    chatMessageInput,
    setChatMessageInput,
    isSendingReply,
    sendDiscussionMessage,
    formState,
    updateForm,
    resetForm,
    submitComplaint,
    submitSatisfactionSurvey,
    cooldownRemainingMillis,
    isSyncingFeed,
    syncStatusMessage,
    refreshFeed,
    syncWithAppsScript,
    runAutomation,
    themeMode,
    setThemeMode,
    colorPalette,
    setColorPalette,
    isDarkTheme,
    colorScheme,
    isScreenPrivacyEnabled,
    toggleScreenPrivacy,
    securityAuditReport,
    refreshSecurityAudit,
    toastMessage,
    showToast,
  };

  return <SipanduContext.Provider value={value}>{children}</SipanduContext.Provider>;
};

export function useSipandu(): SipanduContextValue {
  const ctx = useContext(SipanduContext);
  if (!ctx) throw new Error('useSipandu must be used inside SipanduProvider');
  return ctx;
}
