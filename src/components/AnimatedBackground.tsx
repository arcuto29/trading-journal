import { useAppStore } from '@/stores/appStore'

/**
 * ANIMATED BACKGROUNDS — one per theme, all full-screen, all VISIBLE.
 * Not subtle. Actually animated. Fills the entire window.
 * 
 * Each theme has its own distinct animated background:
 * - Horizon: Drifting aurora bands (blue/amber gradients sweeping across)
 * - Midnight: Pulsing red/blue metallic embers on pure black
 * - Arctic: Slow-moving ice fog with cyan particle drift
 * - Ember: Rising heat waves with orange/gold gradient flow
 * - Phantom: Swirling purple mist with pink light streaks
 * - Terminal: Matrix-style falling data streams (green)
 */
export function AnimatedBackground() {
  const { theme } = useAppStore()

  return (
    <>
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: 'var(--bg)',
      }}>
        {/* Main animated layer */}
        <div className={`animated-bg animated-bg-${theme}`} />
        {/* Secondary floating particles / accents */}
        <div className={`animated-bg-accent animated-bg-accent-${theme}`} />
      </div>

      {/* Keyframes + per-theme styles */}
      <style>{`
        .animated-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .animated-bg-accent {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        /* ═══ HORIZON — Aurora sweep ═══ */
        .animated-bg-horizon {
          background: 
            radial-gradient(ellipse 80% 60% at 20% 40%, rgba(14, 165, 233, 0.15) 0%, transparent 60%),
            radial-gradient(ellipse 70% 50% at 80% 60%, rgba(245, 158, 11, 0.1) 0%, transparent 55%),
            radial-gradient(ellipse 90% 50% at 50% 90%, rgba(14, 165, 233, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 60% 10%, rgba(245, 158, 11, 0.06) 0%, transparent 50%);
          animation: horizon-sweep 20s ease-in-out infinite alternate;
        }
        .animated-bg-accent-horizon {
          background:
            radial-gradient(2px 2px at 10% 15%, rgba(14, 165, 233, 0.6) 0%, transparent 100%),
            radial-gradient(2px 2px at 30% 45%, rgba(245, 158, 11, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 50% 25%, rgba(14, 165, 233, 0.5) 0%, transparent 100%),
            radial-gradient(2px 2px at 70% 65%, rgba(245, 158, 11, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 90% 35%, rgba(14, 165, 233, 0.4) 0%, transparent 100%),
            radial-gradient(2px 2px at 20% 75%, rgba(245, 158, 11, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 60% 85%, rgba(14, 165, 233, 0.3) 0%, transparent 100%),
            radial-gradient(2px 2px at 80% 10%, rgba(245, 158, 11, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 45% 55%, rgba(14, 165, 233, 0.4) 0%, transparent 100%),
            radial-gradient(2px 2px at 5% 50%, rgba(245, 158, 11, 0.3) 0%, transparent 100%);
          animation: stars-drift 8s ease-in-out infinite alternate;
        }
        @keyframes horizon-sweep {
          0% { transform: translate(-5%, -3%) rotate(0deg); }
          100% { transform: translate(5%, 3%) rotate(2deg); }
        }

        /* ═══ MIDNIGHT — Red/blue embers on OLED black ═══ */
        .animated-bg-midnight {
          background:
            radial-gradient(ellipse 50% 50% at 30% 40%, rgba(239, 68, 68, 0.1) 0%, transparent 50%),
            radial-gradient(ellipse 60% 40% at 70% 60%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse 40% 60% at 50% 20%, rgba(239, 68, 68, 0.05) 0%, transparent 50%);
          animation: midnight-pulse 8s ease-in-out infinite alternate;
        }
        .animated-bg-accent-midnight {
          background:
            radial-gradient(2px 2px at 20% 30%, rgba(239, 68, 68, 0.6) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 60% 20%, rgba(59, 130, 246, 0.5) 0%, transparent 100%),
            radial-gradient(2px 2px at 80% 50%, rgba(239, 68, 68, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 40% 70%, rgba(59, 130, 246, 0.5) 0%, transparent 100%),
            radial-gradient(2px 2px at 10% 80%, rgba(239, 68, 68, 0.3) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 90% 85%, rgba(59, 130, 246, 0.4) 0%, transparent 100%);
          animation: ember-float 6s ease-in-out infinite alternate;
        }
        @keyframes midnight-pulse {
          0% { transform: translate(0%, 0%) scale(1); opacity: 0.8; }
          100% { transform: translate(2%, -2%) scale(1.05); opacity: 1; }
        }

        /* ═══ ARCTIC — Ice fog drift ═══ */
        .animated-bg-arctic {
          background:
            radial-gradient(ellipse 100% 60% at 40% 50%, rgba(34, 211, 238, 0.1) 0%, transparent 60%),
            radial-gradient(ellipse 70% 80% at 70% 30%, rgba(226, 232, 240, 0.05) 0%, transparent 50%),
            radial-gradient(ellipse 80% 50% at 20% 80%, rgba(34, 211, 238, 0.07) 0%, transparent 50%);
          animation: arctic-drift 25s linear infinite;
        }
        .animated-bg-accent-arctic {
          background:
            radial-gradient(2px 2px at 10% 20%, rgba(34, 211, 238, 0.6) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 30% 50%, rgba(226, 232, 240, 0.4) 0%, transparent 100%),
            radial-gradient(2px 2px at 50% 10%, rgba(34, 211, 238, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 70% 60%, rgba(226, 232, 240, 0.3) 0%, transparent 100%),
            radial-gradient(2px 2px at 90% 30%, rgba(34, 211, 238, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 60% 90%, rgba(34, 211, 238, 0.3) 0%, transparent 100%),
            radial-gradient(2px 2px at 20% 80%, rgba(226, 232, 240, 0.4) 0%, transparent 100%);
          animation: stars-drift 10s ease-in-out infinite alternate;
        }
        @keyframes arctic-drift {
          0% { transform: translate(0%, 0%) rotate(0deg); }
          100% { transform: translate(-3%, 2%) rotate(3deg); }
        }

        /* ═══ EMBER — Rising heat waves ═══ */
        .animated-bg-ember {
          background:
            radial-gradient(ellipse 70% 50% at 50% 80%, rgba(249, 115, 22, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse 50% 60% at 30% 50%, rgba(234, 179, 8, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse 60% 40% at 80% 30%, rgba(249, 115, 22, 0.06) 0%, transparent 50%);
          animation: ember-rise 15s ease-in-out infinite alternate;
        }
        .animated-bg-accent-ember {
          background:
            radial-gradient(2.5px 2.5px at 25% 70%, rgba(249, 115, 22, 0.6) 0%, transparent 100%),
            radial-gradient(2px 2px at 50% 60%, rgba(234, 179, 8, 0.5) 0%, transparent 100%),
            radial-gradient(2px 2px at 75% 80%, rgba(249, 115, 22, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 15% 40%, rgba(234, 179, 8, 0.4) 0%, transparent 100%),
            radial-gradient(2px 2px at 85% 50%, rgba(249, 115, 22, 0.5) 0%, transparent 100%),
            radial-gradient(2px 2px at 40% 30%, rgba(234, 179, 8, 0.3) 0%, transparent 100%);
          animation: ember-float 5s ease-in-out infinite alternate;
        }
        @keyframes ember-rise {
          0% { transform: translate(0%, 5%) scale(1); }
          100% { transform: translate(2%, -5%) scale(1.08); }
        }

        /* ═══ PHANTOM — Purple mist swirl ═══ */
        .animated-bg-phantom {
          background:
            radial-gradient(ellipse 80% 60% at 60% 40%, rgba(168, 85, 247, 0.12) 0%, transparent 50%),
            radial-gradient(ellipse 50% 70% at 30% 70%, rgba(236, 72, 153, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse 70% 40% at 80% 80%, rgba(168, 85, 247, 0.06) 0%, transparent 50%);
          animation: phantom-swirl 18s ease-in-out infinite alternate;
        }
        .animated-bg-accent-phantom {
          background:
            radial-gradient(2px 2px at 20% 30%, rgba(168, 85, 247, 0.6) 0%, transparent 100%),
            radial-gradient(2px 2px at 50% 20%, rgba(236, 72, 153, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 70% 50%, rgba(168, 85, 247, 0.4) 0%, transparent 100%),
            radial-gradient(2px 2px at 30% 70%, rgba(236, 72, 153, 0.4) 0%, transparent 100%),
            radial-gradient(2px 2px at 80% 80%, rgba(168, 85, 247, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 60% 60%, rgba(236, 72, 153, 0.3) 0%, transparent 100%);
          animation: stars-drift 7s ease-in-out infinite alternate;
        }
        @keyframes phantom-swirl {
          0% { transform: translate(-3%, 0%) rotate(0deg); }
          100% { transform: translate(3%, -3%) rotate(4deg); }
        }

        /* ═══ TERMINAL — Matrix data rain ═══ */
        .animated-bg-terminal {
          background:
            radial-gradient(ellipse 40% 80% at 20% 50%, rgba(34, 197, 94, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse 30% 90% at 50% 50%, rgba(132, 204, 22, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse 40% 70% at 80% 50%, rgba(34, 197, 94, 0.07) 0%, transparent 50%);
          animation: terminal-scan 10s linear infinite;
        }
        .animated-bg-accent-terminal {
          background:
            radial-gradient(1.5px 1.5px at 10% 15%, rgba(34, 197, 94, 0.7) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 25% 35%, rgba(132, 204, 22, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 40% 55%, rgba(34, 197, 94, 0.6) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 55% 75%, rgba(132, 204, 22, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 70% 25%, rgba(34, 197, 94, 0.5) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 85% 45%, rgba(132, 204, 22, 0.6) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 15% 85%, rgba(34, 197, 94, 0.4) 0%, transparent 100%),
            radial-gradient(1.5px 1.5px at 90% 65%, rgba(34, 197, 94, 0.5) 0%, transparent 100%);
          animation: terminal-flicker 3s steps(4) infinite;
        }
        @keyframes terminal-scan {
          0% { transform: translateY(0%); }
          100% { transform: translateY(-5%); }
        }
        @keyframes terminal-flicker {
          0%, 100% { opacity: 0.7; }
          25% { opacity: 1; }
          50% { opacity: 0.6; }
          75% { opacity: 0.9; }
        }

        /* ═══ SHARED ═══ */
        @keyframes stars-drift {
          0% { transform: translate(0, 0); opacity: 0.5; }
          100% { transform: translate(3px, -2px); opacity: 1; }
        }
        @keyframes ember-float {
          0% { transform: translateY(0); opacity: 0.6; }
          100% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </>
  )
}
