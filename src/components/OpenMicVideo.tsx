import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// ─── Color Palette ────────────────────────────────────────────────────────────
const NAVY = "#0a0e1a";
const TEAL = "#00d4ff";
const AMBER = "#ffb347";
const WHITE = "#ffffff";

// ─── Pseudo-random helper (deterministic by seed) ────────────────────────────
function pr(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

// ─── Floating Particle ───────────────────────────────────────────────────────
const Particle: React.FC<{ index: number; frame: number }> = ({ index, frame }) => {
  const x = pr(index) * 1080;
  const speed = 0.28 + pr(index + 100) * 0.85;
  const size = 1.5 + pr(index + 200) * 3.5;
  const baseOpacity = 0.14 + pr(index + 300) * 0.52;
  const phase = pr(index + 400) * Math.PI * 2;
  const color = index % 3 === 0 ? TEAL : index % 3 === 1 ? AMBER : WHITE;

  // Continuous upward drift that loops from bottom
  const totalRange = 1280;
  const yStart = pr(index + 500) * 1080;
  const yRaw = yStart - frame * speed;
  const y = ((yRaw % totalRange) + totalRange) % totalRange;

  const twinkle = 0.6 + 0.4 * Math.sin(frame * 0.055 + phase);
  const fadeIn = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: color,
        opacity: baseOpacity * twinkle * fadeIn,
        boxShadow: `0 0 ${size * 2}px ${color}`,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── Sound Wave Equalizer Bars ───────────────────────────────────────────────
const SoundWave: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const barCount = 34;
  const containerWidth = 860;
  const barWidth = 14;
  const maxHeight = 90;
  const barSpacing = (containerWidth - barCount * barWidth) / (barCount - 1);

  const glowMult = interpolate(frame, [360, 450], [1, 1.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: 118,
        left: (1080 - containerWidth) / 2,
        width: containerWidth,
        display: "flex",
        alignItems: "flex-end",
        opacity,
        pointerEvents: "none",
      }}
    >
      {Array.from({ length: barCount }, (_, i) => {
        // Layered sine waves for organic, musical motion
        const wave =
          Math.abs(Math.sin(frame * 0.11 + i * 0.38)) * 0.55 +
          Math.abs(Math.sin(frame * 0.07 + i * 0.72 + 1.4)) * 0.3 +
          Math.abs(Math.sin(frame * 0.19 + i * 0.22 + 2.9)) * 0.15;
        const barHeight = Math.max(4, maxHeight * wave);
        const color = i % 2 === 0 ? TEAL : AMBER;
        const glowPx = 8 * glowMult;

        return (
          <div
            key={i}
            style={{
              width: barWidth,
              height: barHeight,
              backgroundColor: color,
              marginRight: i < barCount - 1 ? barSpacing : 0,
              borderRadius: "3px 3px 0 0",
              opacity: 0.8,
              boxShadow: `0 0 ${glowPx}px ${color}, 0 0 ${glowPx * 2}px ${color}40`,
            }}
          />
        );
      })}
    </div>
  );
};

// ─── Microphone SVG ───────────────────────────────────────────────────────────
const MicrophoneIcon: React.FC<{ frame: number; scale: number; glowAmount: number }> = ({
  frame,
  scale,
  glowAmount,
}) => {
  // Subtle breathing
  const breathe = 1 + 0.028 * Math.sin(frame * 0.055);

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: "50%",
        transform: `translateX(-50%) scale(${scale * breathe})`,
        transformOrigin: "top center",
      }}
    >
      <svg
        width="112"
        height="184"
        viewBox="0 0 112 184"
        style={{
          overflow: "visible",
          filter: `drop-shadow(0 0 ${glowAmount * 18}px ${TEAL}) drop-shadow(0 0 ${glowAmount * 38}px ${TEAL}65)`,
        }}
      >
        {/* Mic body */}
        <rect x="28" y="5" width="56" height="88" rx="28" fill={TEAL} />
        {/* Subtle grille lines */}
        <line x1="28" y1="34" x2="84" y2="34" stroke={NAVY} strokeWidth="2.5" opacity="0.32" />
        <line x1="28" y1="53" x2="84" y2="53" stroke={NAVY} strokeWidth="2.5" opacity="0.32" />
        <line x1="28" y1="72" x2="84" y2="72" stroke={NAVY} strokeWidth="2.5" opacity="0.32" />
        {/* Stand arc */}
        <path
          d="M10 93 Q10 150 56 150 Q102 150 102 93"
          stroke={TEAL}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        {/* Pole */}
        <line x1="56" y1="150" x2="56" y2="172" stroke={TEAL} strokeWidth="6" strokeLinecap="round" />
        {/* Base */}
        <line x1="28" y1="172" x2="84" y2="172" stroke={TEAL} strokeWidth="7" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ─── Animated Background ─────────────────────────────────────────────────────
