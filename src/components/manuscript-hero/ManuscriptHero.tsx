"use client";

import { ArrowRight, BookOpen, Landmark, Link2, Pause, Play, Sparkles, Volume2, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { SmartLink } from "../SmartLink";
import { manuscript, passageUrl, spreads, type Spread } from "./manuscriptContent";
import { cormorant, jakarta } from "./manuscriptFonts";
import type { ManuscriptScene } from "./scene/createManuscriptScene";
import styles from "./ManuscriptHero.module.css";

type HotspotId = "meaning" | "context" | "audio" | "crossRefs";
type Turn = { from: number; to: number; dir: 1 | -1 };

const hotspotOrder: HotspotId[] = ["meaning", "context", "audio", "crossRefs"];
const hotspotIcon: Record<HotspotId, ReactNode> = {
  meaning: <BookOpen size={18} strokeWidth={1.7} aria-hidden="true" focusable="false" />,
  context: <Landmark size={18} strokeWidth={1.7} aria-hidden="true" focusable="false" />,
  audio: <Volume2 size={18} strokeWidth={1.7} aria-hidden="true" focusable="false" />,
  crossRefs: <Link2 size={18} strokeWidth={1.7} aria-hidden="true" focusable="false" />,
};

const indexOf = (id: string) => spreads.findIndex((s) => s.id === id);
const TURN_MS = 900;

function LeftPage({ spread }: { spread: Spread }) {
  const [first, ...rest] = spread.passage;
  return (
    <div className={styles.sheet}>
      <p className={styles.running}>{spread.label}</p>
      <p className={styles.verse}>
        <span className={styles.dropcap}>{first.charAt(0)}</span>
        {first.slice(1)}
      </p>
      {rest.map((line, i) => (
        <p key={i} className={styles.verse}>
          {line}
        </p>
      ))}
      <p className={styles.reference}>
        {spread.reference} · {manuscript.translation}
      </p>
    </div>
  );
}

function RightPage({ spread }: { spread: Spread }) {
  return (
    <div className={styles.sheet}>
      <p className={styles.running}>{spread.reference}</p>
      <p className={styles.term} lang="el">
        {spread.meaning.term}
      </p>
      <p className={styles.gloss}>
        <em>{spread.meaning.translit}</em> · {spread.meaning.gloss}
      </p>
      <p className={styles.verseSmall}>{spread.meaning.body}</p>
      <ul className={styles.refs}>
        {spread.crossRefs.map((c) => (
          <li key={c.ref}>{c.ref}</li>
        ))}
      </ul>
    </div>
  );
}

const STRIPS = 12;
const angleAt = (i: number) => 32 - 46 * Math.pow((i + 0.5) / STRIPS, 0.8);
const BEND = Array.from({ length: STRIPS }, (_, i) => (i === 0 ? angleAt(0) : angleAt(i) - angleAt(i - 1)));
const shadeAt = (t: number) => 0.5 * Math.pow(1 - t, 2.4) + 0.12 * Math.pow(t, 3);

function CurvedPage({ side, onClick, children }: { side: "left" | "right"; onClick: () => void; children: ReactNode }) {
  const strip = (i: number): ReactNode => (
    <div
      className={styles.strip}
      style={{ "--bend": `${BEND[i].toFixed(3)}deg`, "--i": i, "--s0": shadeAt(i / STRIPS).toFixed(3), "--s1": shadeAt((i + 1) / STRIPS).toFixed(3) } as React.CSSProperties}
    >
      <div className={styles.stripClip}>
        <div className={styles.stripContent}>{children}</div>
      </div>
      {i < STRIPS - 1 && strip(i + 1)}
    </div>
  );
  return (
    <div className={`${styles.page} ${styles.curved} ${styles[side]}`} style={{ "--strips": STRIPS } as React.CSSProperties} onClick={onClick}>
      <div className={`visually-hidden ${styles.readerCopy}`}>{children}</div>
      <div className={styles.strips} aria-hidden="true">
        {strip(0)}
      </div>
    </div>
  );
}

function useNarration() {
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setPlaying(false);
  }, []);

  const toggle = useCallback(
    (spread: Spread) => {
      if (playing) return stop();
      if (spread.audio) {
        const audio = new Audio(spread.audio);
        audioRef.current = audio;
        audio.addEventListener("ended", () => setPlaying(false));
        audio.play().then(() => setPlaying(true), () => setPlaying(false));
        return;
      }
      if (!("speechSynthesis" in window)) return setSupported(false);
      const utterance = new SpeechSynthesisUtterance(`${spread.reference}. ${spread.passage.join(" ")}`);
      utterance.rate = 0.92;
      utterance.lang = "en";
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
      setPlaying(true);
    },
    [playing, stop],
  );

  useEffect(() => stop, [stop]);
  return { playing, supported, toggle, stop };
}

