import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BlackevilLogo } from '../../components/shared/BlackevilLogo';
import { ActionButton } from '../../components/shared/UI';

export function LoginPage() {
  const { signIn, toast } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState('nadia.rahman@aegis-meridian.example');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [resetNotice, setResetNotice] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
      );
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const nodes = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      accent: i % 5 === 0,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!prefersReduced) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
          if (a.y < 0 || a.y > canvas.height) a.vy *= -1;
        }
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170) {
            ctx.strokeStyle =
              a.accent || b.accent
                ? `rgba(225, 29, 72, ${(1 - dist / 170) * 0.22})`
                : `rgba(133, 135, 151, ${(1 - dist / 170) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = a.accent ? 'rgba(217, 70, 239, 0.55)' : 'rgba(225, 29, 72, 0.45)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.accent ? 2.2 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Enter both email and password or select demo access below.');
      return;
    }
    setError('');
    signIn(email, remember);
    toast('Entered simulated BLACKEVIL demo console.', 'info');
  };

  return (
    <div className="relative min-h-screen bg-[#08090D] text-[#F8FAFC] flex items-center justify-center px-4 py-10 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 opacity-80"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(225,29,72,0.12),transparent_42%),radial-gradient(circle_at_82%_80%,rgba(217,70,239,0.08),transparent_45%)]"
        aria-hidden="true"
      />

      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden border border-[#232531] bg-[#101116]/95 backdrop-blur-sm"
      >
        {/* Left brand panel */}
        <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#232531]">
          <div>
            <BlackevilLogo />
            <h1 className="mt-10 font-display text-3xl sm:text-[38px] font-semibold leading-[1.12] tracking-tight text-[#F8FAFC]">
              Detect beyond alerts. Defend beyond expectations.
            </h1>
            <p className="mt-4 text-sm text-[#858797] leading-relaxed max-w-md">
              Unified SOC command workspace for multi-stage attack chain reconstruction,
              behavioral anomaly analysis, graph investigation, and simulated incident response.
            </p>
          </div>

          <div className="mt-10 pt-5 border-t border-[#232531] space-y-2 text-xs text-[#858797]">
            <div className="flex items-center justify-between gap-2">
              <span>Workspace</span>
              <span className="font-mono text-[#F8FAFC]">Aegis Meridian Corp</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Platform</span>
              <span className="text-[#D946EF]">BLACKEVIL Intelligence</span>
            </div>
          </div>
        </div>

        {/* Right sign-in panel */}
        <div className="lg:col-span-6 p-8 sm:p-10 bg-[#15161D]/90 flex flex-col justify-center">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
              Sign in to Command Centre
            </h2>
            <p className="mt-1.5 text-xs text-[#858797] leading-relaxed">
              Enter your analyst credentials or jump straight into the workspace console below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-[#C8CBD8] mb-1.5">
                Analyst Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0C0D12] border border-[#2A2D3B] text-[#F8FAFC] placeholder:text-[#5F6272] focus:border-[#E11D48] focus:outline-none"
                placeholder="analyst@enterprise.example"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-xs font-medium text-[#C8CBD8]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setResetNotice((v) => !v)}
                  className="text-xs text-[#E11D48] hover:text-[#FF3355] cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-lg bg-[#0C0D12] border border-[#2A2D3B] text-[#F8FAFC] placeholder:text-[#5F6272] focus:border-[#E11D48] focus:outline-none"
                  placeholder="Enter demo password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#858797] hover:text-[#F8FAFC] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {resetNotice && (
              <div className="px-3 py-2 rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 text-xs text-[#FCD34D]">
                Password recovery is disabled in demo mode. Use Demo Access below to inspect the platform.
              </div>
            )}

            {error && (
              <div className="px-3 py-2 rounded-lg border border-[#E11D48]/40 bg-[#E11D48]/10 text-xs text-[#FF8095]">
                {error}
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-[#858797] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-[#323546] accent-[#E11D48]"
              />
              Remember demo session in this browser
            </label>

            <ActionButton type="submit" variant="primary" className="w-full py-2.5 text-sm">
              Sign in
              <ArrowRight className="w-4 h-4" />
            </ActionButton>
          </form>

          <div className="mt-4 pt-4 border-t border-[#232531]">
            <ActionButton
              variant="secondary"
              className="w-full py-2.5 bg-[#1C1E28] border-[#323546] text-[#F8FAFC] hover:bg-[#232634]"
              onClick={() => {
                signIn('nadia.rahman@aegis-meridian.example', true);
                toast('Signed in with simulated SOC Lead demo account.', 'success');
              }}
            >
              Enter Demo Access
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
