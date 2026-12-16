"use client";

import { useEffect, useRef, useState } from "react";
import { bookHero, hero } from "@/content/site";
import type { AnchorBox, BookScene } from "./scene/createBookScene";
import styles from "./BookStage.module.css";

const wide = () => window.matchMedia("(min-width: 1080px)").matches;

function supportsWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function BookStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<BookScene | null>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const current = pinned ?? hovered ?? bookHero.callouts[0].id;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let scene: BookScene | null = null;
    let cancelled = false;
    let sceneLive = false;
    let boxes: AnchorBox[] = [];

    const layout = (next?: AnchorBox[]) => {
      if (next) boxes = next;
      for (const box of boxes) {
        const hit = stage.querySelector<HTMLElement>(`[data-word="${box.id}"]`);
        if (!hit) continue;
        const w = Math.max(box.w + 16, 40);
        const h = Math.max(box.h + 14, 34);
        hit.style.left = `${box.x + box.w / 2 - w / 2}px`;
        hit.style.top = `${box.y + box.h / 2 - h / 2}px`;
        hit.style.width = `${w}px`;
        hit.style.height = `${h}px`;
        hit.hidden = false;
      }
    };

    const fallbackLayout = () => {
      if (sceneLive) return layout();
      const base = stage.getBoundingClientRect();
      layout(
        Array.from(stage.querySelectorAll<HTMLElement>("[data-anchor]")).map((el) => {
          const r = el.getBoundingClientRect();
          return { id: el.dataset.anchor!, x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
        }),
      );
    };

    const teardown = () => {
      scene?.dispose();
      scene = null;
      sceneRef.current = null;
      sceneLive = false;
      setActive(false);
      setReady(false);
      requestAnimationFrame(fallbackLayout);
    };

    const boot = async () => {
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (cancelled || scene || saveData || !supportsWebGL()) return;
      setActive(true);
      const root = getComputedStyle(document.documentElement);
      const serif = `${root.getPropertyValue("--font-fraunces").trim() || "Georgia"}, Georgia, serif`;
      const sans = `${root.getPropertyValue("--font-work-sans").trim() || "Arial"}, Arial, sans-serif`;
      await Promise.all([
        document.fonts.load(`500 60px ${serif}`),
        document.fonts.load(`400 42px ${serif}`),
        document.fonts.load(`italic 400 46px ${serif}`),
        document.fonts.load(`600 25px ${sans}`),
      ]).catch(() => undefined);
      const { createBookScene } = await import("./scene/createBookScene");
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;
      try {
        const coarse = window.matchMedia("(pointer: coarse)").matches;
        scene = createBookScene({
          canvas,
          container: stage,
          copy: bookHero.page,
          leftLines: hero.questions,
          lowPower: coarse,
          fonts: { serif, sans },
          maxPixelRatio: 2,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onLayout: (anchors) => {
            if (!sceneLive) {
              sceneLive = true;
              setReady(true);
            }
            layout(anchors);
          },
          onFailure: teardown,
        });
        sceneRef.current = scene;
      } catch {
        teardown();
      }
    };

    fallbackLayout();
    const ro = new ResizeObserver(fallbackLayout);
    ro.observe(stage);
    window.addEventListener("resize", fallbackLayout);
    const start = () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => boot(), { timeout: 1500 }) : setTimeout(boot, 600));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      cancelled = true;
      ro.disconnect();
      window.removeEventListener("resize", fallbackLayout);
      window.removeEventListener("load", start);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPinned(null);
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest("[data-word], [data-callout]")) setPinned(null);
    };
    const callouts = Array.from(document.querySelectorAll<HTMLElement>("[data-callout]"));
    const enter = (e: Event) => setHovered((e.currentTarget as HTMLElement).dataset.callout ?? null);
    const leave = () => setHovered(null);
    for (const el of callouts) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
      el.addEventListener("focusin", enter);
      el.addEventListener("focusout", leave);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      for (const el of callouts) {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focusin", enter);
        el.removeEventListener("focusout", leave);
      }
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  useEffect(() => {
    const root = stageRef.current?.closest<HTMLElement>("[data-book-hero]");
    if (!root) return;
    root.dataset.activeCallout = current;
    sceneRef.current?.setRest(current);
    for (const el of root.querySelectorAll<HTMLElement>("[data-callout]")) {
      const id = el.dataset.callout;
      if (id === current) el.dataset.active = "";
      else delete el.dataset.active;
    }
  }, [current]);

  const toggle = (id: string) => {
    const next = pinned === id ? null : id;
    setPinned(next);
    if (next && !wide()) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(`callout-${id}`)?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <div ref={stageRef} className={styles.stage}>
      <div className={`${styles.paper} ${ready ? styles.paperHidden : ""}`} aria-hidden="true">
        <p className={styles.paperLabel}>{bookHero.page.label}</p>
        <p className={styles.paperTitle}>{bookHero.page.title}</p>
        {bookHero.page.paragraphs.map((p, i) => (
          <p key={i} className={styles.paperText}>
            {p.split(" ").map((word, j) => {
              const m = word.match(/^\{([A-Z])\}(.*?)([.,;:!?]*)$/);
              return m ? (
                <span key={j}>
                  <span className={styles.mark} data-anchor={m[1]}>
                    {m[2]}
                  </span>
                  {m[3]}{" "}
                </span>
              ) : (
                `${word} `
              );
            })}
          </p>
        ))}
      </div>
      {active && <canvas ref={canvasRef} className={`${styles.canvas} ${ready ? styles.canvasReady : ""}`} aria-hidden="true" />}
      {bookHero.callouts.map((c) => (
        <button
          key={c.id}
          type="button"
          hidden
          className={styles.word}
          data-word={c.id}
          aria-pressed={pinned === c.id}
          aria-describedby={`callout-text-${c.id}`}
          onPointerEnter={(e) => e.pointerType !== "touch" && setHovered(c.id)}
          onPointerLeave={() => setHovered(null)}
          onFocus={() => setHovered(c.id)}
          onBlur={() => setHovered(null)}
          onClick={() => toggle(c.id)}
        >
          <span className="visually-hidden">
            {c.word}, marked word. Show its note.
          </span>
        </button>
      ))}
    </div>
  );
}
