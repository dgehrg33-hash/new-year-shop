import { Check, Lock, Sparkles, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Language, TreeOrnament, TreeProgress } from '../types/ecommerce';
import { DEFAULT_ORNAMENTS, TREE_LEVELS } from '../utils/treeGame';

interface ChristmasTreeGameProps {
  lang: Language;
  progress: TreeProgress;
  reducedMotion: boolean;
  onCopyCode?: (code: string) => void;
  onGoToCatalog?: () => void;
  labels: {
    title: string;
    subtitle: string;
    currentLevel: string;
    earnedPoints: string;
    nextMilestone: string;
    allUnlocked: string;
    ornamentsTitle: string;
    rewardsTitle: string;
    unlockedLabel: string;
    lockedLabel: string;
    requiresPts: string;
    syncNotice: string;
    simulateHint: string;
    sparkleMsg: string;
  };
}

export function ChristmasTreeGame({
  lang,
  progress,
  reducedMotion,
  onGoToCatalog,
  labels,
}: ChristmasTreeGameProps) {
  const [selectedOrnament, setSelectedOrnament] = useState<TreeOrnament>(
    progress.unlockedOrnaments[progress.unlockedOrnaments.length - 1] || DEFAULT_ORNAMENTS[0],
  );
  const [celebrateBanner, setCelebrateBanner] = useState<string | null>(null);
  const confettiRef = useRef<HTMLCanvasElement | null>(null);
  const prevUnlockedCount = useRef(progress.unlockedOrnaments.length);

  // Trigger celebratory sparkle burst when a new ornament unlocks
  useEffect(() => {
    if (progress.unlockedOrnaments.length > prevUnlockedCount.current) {
      const latest = progress.unlockedOrnaments[progress.unlockedOrnaments.length - 1];
      if (latest) {
        setSelectedOrnament(latest);
        setCelebrateBanner(`${labels.sparkleMsg} ${latest.name[lang]}`);
        triggerBurst();
      }
    }
    prevUnlockedCount.current = progress.unlockedOrnaments.length;
  }, [progress.unlockedOrnaments.length, lang, labels.sparkleMsg]);

  const triggerBurst = () => {
    const canvas = confettiRef.current;
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth);
    const h = (canvas.height = canvas.offsetHeight);
    const colors = ['#D4AF37', '#B32632', '#FFF8EC', '#2D7D5B'];
    const particles = Array.from({ length: 42 }, () => ({
      x: w / 2,
      y: h * 0.42,
      vx: (Math.random() - 0.5) * 7,
      vy: (Math.random() - 0.7) * 7,
      r: 2 + Math.random() * 3.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    }));

    let frame = 0;
    const step = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= 0.022;
        if (p.life > 0) {
          alive = true;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      frame += 1;
      if (alive && frame < 75) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(step);
  };

  const unlockedIds = new Set(progress.unlockedOrnaments.map((o) => o.id));
  const hasLights = unlockedIds.has('orn-lights');
  const hasGarland = unlockedIds.has('orn-garland');
  const hasRibbon = unlockedIds.has('orn-ribbon');
  const hasStarTop = unlockedIds.has('orn-star-top');

  return (
    <section className="mx-auto max-w-7xl px-6 py-10" data-testid="christmas-tree-game">
      <div className="flex flex-col justify-between gap-4 border-b border-[#123C2D]/15 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-4xl font-bold text-[#101B19]">{labels.title}</h1>
          <p className="mt-1.5 text-sm text-[#101B19]/70">{labels.subtitle}</p>
        </div>
        <div className="flex items-center gap-6 font-mono tabular-nums">
          <div>
            <span className="block text-[11px] uppercase tracking-wide text-[#101B19]/60">{labels.earnedPoints}</span>
            <span className="text-2xl font-bold text-[#123C2D]" data-testid="tree-points">
              {progress.points} pts
            </span>
          </div>
          <div>
            <span className="block text-[11px] uppercase tracking-wide text-[#101B19]/60">{labels.currentLevel}</span>
            <span className="text-lg font-bold text-[#B32632]">{progress.level.level} / 5</span>
          </div>
        </div>
      </div>

      {celebrateBanner && (
        <div className="mt-4 flex items-center justify-between border border-[#D4AF37] bg-[#123C2D] px-5 py-3 text-sm font-semibold text-[#FFF8EC]">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
            {celebrateBanner}
          </span>
          <button type="button" onClick={() => setCelebrateBanner(null)} className="text-xs text-[#D4AF37] underline">
            OK
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Interactive Tree Stage */}
        <div className="relative overflow-hidden border border-[#123C2D]/20 bg-gradient-to-b from-[#101B19] via-[#123C2D] to-[#0D211A] p-6 text-[#FFF8EC] lg:col-span-6">
          <canvas
            ref={confettiRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#D4AF37]">{progress.level.name[lang]}</span>
            <span className="font-mono text-[#FFF8EC]/70 tabular-nums">
              {progress.unlockedOrnaments.length} / {DEFAULT_ORNAMENTS.length}
            </span>
          </div>

          {/* Interactive SVG Christmas Tree */}
          <div className="relative mx-auto mt-4 flex max-w-sm items-center justify-center">
            <svg viewBox="0 0 320 400" className="h-auto w-full" role="img" aria-label={progress.level.name[lang]}>
              <defs>
                <radialGradient id="treeGlow" cx="50%" cy="45%" r="50%">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity={hasLights ? '0.28' : '0.06'} />
                  <stop offset="100%" stopColor="#101B19" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="foliage" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#26644B" />
                  <stop offset="100%" stopColor="#0E3024" />
                </linearGradient>
              </defs>

              {/* Soft Aura */}
              <circle cx="160" cy="185" r="145" fill="url(#treeGlow)" />

              {/* Snow Ground */}
              <ellipse cx="160" cy="366" rx="125" ry="16" fill="#FFF8EC" opacity="0.14" />

              {/* Trunk & Brass Planter */}
              <rect x="146" y="316" width="28" height="36" fill="#5A3825" />
              <path d="M126 344 L194 344 L186 374 L134 374 Z" fill="#B8902C" stroke="#D4AF37" strokeWidth="1.5" />

              {/* Layered Pine Tiers */}
              <polygon points="160,128 54,322 266,322" fill="url(#foliage)" stroke="#1E523D" strokeWidth="1.5" />
              <polygon points="160,82 76,246 244,246" fill="url(#foliage)" stroke="#1E523D" strokeWidth="1.5" />
              <polygon points="160,42 100,174 220,174" fill="url(#foliage)" stroke="#1E523D" strokeWidth="1.5" />

              {/* Garland Strand (Level 3 / Orn 7) */}
              {hasGarland && (
                <g fill="none" stroke="#FFF8EC" strokeWidth="2.2" strokeDasharray="3 5" opacity="0.85">
                  <path d="M112 152 Q160 176 208 152" />
                  <path d="M88 224 Q160 256 232 224" />
                  <path d="M68 298 Q160 330 252 298" />
                </g>
              )}

              {/* Crimson Ribbon (Level 1 / Orn 1) */}
              {hasRibbon && (
                <g fill="none" stroke="#B32632" strokeWidth="4.5" opacity="0.92">
                  <path d="M116 140 C145 162, 185 168, 214 196" />
                  <path d="M92 224 C135 256, 195 266, 238 296" />
                </g>
              )}

              {/* Warm Fairy Lights (Level 2 / Orn 3) */}
              {hasLights && (
                <g>
                  {[
                    [136, 120],
                    [184, 134],
                    [118, 178],
                    [164, 192],
                    [202, 206],
                    [96, 250],
                    [146, 266],
                    [196, 254],
                    [232, 276],
                    [82, 308],
                    [132, 304],
                    [186, 308],
                    [238, 306],
                  ].map(([cx, cy], idx) => (
                    <g key={idx} className={reducedMotion ? '' : 'animate-twinkle'}>
                      <circle cx={cx} cy={cy} r="8.5" fill="#FFE28A" opacity="0.24" />
                      <circle cx={cx} cy={cy} r="3.8" fill="#FFE28A" />
                    </g>
                  ))}
                </g>
              )}

              {/* Gift Box Under Tree (Orn 5) */}
              {unlockedIds.has('orn-gift') && (
                <g transform="translate(88, 336)">
                  <rect width="34" height="28" rx="2" fill="#B32632" stroke="#D4AF37" strokeWidth="1.2" />
                  <rect x="14" width="6" height="28" fill="#D4AF37" />
                  <rect y="11" width="34" height="6" fill="#D4AF37" />
                </g>
              )}

              {/* Ruby Bauble (Orn 2) */}
              {unlockedIds.has('orn-ball-red') && (
                <g transform="translate(122, 240)">
                  <circle r="10" fill="#B32632" stroke="#D4AF37" strokeWidth="1.2" />
                  <circle cx="-3" cy="-3" r="2.5" fill="#FFF8EC" opacity="0.55" />
                </g>
              )}

              {/* Brass Bell (Orn 4) */}
              {unlockedIds.has('orn-bell') && (
                <g transform="translate(198, 232)">
                  <path d="M-8 8 Q-8 -6 0 -8 Q8 -6 8 8 Z" fill="#D4AF37" />
                  <circle cy="10" r="2.5" fill="#FFF8EC" />
                </g>
              )}

              {/* Gold Bauble (Orn 6) */}
              {unlockedIds.has('orn-ball-gold') && (
                <g transform="translate(182, 174)">
                  <circle r="10" fill="#D4AF37" stroke="#FFF8EC" strokeWidth="1" />
                  <circle cx="-3" cy="-3" r="2.5" fill="#FFF8EC" opacity="0.65" />
                </g>
              )}

              {/* Crystal Snowflake (Orn 8) */}
              {unlockedIds.has('orn-snowflake') && (
                <g transform="translate(196, 128)" stroke="#FFF8EC" strokeWidth="1.8">
                  <line x1="-9" y1="0" x2="9" y2="0" />
                  <line x1="0" y1="-9" x2="0" y2="9" />
                  <line x1="-6" y1="-6" x2="6" y2="6" />
                  <line x1="-6" y1="6" x2="6" y2="-6" />
                </g>
              )}

              {/* Gilded Angel (Orn 9) */}
              {unlockedIds.has('orn-angel') && (
                <g transform="translate(132, 108)">
                  <polygon points="0,-6 -8,10 8,10" fill="#FFF8EC" />
                  <circle cy="-10" r="4.5" fill="#D4AF37" />
                </g>
              )}

              {/* Crown Star (Orn 10) */}
              <g transform="translate(160, 32)">
                <polygon
                  points="0,-16 4.5,-5 16,-5 6.8,2 10.5,14 0,7 -10.5,14 -6.8,2 -16,-5 -4.5,-5"
                  fill={hasStarTop ? '#D4AF37' : 'none'}
                  stroke="#D4AF37"
                  strokeWidth="1.5"
                  opacity={hasStarTop ? 1 : 0.35}
                />
              </g>
            </svg>
          </div>

          {/* Progress Bar to Next Level */}
          <div className="mt-4 border-t border-[#FFF8EC]/12 pt-4">
            <div className="flex justify-between text-xs text-[#FFF8EC]/80">
              <span>{progress.level.badge[lang]}</span>
              <span className="font-mono tabular-nums">
                {progress.nextLevel
                  ? `${progress.points} / ${progress.nextLevel.minPoints} pts`
                  : labels.allUnlocked}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden bg-[#FFF8EC]/15">
              <div
                className="h-full bg-[#D4AF37] transition-all duration-300"
                style={{ width: `${progress.progressToNextLevelPct}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-[#FFF8EC]/70">{labels.syncNotice}</p>
          </div>
        </div>

        {/* Right Side: Selected Ornament Inspector, 10 Milestones & Rewards */}
        <div className="space-y-6 lg:col-span-6">
          {/* Selected Ornament Inspector */}
          <div className="border border-[#123C2D]/15 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#B32632]">
                  {unlockedIds.has(selectedOrnament.id) ? labels.unlockedLabel : labels.lockedLabel} ·{' '}
                  {selectedOrnament.requiredPoints} {labels.requiresPts}
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#101B19]">
                  {selectedOrnament.name[lang]}
                </h2>
              </div>
              <button
                type="button"
                onClick={triggerBurst}
                className="inline-flex items-center gap-1.5 border border-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#101B19] hover:bg-[#FFF8EC]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>Sparkle</span>
              </button>
            </div>
            <p className="mt-2 text-sm text-[#101B19]/75">{selectedOrnament.description[lang]}</p>
            <p className="mt-3 text-xs font-semibold text-[#123C2D]">
              Perk: {selectedOrnament.rewardText[lang]}
            </p>
          </div>

          {/* 10 Ornaments Grid */}
          <div className="border border-[#123C2D]/15 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#101B19]">{labels.ornamentsTitle}</h2>
              <span className="text-xs text-[#101B19]/60">{labels.simulateHint}</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {DEFAULT_ORNAMENTS.map((orn) => {
                const unlocked = unlockedIds.has(orn.id);
                const active = selectedOrnament.id === orn.id;
                return (
                  <button
                    key={orn.id}
                    type="button"
                    onClick={() => setSelectedOrnament(orn)}
                    className={`flex items-center justify-between gap-3 border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#123C2D] bg-[#FFF8EC]'
                        : unlocked
                          ? 'border-[#123C2D]/20 bg-white hover:bg-[#FFF8EC]/50'
                          : 'border-[#101B19]/10 bg-[#101B19]/[0.02] text-[#101B19]/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {unlocked ? (
                        <Check className="h-4 w-4 shrink-0 text-[#123C2D]" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#101B19]/40" aria-hidden="true" />
                      )}
                      <span className="truncate font-semibold">{orn.name[lang]}</span>
                    </div>
                    <span className="shrink-0 font-mono tabular-nums">{orn.requiredPoints}p</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transparent Rewards Ladder */}
          <div className="border border-[#123C2D]/15 bg-white p-6">
            <h2 className="font-display text-xl font-bold text-[#101B19]">{labels.rewardsTitle}</h2>
            <div className="mt-4 space-y-3">
              {progress.availableRewards.map((rew) => (
                <div
                  key={rew.id}
                  className={`flex items-start justify-between gap-4 border p-3.5 text-sm ${
                    rew.unlocked ? 'border-[#123C2D]/30 bg-[#FFF8EC]/70' : 'border-[#101B19]/10 opacity-75'
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#101B19]">{rew.title[lang]}</p>
                    <p className="mt-0.5 text-xs text-[#101B19]/70">{rew.description[lang]}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#123C2D]">
                    {rew.unlocked ? '✓ Active' : `${rew.requiredPoints} pts`}
                  </span>
                </div>
              ))}
            </div>

            {/* 5 Levels Summary */}
            <div className="mt-5 border-t border-[#123C2D]/10 pt-4">
              <div className="flex flex-wrap gap-3 text-xs text-[#101B19]/70">
                {TREE_LEVELS.map((lvl) => (
                  <span
                    key={lvl.level}
                    className={`inline-flex items-center gap-1 ${
                      progress.level.level >= lvl.level ? 'font-semibold text-[#123C2D]' : ''
                    }`}
                  >
                    <Star className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                    L{lvl.level} ({lvl.minPoints}p)
                  </span>
                ))}
              </div>
            </div>

            {onGoToCatalog && (
              <button
                type="button"
                onClick={onGoToCatalog}
                className="mt-5 w-full bg-[#123C2D] py-3 text-xs font-semibold text-[#FFF8EC] hover:bg-[#0D2C21]"
              >
                {lang === 'uz'
                  ? "Xarid qilish va ball yig'ish →"
                  : lang === 'ru'
                    ? 'Перейти к покупкам за баллами →'
                    : 'Shop Eligible Items to Earn Points →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