const AnimatedBackground: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = 0.27 + 0.10 * Math.sin(frame * 0.034);
  const lateBoost = interpolate(frame, [360, 450], [1, 1.65], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const alpha = Math.round(Math.min(255, pulse * lateBoost * 255))
    .toString(16)
    .padStart(2, "0");

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 72% 58% at 50% 38%, ${TEAL}${alpha} 0%, ${NAVY} 68%)`,
        backgroundColor: NAVY,
      }}
    />
  );
};

// ─── Vignette Overlay ────────────────────────────────────────────────────────
const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.60) 100%)",
      pointerEvents: "none",
    }}
  />
);

// ─── Bottom Event Strip ───────────────────────────────────────────────────────
const BottomStrip: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.115);
  const lateGlow = interpolate(frame, [360, 450], [1, 2.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowPx = 13 * pulse * lateGlow;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 112,
        background: `linear-gradient(135deg, ${TEAL}26, ${AMBER}26)`,
        borderTop: `1.5px solid ${TEAL}50`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          fontSize: 31,
          fontWeight: 700,
          color: WHITE,
          letterSpacing: "7px",
          textTransform: "uppercase" as const,
          fontFamily: "'Trebuchet MS', 'Arial Black', sans-serif",
          textShadow: `0 0 ${glowPx}px ${AMBER}, 0 0 ${glowPx * 2}px ${AMBER}50`,
        }}
      >
        EVERY THURSDAY • 8PM
      </div>
    </div>
  );
};

// ─── Main Composition ─────────────────────────────────────────────────────────
export const OpenMicVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── 0–30: Fade in from black ─────────────────────────────────────────────
  const fadeIn = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });

  // ── 30–90: Mic enters with spring ───────────────────────────────────────
  const micSpring = spring({ frame: frame - 30, fps, config: { damping: 18, stiffness: 80, mass: 1.2 } });
  const micScale = interpolate(micSpring, [0, 1], [0, 1]);
  const micGlow =
    interpolate(frame, [30, 90, 360, 450], [0, 1, 1, 1.95], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) +
    0.12 * Math.sin(frame * 0.08);

  // ── 90–150: "OPEN MIC" bold spring entrance ──────────────────────────────
  const openMicSpring = spring({ frame: frame - 90, fps, config: { damping: 14, stiffness: 195 } });
  const openMicScale = interpolate(openMicSpring, [0, 1], [0.75, 1]);
  const openMicOpacity = interpolate(frame, [90, 118], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── 180–220: "at the" elegant fade in ───────────────────────────────────
  const atTheOpacity = interpolate(frame, [180, 218], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── 210–270: "DOLPHIN" letter-by-letter slam ────────────────────────────
  const dolphinText = "DOLPHIN";
  const dolphinStartFrame = 210;

  // ── 238–450: Decorative divider ──────────────────────────────────────────
  const dividerOpacity = interpolate(frame, [238, 264], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── 252–360: Subtitle types in character by character ────────────────────
  const subtitleText = "Live Music  ·  Good Vibes  ·  All Welcome";
  const subtitleStartFrame = 252;
  const subtitleOpacity = interpolate(frame, [252, 282], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const charsToShow = Math.min(
    subtitleText.length,
    Math.max(0, Math.floor((frame - subtitleStartFrame) * 0.55)),
  );

  // ── 240–450: Sound wave and bottom strip ────────────────────────────────
  const waveOpacity = interpolate(frame, [240, 272], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stripOpacity = interpolate(frame, [244, 276], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── 360–450: Everything intensifies, slow zoom-out ───────────────────────
  const lateGlow = interpolate(frame, [360, 432], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoomScale = interpolate(frame, [360, 450], [1, 0.925], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: NAVY, overflow: "hidden" }}>
      {/* Layer 1: Animated radial background */}
      <AnimatedBackground frame={frame} />

      {/* Layer 2: Floating stage-light particles */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {Array.from({ length: 55 }, (_, i) => (
          <Particle key={i} index={i} frame={frame} />
        ))}
      </AbsoluteFill>

      {/* Layer 3: Cinematic vignette */}
      <Vignette />

      {/* Layer 4: Main content — zoom-out wrapper for finale */}
      <AbsoluteFill
        style={{
          transform: `scale(${zoomScale})`,
          transformOrigin: "center center",
        }}
      >
        {/* Sound wave equalizer at bottom */}
        <SoundWave frame={frame} opacity={waveOpacity} />

        {/* Microphone icon */}
        {frame >= 30 && (
          <MicrophoneIcon frame={frame} scale={micScale} glowAmount={micGlow} />
        )}

        {/* Text stack — anchored from top: 255 */}
        <div
          style={{
            position: "absolute",
            top: 255,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* "OPEN MIC" */}
          {frame >= 90 && (
            <div
              style={{
                fontSize: 108,
                fontWeight: 900,
                color: TEAL,
                letterSpacing: "2px",
                lineHeight: 1,
                opacity: openMicOpacity,
                transform: `scale(${openMicScale})`,
                fontFamily: "Impact, 'Arial Black', sans-serif",
                textShadow: `0 0 ${22 + lateGlow * 24}px ${TEAL}, 0 0 ${56 + lateGlow * 44}px ${TEAL}50`,
              }}
            >
              OPEN MIC
            </div>
          )}

          {/* "at the" */}
          {frame >= 180 && (
            <div
              style={{
                fontSize: 36,
                fontWeight: 300,
                color: WHITE,
                letterSpacing: "11px",
                textTransform: "uppercase" as const,
                opacity: atTheOpacity * 0.80,
                marginTop: 12,
                marginBottom: 4,
                fontFamily: "'Trebuchet MS', Helvetica, sans-serif",
              }}
            >
              at the
            </div>
          )}

          {/* "DOLPHIN" — letter slam, staggered */}
          {frame >= dolphinStartFrame && (
            <div
              style={{
                display: "flex",
                fontSize: 105,
                fontWeight: 900,
                color: AMBER,
                letterSpacing: "8px",
                lineHeight: 1,
                fontFamily: "Impact, 'Arial Black', sans-serif",
                textShadow: `0 0 ${22 + lateGlow * 24}px ${AMBER}, 0 0 ${56 + lateGlow * 44}px ${AMBER}50`,
              }}
            >
              {dolphinText.split("").map((char, i) => {
                const lf = frame - dolphinStartFrame - i * 4;
                const ls = spring({
                  frame: lf,
                  fps,
                  config: { damping: 10, stiffness: 235, mass: 0.8 },
                });
                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      transform: `translateY(${interpolate(ls, [0, 1], [72, 0])}px)`,
                      opacity: interpolate(lf, [0, 7], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }),
                    }}
                  >
                    {char}
                  </span>
                );
              })}
            </div>
          )}

          {/* Teal divider line */}
          {frame >= 238 && (
            <div
              style={{
                width: 320,
                height: 2,
                marginTop: 24,
                marginBottom: 20,
                background: `linear-gradient(90deg, transparent, ${TEAL}, transparent)`,
                boxShadow: `0 0 10px ${TEAL}`,
                opacity: dividerOpacity,
              }}
            />
          )}

          {/* Subtitle typewriter */}
          {frame >= subtitleStartFrame && (
            <div
              style={{
                fontSize: 25,
                fontWeight: 400,
                color: WHITE,
                letterSpacing: "3px",
                opacity: subtitleOpacity * 0.88,
                fontFamily: "'Trebuchet MS', Helvetica, sans-serif",
                textShadow: `0 0 8px ${WHITE}40`,
              }}
            >
              {subtitleText.slice(0, charsToShow)}
              {charsToShow < subtitleText.length && (
                <span
                  style={{
                    opacity: Math.floor(frame * 0.08) % 2 === 0 ? 1 : 0,
                  }}
                >
                  |
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom event strip */}
        <BottomStrip frame={frame} opacity={stripOpacity} />
      </AbsoluteFill>

      {/* Layer 5: Black fade-in overlay (clears by frame 30) */}
      <AbsoluteFill
        style={{
          backgroundColor: "#000000",
          opacity: 1 - fadeIn,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
