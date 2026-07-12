"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CLOSING, FEATURES } from "@/lib/content";
import { trackFeatureClick, trackFeatureUnclick } from "@/lib/analytics";
import styles from "./BubblePicker.module.css";

const STORAGE_KEY = "brewadda:picks";

/** Per-bubble float choreography. One entry per FEATURE (6). */
const BUBBLES: Array<{
  lane: string;
  riseDur: string;
  riseDelay: string;
  swayDur: string;
  swayDelay: string;
  sway: string;
  scale: number;
}> = [
  { lane: "13%", riseDur: "17s", riseDelay: "-2s", swayDur: "5s", swayDelay: "0s", sway: "20px", scale: 1.0 },
  { lane: "30%", riseDur: "21s", riseDelay: "-9s", swayDur: "6.5s", swayDelay: "-1s", sway: "30px", scale: 1.08 },
  { lane: "47%", riseDur: "15s", riseDelay: "-5s", swayDur: "4.5s", swayDelay: "-2s", sway: "16px", scale: 0.93 },
  { lane: "63%", riseDur: "23s", riseDelay: "-14s", swayDur: "7s", swayDelay: "-0.5s", sway: "34px", scale: 1.05 },
  { lane: "78%", riseDur: "18s", riseDelay: "-7s", swayDur: "5.5s", swayDelay: "-3s", sway: "24px", scale: 0.97 },
  { lane: "90%", riseDur: "20s", riseDelay: "-12s", swayDur: "6s", swayDelay: "-1.5s", sway: "18px", scale: 1.02 },
];

/** Static (SSR-safe, no Math.random) decorative carbonation configs. */
const DECO: Array<{
  lane: string;
  size: string;
  dur: string;
  delay: string;
  drift: string;
  op: string;
}> = [
  { lane: "6%", size: "10px", dur: "12s", delay: "-1s", drift: "18px", op: "0.35" },
  { lane: "18%", size: "7px", dur: "9s", delay: "-4s", drift: "-14px", op: "0.4" },
  { lane: "24%", size: "16px", dur: "15s", delay: "-8s", drift: "22px", op: "0.28" },
  { lane: "36%", size: "6px", dur: "8s", delay: "-2s", drift: "10px", op: "0.45" },
  { lane: "42%", size: "12px", dur: "13s", delay: "-10s", drift: "-20px", op: "0.32" },
  { lane: "52%", size: "9px", dur: "11s", delay: "-5s", drift: "16px", op: "0.4" },
  { lane: "58%", size: "20px", dur: "17s", delay: "-13s", drift: "-24px", op: "0.24" },
  { lane: "66%", size: "7px", dur: "9.5s", delay: "-3s", drift: "12px", op: "0.42" },
  { lane: "72%", size: "13px", dur: "14s", delay: "-9s", drift: "-18px", op: "0.3" },
  { lane: "84%", size: "8px", dur: "10s", delay: "-6s", drift: "14px", op: "0.4" },
  { lane: "88%", size: "22px", dur: "18s", delay: "-15s", drift: "20px", op: "0.22" },
  { lane: "94%", size: "6px", dur: "8.5s", delay: "-1.5s", drift: "-10px", op: "0.45" },
  { lane: "12%", size: "14px", dur: "16s", delay: "-11s", drift: "20px", op: "0.28" },
  { lane: "48%", size: "6px", dur: "7.5s", delay: "-7s", drift: "-8px", op: "0.48" },
  { lane: "76%", size: "10px", dur: "12.5s", delay: "-4.5s", drift: "16px", op: "0.36" },
  { lane: "30%", size: "18px", dur: "19s", delay: "-14s", drift: "-22px", op: "0.24" },
];

