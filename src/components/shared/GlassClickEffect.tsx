import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface RippleBurst {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * Global frosted-glass click feedback wave that triggers smoothly whenever
 * any button in the workspace is clicked.
 */
export function GlassClickEffect() {
  const [bursts, setBursts] = useState<RippleBurst[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button');
      if (!btn || btn.disabled) return;

      const rect = btn.getBoundingClientRect();
      const size = Math.max(Math.min(Math.max(rect.width, rect.height) * 0.85, 110), 42);
      const id = Date.now() + Math.random();

      setBursts((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY, size }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 480);
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 0.55, scale: 0.25 }}
            animate={{ opacity: 0, scale: 1.55 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              left: b.x - b.size / 2,
              top: b.y - b.size / 2,
              width: b.size,
              height: b.size,
              borderRadius: '9999px',
              background:
                'radial-gradient(circle, rgba(255,255,255,0.42) 0%, rgba(225,29,72,0.22) 48%, rgba(217,70,239,0.06) 76%, transparent 100%)',
              border: '1px solid rgba(255,255,255,0.35)',
              backdropFilter: 'blur(4px)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