function Insight({ id, spread, narration }: { id: HotspotId; spread: Spread; narration: ReturnType<typeof useNarration> }) {
  if (id === "meaning")
    return (
      <>
        <p className={styles.cardTerm}>
          <span lang="el">{spread.meaning.term}</span> <em>{spread.meaning.translit}</em>
        </p>
        <p className={styles.cardGloss}>{spread.meaning.gloss}</p>
        <p>{spread.meaning.body}</p>
      </>
    );
  if (id === "context")
    return (
      <>
        <p>{spread.context.body}</p>
        {spread.context.link && (
          <SmartLink href={spread.context.link.href} className={styles.cardLink}>
            {spread.context.link.label}
            <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" focusable="false" />
          </SmartLink>
        )}
      </>
    );
  if (id === "audio")
    return (
      <>
        <button type="button" className={styles.play} onClick={() => narration.toggle(spread)} aria-pressed={narration.playing} disabled={!narration.supported}>
          {narration.playing ? <Pause size={18} aria-hidden="true" focusable="false" /> : <Play size={18} aria-hidden="true" focusable="false" />}
          {narration.playing ? "Pause" : "Play"} {spread.reference}
        </button>
        {!narration.supported && <p>Your browser cannot read this passage aloud.</p>}
        <p className={styles.cardQuote}>{spread.passage.join(" ")}</p>
      </>
    );
  return (
    <ul className={styles.cardRefs}>
      {spread.crossRefs.map((c) => (
        <li key={c.ref}>
          <a href={passageUrl(c.ref)} target="_blank" rel="noopener noreferrer">
            {c.ref}
          </a>
          <span>{c.note}</span>
        </li>
      ))}
    </ul>
  );
}

