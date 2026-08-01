/**
 * Animated Background for Rewind
 * 
 * Renders via inline styles so Tailwind purging can't remove them.
 * Creates a subtle horizon glow + drifting light + grain texture.
 */
export function AnimatedBackground() {
  return (
    <>
      {/* Horizon glow — radial gradients that breathe upward from bottom */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            bottom: '-20%',
            left: '-10%',
            right: '-10%',
            height: '70%',
            background: `
              radial-gradient(ellipse 100% 50% at 50% 100%, var(--glow, rgba(14, 165, 233, 0.07)) 0%, transparent 70%),
              radial-gradient(ellipse 70% 35% at 30% 90%, var(--glow-secondary, rgba(245, 158, 11, 0.04)) 0%, transparent 60%),
              radial-gradient(ellipse 50% 30% at 75% 95%, var(--glow, rgba(14, 165, 233, 0.035)) 0%, transparent 50%)
            `,
            animation: 'horizon-breathe 10s ease-in-out infinite alternate',
          }}
        />

        {/* Top horizon line */}
        <div
          style={{
            position: 'absolute',
            bottom: '35%',
            left: '15%',
            right: '15%',
            height: '1px',
            background: `linear-gradient(to right, transparent 0%, var(--primary, rgba(14, 165, 233, 1)) 50%, transparent 100%)`,
            opacity: 0.12,
            animation: 'line-pulse 5s ease-in-out infinite',
          }}
        />

        {/* Secondary accent glow (top-right, subtle) */}
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            right: '-5%',
            width: '40%',
            height: '40%',
            background: `radial-gradient(ellipse at center, var(--glow-secondary, rgba(245, 158, 11, 0.025)) 0%, transparent 70%)`,
            animation: 'horizon-breathe 14s ease-in-out infinite alternate-reverse',
          }}
        />
      </div>

      {/* Film grain texture */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          opacity: 0.018,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* CSS Keyframes (injected inline) */}
      <style>{`
        @keyframes horizon-breathe {
          0% { opacity: 0.6; transform: translateY(0px); }
          100% { opacity: 1; transform: translateY(-6px); }
        }
        @keyframes line-pulse {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </>
  )
}
