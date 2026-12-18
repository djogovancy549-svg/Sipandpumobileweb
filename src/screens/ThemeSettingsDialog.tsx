import React from 'react';
import { Check, Contrast, Moon, Palette, Sun } from 'lucide-react';
import {
  AppThemeMode,
  ColorPaletteMeta,
  ColorPaletteStyle,
} from '../types/sipandu';

interface ThemeSettingsDialogProps {
  currentThemeMode: AppThemeMode;
  currentColorPalette: ColorPaletteStyle;
  onSelectThemeMode: (mode: AppThemeMode) => void;
  onSelectColorPalette: (palette: ColorPaletteStyle) => void;
  onDismiss: () => void;
}

export const ThemeSettingsDialog: React.FC<ThemeSettingsDialogProps> = ({
  currentThemeMode,
  currentColorPalette,
  onSelectThemeMode,
  onSelectColorPalette,
  onDismiss,
}) => {
  const modeOptions = [
    { mode: AppThemeMode.SYSTEM, label: 'Ikuti Sistem', icon: Contrast },
    { mode: AppThemeMode.LIGHT, label: 'Mode Terang', icon: Sun },
    { mode: AppThemeMode.DARK, label: 'Mode Gelap', icon: Moon },
  ];

  const palettes = Object.values(ColorPaletteStyle);

  return (
    <div
      data-testid="theme_settings_dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onDismiss}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[20px] p-6 shadow-2xl"
        style={{ backgroundColor: 'var(--md-surface)', color: 'var(--md-on-surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5">
          <Palette className="h-6 w-6" style={{ color: 'var(--md-primary)' }} />
          <h3 className="text-[16px] font-bold">Pengaturan Tema &amp; Tampilan</h3>
        </div>

        <div className="mt-4 flex flex-col gap-4 overflow-y-auto pr-1">
          {/* 1. Dark Mode / Theme Mode Selector */}
          <div>
            <div
              className="text-[12px] font-bold"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Mode Tampilan (Terang / Gelap)
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {modeOptions.map(({ mode, label, icon: Icon }) => {
                const isSelected = currentThemeMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onSelectThemeMode(mode)}
                    data-testid={`theme_mode_${mode}`}
                    className="flex flex-col items-center rounded-[10px] px-1 py-2.5 transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--md-primary-container)'
                        : '#F1F5F9',
                      border: isSelected
                        ? '1.5px solid var(--md-primary)'
                        : '1.5px solid transparent',
                    }}
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{
                        color: isSelected ? 'var(--md-primary)' : '#64748B',
                      }}
                    />
                    <span
                      className="mt-1 truncate text-[10px]"
                      style={{
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? 'var(--md-primary)' : '#475569',
                      }}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. 5 Color Palette Styles Selector */}
          <div>
            <div
              className="text-[12px] font-bold"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Tema Warna Aplikasi (5 Pilihan)
            </div>
            <div className="mt-2 flex flex-col gap-2">
              {palettes.map((palette) => {
                const isSelected = currentColorPalette === palette;
                const meta = ColorPaletteMeta[palette];
                return (
                  <button
                    key={palette}
                    type="button"
                    onClick={() => onSelectColorPalette(palette)}
                    data-testid={`palette_${palette}`}
                    className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? 'color-mix(in srgb, var(--md-primary-container) 50%, transparent)'
                        : '#F8FAFC',
                      border: `${isSelected ? '1.5px' : '1px'} solid ${
                        isSelected ? 'var(--md-primary)' : '#E2E8F0'
                      }`,
                    }}
                  >
                    <div
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: meta.primaryColorHex }}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 text-white" />}
                    </div>
                    <span
                      className="flex-1 text-[14px]"
                      style={{
                        fontWeight: isSelected ? 700 : 600,
                        color: isSelected ? 'var(--md-primary)' : '#1E293B',
                      }}
                    >
                      {meta.displayName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onDismiss}
            data-testid="btn_close_theme_dialog"
            className="rounded-[12px] px-5 py-2 text-[13px] font-bold text-white"
            style={{ backgroundColor: 'var(--md-primary)' }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
