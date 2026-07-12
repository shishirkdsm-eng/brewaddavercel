"use client";

import { useEffect, useRef } from "react";
import { HERO, STORY_SECTIONS } from "@/lib/content";
import { trackStorySectionViewed } from "@/lib/analytics";
import styles from "./ScrollExperience.module.css";

/** Height of the scroll track that drives the whole pour sequence. */
const TRACK_VH = 650;

/** Progress window (0..1) in which the hero brand/tagline are shown. */
const HERO_WINDOW_END = 0.12;

/** Progress window over which the video fades in from black. */
const VIDEO_FADE_END = 0.16;

/** Progress range across which the five story sections are distributed. */
const SECTIONS_START = 0.12;
const SECTIONS_END = 1;
/** Empty gap left between two consecutive section windows. */
const SECTION_GAP = 0.02;

/** Video scrub smoothing factor and minimum delta before reseeking. */
const SCRUB_LERP = 0.15;
const SCRUB_MIN_DELTA = 1 / 40;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Smoothstep easing for pop-in/out edges. */
function smooth(t: number) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/** Progress window occupied by story section `index` of `count`. */
function sectionWindow(index: number, count: number): [number, number] {
  const total = SECTIONS_END - SECTIONS_START;
  const span = total / count;
  const start = SECTIONS_START + index * span;
  const end = start + span - SECTION_GAP;
  return [start, end];
}

/** 0..1 visibility for a section window: ease in, hold, ease out. */
function windowVisibility(progress: number, start: number, end: number) {
  if (progress <= start || progress >= end) return 0;
  const t = (progress - start) / (end - start);
  if (t < 0.2) return smooth(t / 0.2);
  if (t > 0.8) return smooth((1 - t) / 0.2);
  return 1;
}

/** Hero is fully visible at the very top of the page, then eases out. */
function heroVisibility(progress: number) {
  if (progress >= HERO_WINDOW_END) return 0;
  const t = progress / HERO_WINDOW_END;
  if (t < 0.55) return 1;
  return smooth(1 - (t - 0.55) / 0.45);
}

/** Video starts invisible (pure black) and eases into view as the user scrolls. */
function videoVisibility(progress: number) {
  if (progress <= 0) return 0;
  if (progress >= VIDEO_FADE_END) return 1;
  return smooth(progress / VIDEO_FADE_END);
}

export function ScrollExperience() {
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroGroupRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sectionViewFired = useRef<Set<number>>(new Set());

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let reducedMotion = reducedMotionQuery.matches;
    const handleMotionChange = () => {
      reducedMotion = reducedMotionQuery.matches;
    };
    reducedMotionQuery.addEventListener("change", handleMotionChange);

    const video = videoRef.current;
    let duration = 0;
    const handleLoadedMetadata = () => {
      duration = video?.duration || 0;
    };
    video?.addEventListener("loadedmetadata", handleLoadedMetadata);
    if (video && video.readyState >= 1 && video.duration) {
      duration = video.duration;
    }

    let displayedTime = 0;
    let rafId = 0;

    const setFade = (
      el: HTMLDivElement | null,
      visibility: number,
      opacityOnly = false
    ) => {
      if (!el) return;
      el.style.opacity = String(visibility);
      el.style.pointerEvents = visibility > 0.5 ? "auto" : "none";
      el.style.visibility = visibility > 0.01 ? "visible" : "hidden";
      if (!opacityOnly) {
        const translate = reducedMotion ? 0 : (1 - visibility) * 30;
        const scale = reducedMotion ? 1 : 0.96 + 0.04 * visibility;
        el.style.transform = `translateY(${translate}px) scale(${scale})`;
      }
    };

    const setTransformOnly = (el: HTMLDivElement | null, visibility: number) => {
      if (!el) return;
      const translate = reducedMotion ? 0 : (1 - visibility) * 24;
      el.style.transform = `translateY(${translate}px)`;
    };

    const tick = () => {
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const viewportH = window.innerHeight;
        const scrollable = rect.height - viewportH;
        const scrolled = clamp(-rect.top, 0, scrollable > 0 ? scrollable : 1);
        const progress = scrollable > 0 ? scrolled / scrollable : 0;

        // Drive the video scrub with a lerped displayed time.
        const currentVideo = videoRef.current;
        if (currentVideo && duration > 0) {
          const targetTime = progress * duration;
          displayedTime = reducedMotion
            ? targetTime
            : lerp(displayedTime, targetTime, SCRUB_LERP);
          if (Math.abs(currentVideo.currentTime - displayedTime) > SCRUB_MIN_DELTA) {
            currentVideo.currentTime = displayedTime;
          }
          currentVideo.style.opacity = String(videoVisibility(progress));
        }

        // Hero pop-in/out.
        const heroVis = heroVisibility(progress);
        setFade(heroGroupRef.current, heroVis, true);
        setTransformOnly(heroTextRef.current, heroVis);

        // Story sections.
        STORY_SECTIONS.forEach((section, index) => {
          const [start, end] = sectionWindow(index, STORY_SECTIONS.length);
          const vis = windowVisibility(progress, start, end);
          setFade(sectionRefs.current[index], vis);
          if (vis > 0.5 && !sectionViewFired.current.has(index)) {
            sectionViewFired.current.add(index);
            trackStorySectionViewed(section.id, section.headline, index);
          }
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
      video?.removeEventListener("loadedmetadata", handleLoadedMetadata);
    };
  }, []);

  return (
    <section
      ref={trackRef}
      className={styles.track}
      style={{ height: `${TRACK_VH}vh` }}
      aria-label={`${HERO.brand} — ${HERO.tagline}`}
    >
      <div className={styles.stage}>
        <video
          ref={videoRef}
          className={styles.video}
          style={{ opacity: 0 }}
          src="/beer-scrub.mp4"
          poster="/beer-poster.jpg"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div className={styles.vignette} aria-hidden="true" />
        <div className={styles.bottomFade} aria-hidden="true" />

        <div ref={heroGroupRef} className={styles.heroGroup}>
          <div ref={heroTextRef} className={styles.heroText}>
            <h1 className={`font-flowy ${styles.brand}`}>{HERO.brand}</h1>
            <p className={styles.tagline}>{HERO.tagline}</p>
          </div>
          <div className={styles.scrollHint}>
            <span>{HERO.scrollHint}</span>
            <span className={styles.chevron} aria-hidden="true" />
          </div>
        </div>

        {STORY_SECTIONS.map((s, index) => (
          <div
            key={s.id}
            ref={(el) => {
              sectionRefs.current[index] = el;
            }}
            className={styles.section}
            style={{ opacity: 0, visibility: "hidden" }}
          >
            <p className={`font-flowy ${styles.kicker}`}>{s.kicker}</p>
            <h2 className={`text-over-beer ${styles.headline}`}>
              {s.headline}
            </h2>
            <p className={styles.sub}>{s.sub}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
