import React, { useEffect, useRef } from 'react';
import { ArrowRight, Shield } from 'lucide-react';

interface WelcomeScreenProps {
  onEnterApp: () => void;
  onOpenInfo: () => void;
  onOpenSecurityCenter: () => void;
}

export const LeafBlowingAnimation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const startTime = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawLeaf = (
      x: number,
      y: number,
      size: number,
      color: string,
      rotationDeg: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((rotationDeg * Math.PI) / 180);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * 0.75, -size * 0.25, 0, size);
      ctx.quadraticCurveTo(-size * 0.75, -size * 0.25, 0, -size);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const p1 = (elapsed % 4500) / 4500;
      const p2 = (elapsed % 5800) / 5800;
      const p3 = (elapsed % 6500) / 6500;
      const cycle = (elapsed % 12000) / 12000;

      const count = cycle < 0.35 ? 3 : cycle < 0.7 ? 2 : 1;
      const leafGreen = '#4ADE80';
      const leafBrown = '#D97706';

      if (count >= 1) {
        const x = w * (1 - p1) + Math.sin(p1 * 12) * 30;
        const y = h * p1 * 0.85 + Math.cos(p1 * 8) * 20;
        drawLeaf(x, y, 11, leafGreen, p1 * 360);
      }
      if (count >= 2) {
        const x = w * p2 + Math.sin(p2 * 10) * 25;
        const y = h * (p2 * 0.75 + 0.1) + Math.cos(p2 * 9) * 18;
        drawLeaf(x, y, 9.5, leafBrown, -p2 * 300);
      }
      if (count >= 3) {
        const x = w * (1 - (p3 * 0.8 + 0.1)) + Math.sin(p3 * 14) * 35;
        const y = h * (p3 * 0.9) + Math.cos(p3 * 11) * 22;
        drawLeaf(x, y, 8, leafGreen, p3 * 480);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onEnterApp,
  onOpenInfo,
  onOpenSecurityCenter,
}) => {
  return (
    <div
      data-testid="welcome_screen"
      className="relative flex min-h-dvh w-full flex-col overflow-hidden"
    >
      {/* Full Screen Background Image: Kunjungan Ramai di RSUD Aeramo */}
      <img
        src="/assets/drawable/img_rsud_aeramo_crowd.png"
        alt="Suasana Kunjungan di RSUD Aeramo"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Dark Gradient Vignette for readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.33) 0%, rgba(0,0,0,0) 45%, rgba(11,79,108,0.80) 100%)',
        }}
      />

      {/* Dynamic Organic Leaf Blowing Animation */}
      <LeafBlowingAnimation />

      {/* Responsive Safe-Area Content Overlay */}
      <div className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-between px-5 py-4">
        {/* Top Government Badge with Official Kabupaten Nagekeo Logo */}
        <div className="mt-2 inline-flex items-center gap-2 rounded-[24px] bg-[#0F172A]/93 px-3.5 py-1.5 shadow-md">
          <img
            src="/assets/drawable/img_logo_nagekeo.jpg"
            alt="Logo Kabupaten Nagekeo"
            className="h-6 w-6 rounded-full object-contain bg-white"
          />
          <span className="text-[11px] font-bold tracking-[0.5px] text-white">
            KABUPATEN NAGEKEO • RSUD AERAMO
          </span>
        </div>

        <div className="h-10 sm:h-12" />

        {/* Bottom Content Panel (centered & bounded for tablets/large screens) */}
        <div className="flex w-full max-w-[560px] flex-col gap-3 pb-2">
          <div className="w-full rounded-[18px] bg-[#0F172A]/87 p-[18px] text-center shadow-xl backdrop-blur-xs">
            <h1 className="text-[16px] font-extrabold text-white">
              SIPANDU RSUD AERAMO
            </h1>
            <p className="mt-0.5 text-[11px] font-medium text-[#94A3B8]">
              Sistem Informasi Pelayanan Pengaduan &amp; Aspirasi Pasien
            </p>
          </div>

          <button
            type="button"
            onClick={onEnterApp}
            data-testid="btn_enter_app"
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0B4F6C] text-[16px] font-bold text-white shadow-md transition-all hover:bg-[#093E55] active:scale-[0.99]"
          >
            <span>Masuk ke Aplikasi</span>
            <ArrowRight className="h-[18px] w-[18px]" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenInfo}
              data-testid="btn_welcome_sop"
              className="flex h-12 items-center justify-center rounded-[12px] border border-white/40 bg-white/80 text-[12px] font-bold text-[#0F172A] shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
            >
              Maklumat &amp; SOP
            </button>
            <button
              type="button"
              onClick={onOpenSecurityCenter}
              data-testid="btn_welcome_security"
              className="flex h-12 items-center justify-center gap-1 rounded-[12px] border border-white/40 bg-white/80 text-[12px] font-bold text-[#0F172A] shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
            >
              <Shield className="h-4 w-4 text-[#059669]" />
              <span>Pusat Siber</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
