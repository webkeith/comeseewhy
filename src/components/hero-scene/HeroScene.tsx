"use client";

import { useEffect, useRef, useState } from "react";
import type { DawnSceneHandle } from "./scene/createDawnScene";
import { detectQuality, shouldSkipScene } from "./scene/qualityProfile";
import styles from "./HeroScene.module.css";

function supportsWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

function whenIdle(callback: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 900);
  return () => clearTimeout(id);
}

export function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let handle: DawnSceneHandle | null = null;
    let cancelled = false;
    let cancelIdle: (() => void) | null = null;

    const teardown = () => {
      handle?.dispose();
      handle = null;
      setReady(false);
      setActive(false);
    };

    const boot = () => {
      if (cancelled || handle || shouldSkipScene() || !supportsWebGL()) return;
      setActive(true);
      cancelIdle = whenIdle(async () => {
        const { createDawnScene } = await import("./scene/createDawnScene");
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        try {
          handle = createDawnScene({
            canvas,
            container,
            quality: detectQuality(),
            onFirstFrame: () => setReady(true),
            onFailure: teardown,
          });
        } catch {
          teardown();
        }
      });
    };

    const onMotionChange = () => (motionQuery.matches ? teardown() : boot());

    if (document.readyState === "complete") boot();
    else window.addEventListener("load", boot, { once: true });
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      cancelled = true;
      cancelIdle?.();
      window.removeEventListener("load", boot);
      motionQuery.removeEventListener("change", onMotionChange);
      handle?.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.root} aria-hidden="true">
      {active && <canvas ref={canvasRef} className={`${styles.canvas} ${ready ? styles.ready : ""}`} />}
    </div>
  );
}