export function BubblePicker() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [hasSelectedEver, setHasSelectedEver] = useState(false);
  const [popping, setPopping] = useState<string | null>(null);
  const popTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Restore this session's picks so re-renders / remounts keep the tally.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const ids: string[] = JSON.parse(raw);
        if (Array.isArray(ids) && ids.length > 0) {
          setSelected(new Set(ids));
          setHasSelectedEver(true);
        }
      }
    } catch {
      /* sessionStorage unavailable — in-memory state is enough */
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...selected]));
    } catch {
      /* ignore */
    }
  }, [selected]);

  useEffect(
    () => () => {
      if (popTimer.current) clearTimeout(popTimer.current);
    },
    [],
  );

  function toggle(id: string, title: string) {
    const isSelected = selected.has(id);
    const next = new Set(selected);

    if (isSelected) {
      next.delete(id);
      trackFeatureUnclick(id, title);
    } else {
      next.add(id);
      trackFeatureClick(id, title);
      if (!hasSelectedEver) setHasSelectedEver(true);
    }
    setSelected(next);

    // Pop feedback (re-triggerable).
    setPopping(null);
    if (popTimer.current) clearTimeout(popTimer.current);
    requestAnimationFrame(() => {
      setPopping(id);
      popTimer.current = setTimeout(() => setPopping((cur) => (cur === id ? null : cur)), 460);
    });
  }

  const count = selected.size;

  return (
    <section className="min-h-screen w-full flex flex-col items-center pt-16 pb-10 px-4 sm:px-6 bg-black">
      {/* Header */}
      <header className="text-center max-w-3xl mx-auto flex flex-col items-center gap-3">
        <p className="font-flowy text-gold" style={{ fontSize: "clamp(2rem, 6vw, 2.5rem)" }}>
          {CLOSING.kicker}
        </p>
        <h2
          className="text-over-beer font-extrabold leading-tight"
          style={{ fontSize: "clamp(2.2rem, 6vw, 4rem)" }}
        >
          {CLOSING.headline}
        </h2>
        <p className="text-white/70 text-base sm:text-lg max-w-xl">{CLOSING.sub}</p>
      </header>

      {/* Bubble field */}
      <div className={`${styles.field} mt-8 max-w-5xl mx-auto`} role="group" aria-label="Feature voting bubbles">
        {/* Decorative carbonation */}
        {DECO.map((d, i) => (
          <span
            key={`deco-${i}`}
            aria-hidden="true"
            className={styles.deco}
            style={
              {
                "--lane": d.lane,
                "--size": d.size,
                "--dur": d.dur,
                "--delay": d.delay,
                "--drift": d.drift,
                "--op": d.op,
              } as CSSProperties
            }
          />
        ))}

        {/* Feature bubbles */}
        {FEATURES.map((f, i) => {
          const b = BUBBLES[i % BUBBLES.length];
          const isSelected = selected.has(f.id);
          const riserStyle = {
            "--lane": b.lane,
            "--d": "clamp(90px, 17vw, 168px)",
            "--rise-dur": b.riseDur,
            "--rise-delay": b.riseDelay,
            "--sway": b.sway,
            "--sway-dur": b.swayDur,
            "--sway-delay": b.swayDelay,
          } as CSSProperties;

          return (
            <div key={f.id} className={styles.riser} style={riserStyle}>
              <div className={styles.swayer}>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${f.title}. ${f.blurb}${isSelected ? " (selected)" : ""}`}
                  title={f.blurb}
                  onClick={() => toggle(f.id, f.title)}
                  className={[
                    styles.bubbleBtn,
                    isSelected ? styles.selected : "",
                    popping === f.id ? styles.popping : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ "--scale": b.scale } as CSSProperties}
                >
                  <span className={styles.emoji} aria-hidden="true">
                    {f.emoji}
                  </span>
                  <span className={styles.title}>{f.title}</span>
                  {isSelected && (
                    <span className={styles.check} aria-hidden="true">
                      ✓
                    </span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live tally */}
      <div className="mt-6 text-center flex flex-col items-center gap-2" aria-live="polite">
        <p className="text-white font-bold text-lg">
          <span className="text-gold-bright">{count}</span> of {FEATURES.length} picked
        </p>
        {hasSelectedEver && (
          <p className={`${styles.cheers} text-white/80 text-sm sm:text-base`}>
            Cheers! 🍻 Your picks are shaping BrewAdda.
          </p>
        )}
      </div>
    </section>
  );
}