export function ManuscriptHero() {
  const uid = useId();
  const [index, setIndex] = useState(indexOf("john"));
  const [turn, setTurn] = useState<Turn | null>(null);
  const [webgl, setWebgl] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ManuscriptScene | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const narration = useNarration();
  const { stop } = narration;

  const shown = turn ? turn.to : index;
  const current = spreads[shown];
  const left = turn && turn.dir === 1 ? spreads[turn.from] : current;
  const right = turn && turn.dir === -1 ? spreads[turn.from] : current;

  const goTo = useCallback(
    (to: number) => {
      if (turn || to === index || to < 0 || to >= spreads.length) return;
      stop();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return setIndex(to);
      setTurn({ from: index, to, dir: to > index ? 1 : -1 });
      timer.current = setTimeout(() => {
        setIndex(to);
        setTurn(null);
      }, TURN_MS);
    },
    [index, stop, turn],
  );
  const next = useCallback(() => goTo(index + 1 >= spreads.length ? 0 : index + 1), [goTo, index]);
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  useEffect(() => {
    const host = canvasRef.current;
    if (!host) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    let cancelled = false;
    let scene: ManuscriptScene | null = null;
    const start = async () => {
      const [{ createManuscriptScene }] = await Promise.all([import("./scene/createManuscriptScene"), document.fonts.ready]);
      if (cancelled) return;
      const serif = getComputedStyle(host).getPropertyValue("--font-manuscript-serif").trim() || "Georgia, serif";
      await document.fonts.load(`500 46px ${serif}`).catch(() => undefined);
      if (cancelled) return;
      scene = await createManuscriptScene(host, {
        anchor: stageRef.current ?? host,
        serif: `${serif}, Georgia, serif`,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onReady: () => !cancelled && setWebgl(true),
        onFailure: () => {
          sceneRef.current = null;
          setWebgl(false);
        },
      });
      if (cancelled) return scene?.dispose();
      sceneRef.current = scene;
      scene?.show(spreads[indexOf("john")]);
    };
    const hasIdle = "requestIdleCallback" in window;
    const idle = hasIdle ? window.requestIdleCallback(() => void start(), { timeout: 1200 }) : window.setTimeout(() => void start(), 200);
    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !webgl) return;
    if (turn) scene.turn(spreads[turn.from], spreads[turn.to], turn.dir, TURN_MS);
    else scene.show(spreads[index]);
  }, [turn, index, webgl]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pinned = window.matchMedia("(min-width: 992px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      const view = window.innerHeight;
      let progress: number;
      if (pinned.matches) {
        const rect = section.getBoundingClientRect();
        const pin = pinRef.current;
        const pinTop = pin ? pin.getBoundingClientRect().top : 0;
        const travel = Math.max(1, rect.height - (pin ? pin.offsetHeight : view));
        progress = (pinTop - rect.top) / travel;
      } else {
        const rect = stage.getBoundingClientRect();
        progress = (view * 0.8 - rect.top) / (view * 0.55);
      }
      const eased = Math.min(1, Math.max(0, progress));
      section.style.setProperty("--scroll", eased.toFixed(4));
      sceneRef.current?.setZoom(eased);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [webgl]);

  useEffect(() => {
    const pin = pinRef.current;
    const stage = stageRef.current;
    if (!pin || !stage) return;
    const place = () => {
      const pinRect = pin.getBoundingClientRect();
      const rect = stage.getBoundingClientRect();
      pin.style.setProperty("--band-top", `${Math.round(rect.top - pinRect.top - rect.height * 0.3)}px`);
      pin.style.setProperty("--band-height", `${Math.round(rect.height * 1.7)}px`);
    };
    const observer = new ResizeObserver(place);
    observer.observe(pin);
    observer.observe(stage);
    place();
    return () => observer.disconnect();
  }, []);

  const startExploring = () => {
    if (window.matchMedia("(min-width: 992px)").matches) return next();
    const deck = document.getElementById(`${uid}-deck`);
    deck?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    deck?.focus({ preventScroll: true });
  };

  const video = manuscript.introVideo;
  const isFile = /\.(mp4|webm|ogg)(\?|$)/i.test(video.src);

  return (
    <section ref={sectionRef} className={`${styles.hero} ${cormorant.variable} ${jakarta.variable}`} aria-labelledby={`${uid}-title`}>
      <div ref={pinRef} className={styles.pin} data-webgl={webgl ? "" : undefined}>
        <div className={styles.backdrop} aria-hidden="true">
          <span className={styles.beam} />
          <span className={styles.table} />
          <span className={styles.glow} />
        </div>
        <div ref={canvasRef} className={styles.canvas} data-ready={webgl ? "" : undefined} aria-hidden="true" />
        <div className={styles.scrim} aria-hidden="true" />

        <div className={styles.inner}>
          <div className={styles.copy}>
            <h1 id={`${uid}-title`} className={styles.title}>
              {manuscript.headline.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h1>
            <p className={styles.lede}>{manuscript.lede}</p>
            <div className={styles.actions}>
              <button type="button" className={styles.primary} onClick={startExploring}>
                {manuscript.primary}
              </button>
              {video.src && (
                <button type="button" className={styles.secondary} onClick={() => dialogRef.current?.showModal()}>
                  {manuscript.secondary}
                </button>
              )}
            </div>
          </div>

          <div className={styles.explorer}>
            <div ref={stageRef} className={styles.stage} data-webgl={webgl ? "" : undefined}>
              <div className={styles.zoomer}>
                <div className={styles.scene}>
                  <div className={styles.book} role="group" aria-label={`${current.reference}, ${manuscript.translation}`}>
                    <span className={styles.cover} aria-hidden="true" />
                    <span className={styles.edges} aria-hidden="true" />
                    <CurvedPage side="left" onClick={previous}>
                      <LeftPage spread={left} />
                    </CurvedPage>
                    <CurvedPage side="right" onClick={next}>
                      <RightPage spread={right} />
                    </CurvedPage>
                    <span className={styles.gutter} aria-hidden="true" />
                    {turn && (
                      <div className={styles.leaf} data-dir={turn.dir === 1 ? "forward" : "back"} aria-hidden="true">
                        <div className={`${styles.page} ${styles.face} ${styles.front}`}>
                          {turn.dir === 1 ? <RightPage spread={spreads[turn.from]} /> : <LeftPage spread={spreads[turn.from]} />}
                        </div>
                        <div className={`${styles.page} ${styles.face} ${styles.back}`}>
                          {turn.dir === 1 ? <LeftPage spread={spreads[turn.to]} /> : <RightPage spread={spreads[turn.to]} />}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className={styles.pager}>
                <button type="button" onClick={previous} disabled={index === 0}>
                  Previous passage
                </button>
                <button type="button" onClick={next}>
                  Next passage
                </button>
              </div>
            </div>

            <p className={styles.hint}>
              <Sparkles size={16} strokeWidth={1.7} aria-hidden="true" focusable="false" />
              {manuscript.hint}
            </p>

            <div className={styles.passage}>
              <p className={styles.passageRef}>
                {current.reference} · {manuscript.translation}
              </p>
              <p className={styles.passageText}>{current.passage.join(" ")}</p>
            </div>

            <div id={`${uid}-deck`} className={styles.deck} tabIndex={-1} role="group" aria-label={`Notes on ${current.reference}`}>
              {hotspotOrder.map((id) => (
                <article key={id} className={styles.card}>
                  <div className={styles.cardHead}>
                    {hotspotIcon[id]}
                    <h2>{manuscript.hotspots[id]}</h2>
                  </div>
                  <div className={styles.cardBody}>
                    <Insight id={id} spread={current} narration={narration} />
                  </div>
                  <p className={styles.cardVerse}>{current.reference}</p>
                </article>
              ))}
            </div>

            <p className="visually-hidden" aria-live="polite">
              {`Showing ${current.reference}`}
            </p>
          </div>
        </div>
      </div>

      {video.src && (
        <dialog ref={dialogRef} className={styles.dialog} aria-label={video.title} onClose={(e) => e.currentTarget.querySelector("video")?.pause()}>
          <form method="dialog">
            <button type="submit" className={styles.close} aria-label="Close video">
              <X size={20} strokeWidth={1.8} aria-hidden="true" focusable="false" />
            </button>
          </form>
          {isFile ? <video src={video.src} controls playsInline preload="none" /> : <iframe src={video.src} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />}
        </dialog>
      )}
    </section>
  );
}
