"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { LampPlacement, WoodHeroScene } from "./scene/createWoodHeroScene";
import styles from "./WoodHeroStage.module.css";

type Props = { picture: string | null; fallback: ReactNode };

export function WoodHeroStage({ picture, fallback }: Props) {
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [lampOn, setLampOn] = useState(true);
  const anchorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLButtonElement>(null);
  const sceneRef = useRef<WoodHeroScene | null>(null);
  const lampPlace = useRef<LampPlacement | null>(null);
  const ready = status === "ready";

  const placeLamp = useCallback(() => {
    const button = lampRef.current;
    const placement = lampPlace.current;
    if (!button || !placement) return;
    button.style.transform = `translate(${placement.left.toFixed(1)}px, ${placement.top.toFixed(1)}px)`;
    button.style.inlineSize = `${placement.width.toFixed(1)}px`;
    button.style.blockSize = `${placement.height.toFixed(1)}px`;
  }, []);

  useEffect(() => {
    const host = canvasRef.current;
    const anchor = anchorRef.current;
    if (!host || !anchor) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const device = navigator as Navigator & { deviceMemory?: number };
    const lowPower = (device.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency ?? 8) <= 2;
    if (connection?.saveData || lowPower || !picture) {
      setStatus("fallback");
      return;
    }
    let cancelled = false;
    let scene: WoodHeroScene | null = null;
    let settled = false;
    const giveUp = window.setTimeout(() => {
      if (cancelled || settled) return;
      scene?.dispose();
      sceneRef.current = null;
      setStatus("fallback");
    }, 12000);
    const start = async () => {
      const { createWoodHeroScene } = await import("./scene/createWoodHeroScene");
      if (cancelled) return;
      scene = await createWoodHeroScene(host, {
        anchor,
        picture,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onReady: () => {
          settled = true;
          if (!cancelled) setStatus("ready");
        },
        onFailure: () => {
          settled = true;
          sceneRef.current = null;
          if (!cancelled) setStatus("fallback");
        },
        onLampPlace: (placement) => {
          lampPlace.current = placement;
          placeLamp();
        },
      });
      if (cancelled) return scene?.dispose();
      sceneRef.current = scene;
    };
    const run = () => void start().catch(() => !cancelled && setStatus("fallback"));
    const hasIdle = "requestIdleCallback" in window;
    const idle = hasIdle ? window.requestIdleCallback(run, { timeout: 900 }) : window.setTimeout(run, 150);
    return () => {
      cancelled = true;
      clearTimeout(giveUp);
      if (hasIdle) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [picture, placeLamp]);

  useEffect(() => {
    if (!ready) return;
    placeLamp();
    sceneRef.current?.setLamp(lampOn);
  }, [lampOn, ready, placeLamp]);

  if (status === "fallback")
    return (
      <div className={styles.fallback} data-wood-fallback="">
        {fallback}
      </div>
    );

  return (
    <>
      <div ref={canvasRef} className={styles.canvas} data-ready={ready ? "" : undefined} aria-hidden="true" />
      <div className={styles.scrim} aria-hidden="true" />
      <div ref={anchorRef} className={styles.anchor}>
        <noscript>
          <div className={styles.static} data-wood-fallback="">
            {fallback}
          </div>
        </noscript>
        {ready && (
          <button
            ref={lampRef}
            type="button"
            className={styles.lamp}
            aria-pressed={lampOn}
            title={lampOn ? "Dim the lamp" : "Brighten the lamp"}
            onClick={() => setLampOn((on) => !on)}
          >
            <span className="visually-hidden">Lamp</span>
          </button>
        )}
      </div>
    </>
  );
}
