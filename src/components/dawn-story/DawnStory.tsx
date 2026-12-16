"use client";

import { useEffect, useRef, useState } from "react";
import { story } from "@/content/site";
import { Button } from "../Button";
import { HeroFallbackArt } from "../hero-scene/HeroFallbackArt";
import { detectQuality, shouldSkipScene } from "../hero-scene/scene/qualityProfile";
import type { StoryScene } from "./scene/createStoryScene";
import styles from "./DawnStory.module.css";

function supportsWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function DawnStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    let scene: StoryScene | null = null;
    let frame = 0;
    let cancelled = false;

    const progress = () => {
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      return travel > 0 ? Math.min(Math.max(-rect.top / travel, 0), 1) : 0;
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const p = progress();
        section.style.setProperty("--story-progress", p.toFixed(4));
        scene?.setProgress(p);
      });
    };

    const teardown = () => {
      scene?.dispose();
      scene = null;
      setActive(false);
      setReady(false);
    };

    const boot = async () => {
      if (cancelled || scene || shouldSkipScene() || !supportsWebGL()) return;
      setActive(true);
      await new Promise((r) => requestAnimationFrame(r));
      const { createStoryScene } = await import("./scene/createStoryScene");
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      try {
        scene = createStoryScene({ canvas, container: stage, quality: detectQuality(), onFirstFrame: () => setReady(true), onFailure: teardown });
        scene.setProgress(progress());
      } catch {
        teardown();
      }
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near.disconnect();
          boot();
        }
      },
      { rootMargin: "100% 0px" }
    );
    near.observe(section);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => (motion.matches ? teardown() : boot());
    motion.addEventListener("change", onMotion);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      cancelled = true;
      near.disconnect();
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      scene?.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} className={styles.story} aria-labelledby="story-label">
      <h2 id="story-label" className="visually-hidden">
        {story.label}
      </h2>
      <div className={styles.stage} ref={stageRef} aria-hidden="true">
        <HeroFallbackArt className={styles.fallback} />
        {active && <canvas ref={canvasRef} className={`${styles.canvas} ${ready ? styles.ready : ""}`} />}
        <div className={styles.shade} />
        <ol className={styles.rail}>
          {story.chapters.map((c, i) => (
            <li key={c.id} style={{ "--i": i } as React.CSSProperties}>
              <span className="visually-hidden">{c.title}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.chapters}>
        {story.chapters.map((c) => (
          <article key={c.id} id={c.id} className={styles.chapter} aria-labelledby={`${c.id}-title`}>
            <div className={`container ${styles.chapterInner}`}>
              <div className={styles.card}>
                <h3 id={`${c.id}-title`} className={styles.title}>
                  {c.title}
                </h3>
                <p className={styles.heading}>{c.heading}</p>
                <p className={styles.body}>{c.body}</p>
                <Button href={c.cta.href} variant="primary" arrow>
                  {c.cta.label}
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
