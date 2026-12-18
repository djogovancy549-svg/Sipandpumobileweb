import React, { useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Folder,
  Info,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { DashboardStats, PivotRow } from '../types/sipandu';

interface DashboardEvaluasiScreenProps {
  stats: DashboardStats;
  pivotRows: PivotRow[];
  grandPivot: PivotRow;
  onSyncData: (cb: (ok: boolean, msg: string) => void) => void;
  onRunAutomation: (cb: (archived: number, deleted: number) => void) => void;
  onShowToast: (msg: string) => void;
}

export const DashboardEvaluasiScreen: React.FC<DashboardEvaluasiScreenProps> = ({
  stats,
  pivotRows,
  grandPivot,
  onSyncData,
  onRunAutomation,
  onShowToast,
}) => {
  const [isSyncing, setIsSyncing] = useState(false);

  const monthValues = Object.values(stats.bulanan);
  const maxMonthVal = Math.max(1, ...monthValues);
  const qColors = ['var(--md-primary)', '#10B981', '#F59E0B', '#8B5CF6'];

  return (
    <div
      data-testid="dashboard_evaluasi_screen"
      className="mx-auto flex w-full max-w-[840px] flex-col gap-4 p-4 pb-8"
    >
      {/* Automation & Policy Banner */}
      <div
        className="rounded-[18px] border p-4 shadow-xs"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px]"
            style={{ backgroundColor: 'var(--md-primary-container)' }}
          >
            <Info className="h-5 w-5" style={{ color: 'var(--md-primary)' }} />
          </div>
          <div>
            <div
              className="text-[14px] font-bold"
              style={{ color: 'var(--md-on-surface)' }}
            >
              Kebijakan Pengelolaan Otomatis:
            </div>
            <div
              className="text-[12px]"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Pengaduan berstatus dijawab otomatis masuk arsip setelah 14 hari, dan dihapus permanen setelah 6 tahun.
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onRunAutomation((archived, deleted) => {
                onShowToast(
                  `Otomatisasi selesai: ${archived} aduan diarsipkan, ${deleted} arsip lama dibersihkan.`
                );
              })
            }
            data-testid="btn_run_automation"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] px-2 text-[11px] font-semibold"
            style={{
              backgroundColor: 'var(--md-primary)',
              color: 'var(--md-on-primary)',
            }}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="truncate">Jalankan Otomatisasi</span>
          </button>

          <button
            type="button"
            disabled={isSyncing}
            onClick={() => {
              if (isSyncing) return;
              setIsSyncing(true);
              onSyncData((_, msg) => {
                setIsSyncing(false);
                onShowToast(msg);
              });
            }}
            data-testid="btn_sync_data"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border px-2 text-[11px] font-semibold disabled:opacity-60"
            style={{
              borderColor: 'var(--md-outline-variant)',
              color: 'var(--md-on-surface)',
            }}
          >
            <RefreshCw className={`h-4 w-4 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="truncate">
              {isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Data'}
            </span>
          </button>
        </div>
      </div>

      {/* 3 Stats Summary Cards */}
      <div className="flex flex-col gap-2.5">
        <SummaryStatCard
          title="TOTAL ARSIP PENGADUAN"
          value={String(stats.total)}
          icon={Folder}
          accentColor="var(--md-primary)"
          iconBgColor="var(--md-primary-container)"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <SummaryStatCard
            title="TRIWULAN TERTINGGI"
            value={stats.triwulanTertinggi}
            icon={TrendingUp}
            accentColor="#10B981"
            iconBgColor="rgba(16, 185, 129, 0.14)"
          />
          <SummaryStatCard
            title="BULAN TERTINGGI"
            value={stats.bulanTertinggi}
            icon={CalendarDays}
            accentColor="#A855F7"
            iconBgColor="rgba(168, 85, 247, 0.14)"
          />
        </div>
      </div>

      {/* Ringkasan Analitik Pivot Table */}
      <div
        className="rounded-[18px] border p-4 shadow-sm"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold" style={{ color: 'var(--md-on-surface)' }}>
              Ringkasan Analitik (Pivot Table)
            </h3>
            <p className="text-[12px]" style={{ color: 'var(--md-on-surface-variant)' }}>
              Distribusi jumlah pengaduan berdasarkan kategori &amp; triwulan
            </p>
          </div>
          <span
            className="shrink-0 rounded-[8px] px-2 py-1 text-[11px] font-bold"
            style={{
              backgroundColor: 'var(--md-surface-variant)',
              color: 'var(--md-on-surface-variant)',
            }}
          >
            Matriks Q1-Q4
          </span>
        </div>

        <div
          className="mt-3.5 overflow-x-auto rounded-[12px] border"
          style={{ borderColor: 'var(--md-outline-variant)' }}
        >
          <table className="w-full min-w-[440px] border-collapse text-left">
            <thead>
              <tr style={{ backgroundColor: 'var(--md-surface-variant)' }}>
                <th className="px-3 py-2.5 text-[11px] font-bold">Kategori Aduan</th>
                <th className="px-2 py-2.5 text-center text-[11px] font-bold">Q1</th>
                <th className="px-2 py-2.5 text-center text-[11px] font-bold">Q2</th>
                <th className="px-2 py-2.5 text-center text-[11px] font-bold">Q3</th>
                <th className="px-2 py-2.5 text-center text-[11px] font-bold">Q4</th>
                <th
                  className="px-3 py-2.5 text-center text-[11px] font-bold"
                  style={{ color: 'var(--md-primary)' }}
                >
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {pivotRows.map((row) => (
                <tr
                  key={row.kategori}
                  className="border-t"
                  style={{ borderColor: 'var(--md-outline-variant)' }}
                >
                  <td className="px-3 py-2.5 text-[12px] font-medium">{row.kategori}</td>
                  <td className="px-2 py-2.5 text-center text-[12px]">{row.q1}</td>
                  <td className="px-2 py-2.5 text-center text-[12px]">{row.q2}</td>
                  <td className="px-2 py-2.5 text-center text-[12px]">{row.q3}</td>
                  <td className="px-2 py-2.5 text-center text-[12px]">{row.q4}</td>
                  <td
                    className="px-3 py-2.5 text-center text-[12px] font-bold"
                    style={{ color: 'var(--md-primary)' }}
                  >
                    {row.total}
                  </td>
                </tr>
              ))}
              <tr
                className="border-t"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--md-primary-container) 65%, transparent)',
                  borderColor: 'var(--md-outline-variant)',
                }}
              >
                <td
                  className="px-3 py-2.5 text-[11px] font-extrabold"
                  style={{ color: 'var(--md-on-primary-container)' }}
                >
                  TOTAL KESELURUHAN
                </td>
                <td className="px-2 py-2.5 text-center text-[11px] font-extrabold">
                  {grandPivot.q1}
                </td>
                <td className="px-2 py-2.5 text-center text-[11px] font-extrabold">
                  {grandPivot.q2}
                </td>
                <td className="px-2 py-2.5 text-center text-[11px] font-extrabold">
                  {grandPivot.q3}
                </td>
                <td className="px-2 py-2.5 text-center text-[11px] font-extrabold">
                  {grandPivot.q4}
                </td>
                <td
                  className="px-3 py-2.5 text-center text-[11px] font-extrabold"
                  style={{ color: 'var(--md-primary)' }}
                >
                  {grandPivot.total}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Tren Bulanan Bar Chart */}
      <div
        className="rounded-[18px] border p-4 shadow-sm"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" style={{ color: 'var(--md-primary)' }} />
          <h3 className="text-[14px] font-bold">Statistik Tren Bulanan (Jan - Des)</h3>
        </div>

        <div className="mt-3.5 grid h-[130px] grid-cols-12 items-end gap-1">
          {Object.entries(stats.bulanan).map(([bulan, count]) => {
            const heightPx = Math.max(4, Math.round((count / maxMonthVal) * 85));
            return (
              <div key={bulan} className="flex flex-col items-center">
                {count > 0 && (
                  <span
                    className="mb-0.5 text-[9px] font-bold"
                    style={{ color: 'var(--md-primary)' }}
                  >
                    {count}
                  </span>
                )}
                <div
                  className="w-3.5 rounded-t-[4px] transition-all"
                  style={{
                    height: `${heightPx}px`,
                    backgroundColor:
                      count > 0 ? 'var(--md-primary)' : 'var(--md-surface-variant)',
                  }}
                />
                <span
                  className="mt-1.5 text-[8.5px]"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {bulan}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Distribusi Triwulan */}
      <div
        className="rounded-[18px] border p-4 shadow-sm"
        style={{
          backgroundColor: 'var(--md-surface)',
          borderColor: 'var(--md-outline-variant)',
        }}
      >
        <h3 className="text-[14px] font-bold">Distribusi Triwulanan (Q1 - Q4)</h3>
        <div className="mt-3 flex flex-col gap-2">
          {Object.entries(stats.triwulan).map(([qName, count], index) => {
            const percent = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
            return (
              <div key={qName}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold">{qName}</span>
                  <span style={{ color: 'var(--md-on-surface-variant)' }}>
                    {count} aduan ({percent}%)
                  </span>
                </div>
                <div
                  className="mt-1 h-2 w-full overflow-hidden rounded-[4px]"
                  style={{ backgroundColor: 'var(--md-surface-variant)' }}
                >
                  <div
                    className="h-full rounded-[4px] transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(0, percent))}%`,
                      backgroundColor: qColors[index % qColors.length],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const SummaryStatCard: React.FC<{
  title: string;
  value: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accentColor: string;
  iconBgColor: string;
}> = ({ title, value, icon: Icon, accentColor, iconBgColor }) => (
  <div
    className="flex items-center justify-between rounded-[16px] p-4 shadow-xs"
    style={{
      backgroundColor: 'var(--md-surface)',
      border: `1.5px solid color-mix(in srgb, ${accentColor} 50%, transparent)`,
    }}
  >
    <div className="min-w-0 flex-1">
      <div
        className="text-[11px] font-bold tracking-[0.5px]"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        {title}
      </div>
      <div
        className="mt-1 truncate text-[18px] font-extrabold"
        style={{ color: 'var(--md-on-surface)' }}
      >
        {value}
      </div>
    </div>
    <div
      className="ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]"
      style={{ backgroundColor: iconBgColor }}
    >
      <Icon className="h-6 w-6" style={{ color: accentColor }} />
    </div>
  </div>
);
