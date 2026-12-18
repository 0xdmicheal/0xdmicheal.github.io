import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PROJECTS } from "../lib/projects.js";

const EASE = [0.22, 1, 0.36, 1];

// Checked once per page load. The probe context is released straight away: browsers allow
// only a handful of WebGL contexts and drop the oldest (the spiral) when there are too many.
let webglOk = null;
function canWebGL() {
  if (webglOk !== null) return webglOk;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    webglOk = Boolean(gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webglOk = false;
  }
  return webglOk;
}
// The home view uses the small WebP thumbs (projects.js) instead of the full images.
const HOME_ITEMS = PROJECTS.map((p) => ({ ...p, image: p.thumb || p.image }));

// Preload everything the first view needs (the thumbs and the three.js spiral code) while
// the intro plays, so projects show the moment you press enter. Shared by every caller.
const preload = { done: 0, total: HOME_ITEMS.length + 1, promise: null, listeners: new Set() };
function startPreload() {
  if (preload.promise) return preload.promise;
  const tick = () => {
    preload.done += 1;
    preload.listeners.forEach((fn) => fn(preload.done / preload.total));
  };
  const img = (src) =>
    new Promise((resolve) => {
      const i = new Image();
      i.decoding = "async";
      i.onload = i.onerror = () => {
        tick();
        resolve();
      };
      i.src = src;
    });
  const code = import("./spiral.js").then(tick, tick);
  preload.promise = Promise.all([...HOME_ITEMS.map((p) => img(p.image)), code]);
  return preload.promise;
}
function usePreload() {
  const [progress, setProgress] = useState(() => preload.done / preload.total);
  useEffect(() => {
    preload.listeners.add(setProgress);
    startPreload();
    setProgress(preload.done / preload.total);
    return () => preload.listeners.delete(setProgress);
  }, []);
  return progress;
}

// True when the visitor arrived from another page of this site (not a refresh or a first visit).
function cameFromInside() {
  try {
    const nav = performance.getEntriesByType("navigation")[0];
    if (nav && nav.type === "reload") return false;
    return Boolean(document.referrer) && new URL(document.referrer).origin === window.location.origin;
  } catch {
    return false;
  }
}

function Intro({ onEnter }) {
  const [step, setStep] = useState(0);
  const progress = usePreload();
  const ready = progress >= 1;
  useEffect(() => {
    const a = setTimeout(() => setStep(1), 1100);
    const b = setTimeout(() => setStep(2), 2300);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  return (
    <motion.div
      className="pp-intro"
      exit={{ opacity: 0, transition: { duration: 0.5, ease: EASE } }}
    >
      <motion.img
        className="pp-intro__mark"
        src="/img/pixel/pfp-v2.png"
        alt=""
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.45, duration: 0.9 }}
      />
      <AnimatePresence mode="wait">
        {step < 2 ? (
          <motion.p
            key={step === 0 ? "hey" : "name"}
            className="pp-intro__text"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {step === 0 ? "hey !" : "I’m Michael"}
          </motion.p>
        ) : (
          <motion.div
            key="who"
            className="pp-intro__who"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <p className="pp-intro__text">
              creative director &amp; designer
              <br />
              based in ulaanbaatar
            </p>
            <button
              type="button"
              className={`pp-pill pp-enter${ready ? "" : " is-loading"}`}
              onClick={onEnter}
              disabled={!ready}
              aria-busy={!ready}
              autoFocus
              style={{ "--p": progress }}
            >
              {ready ? (
                <>
                  enter <span className="pp-dot" />
                </>
              ) : (
                <>loading {Math.round(progress * 100)}%</>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Spiral({ onHover }) {
  const ref = useRef(null);
  useEffect(() => {
    let spiral = null;
    let gone = false;
    // three.js loads only when the spiral is shown.
    import("./spiral.js").then(({ createSpiral }) => {
      if (gone || !ref.current) return;
      spiral = createSpiral(ref.current, HOME_ITEMS, {
        onHover,
        onOpen: (p) => {
          window.location.href = p.href;
        },
      });
    });
    const onVis = () => spiral?.setRunning(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", onVis);
      spiral?.dispose();
    };
  }, [onHover]);
  return <canvas ref={ref} className="pp-spiral" aria-label="Projects. Scroll or drag to turn." />;
}

function List() {
  const [active, setActive] = useState(null);
  // top: the picture growing in; under: the one it grows over (as in the reference).
  const [layers, setLayers] = useState({ top: null, under: null });
  const thumb = useRef(null);
  const leaveTimer = useRef(0);
  const shown = useRef(false);

  // The preview eases after the cursor, its top-left corner just below-right of it.
  useEffect(() => {
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { ...target };
    let primed = false;
    let raf = 0;
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.22;
      pos.y += (target.y - pos.y) * 0.22;
      if (thumb.current) {
        thumb.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) `;
      }
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      target.x = e.clientX + 18;
      target.y = e.clientY + 18;
      if (!primed) {
        // First move: start on the cursor instead of flying in from elsewhere.
        pos.x = target.x;
        pos.y = target.y;
        primed = true;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      clearTimeout(leaveTimer.current);
    };
  }, []);

  // Moving from one title to the next keeps the thumbnail up; it only hides
  // when the cursor leaves the titles for a moment.
  const enter = (id) => {
    clearTimeout(leaveTimer.current);
    setActive(id);
    setLayers((l) => (l.top === id ? l : { top: id, under: shown.current ? l.top : null }));
    shown.current = true;
  };
  const leave = () => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      setActive(null);
      shown.current = false;
    }, 90);
  };

  return (
    <motion.nav
      className={`pp-list${active ? " has-active" : ""}`}
      aria-label="Projects"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      {PROJECTS.map((p, i) => (
        <motion.a
          key={p.id}
          href={p.href}
          className={active === p.id ? "is-active" : ""}
          onPointerEnter={(e) => e.pointerType === "mouse" && enter(p.id)}
          onPointerLeave={leave}
          onFocus={() => enter(p.id)}
          onBlur={leave}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: i * 0.035 }}
        >
          {p.title}
        </motion.a>
      ))}
      {/* Every thumbnail is loaded up front and stacked; hover only switches which one shows. */}
      <div ref={thumb} className={`pp-list__thumb${active ? " is-on" : ""}`} aria-hidden="true">
        {HOME_ITEMS.map((p) => (
          <img
            key={p.id}
            src={p.image}
            alt=""
            decoding="async"
            className={layers.top === p.id ? "is-top" : layers.under === p.id ? "is-under" : ""}
          />
        ))}
      </div>
    </motion.nav>
  );
}

export function Home({ intro = true, initialView = "spiral" }) {
  const [webgl] = useState(canWebGL);
  const [reduce] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const seen = cameFromInside() || new URLSearchParams(window.location.search).has("enter");
  const [entered, setEntered] = useState(!intro || seen);
  const [view, setView] = useState(webgl && !reduce ? initialView : "list");
  const [hover, setHover] = useState(null);

  useEffect(() => {
    document.body.classList.toggle("pp-entered", entered);
  }, [entered]);

  // Visitors who skip the intro still get the thumbs and spiral code fetched right away.
  useEffect(() => {
    startPreload();
  }, []);

  function enter() {
    setEntered(true);
  }

  return (
    <div className="pp-home">
      <AnimatePresence>{!entered && <Intro key="intro" onEnter={enter} />}</AnimatePresence>

      {entered && (
        <>
          <div className="pp-switch" role="tablist" aria-label="View">
            <button
              type="button"
              role="tab"
              aria-selected={view === "spiral"}
              className={view === "spiral" ? "is-on" : ""}
              onClick={() => setView("spiral")}
              disabled={!webgl}
            >
              spiral
            </button>
            <span className="pp-dot pp-dot--light" />
            <button
              type="button"
              role="tab"
              aria-selected={view === "list"}
              className={view === "list" ? "is-on" : ""}
              onClick={() => {
                setHover(null);
                setView("list");
              }}
            >
              list
            </button>
          </div>

          <AnimatePresence mode="wait">
            {view === "spiral" ? (
              <motion.div
                key="spiral"
                className="pp-stage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <Spiral onHover={setHover} />
              </motion.div>
            ) : (
              <List key="list" />
            )}
          </AnimatePresence>

          <div className="pp-chip-anchor" aria-hidden="true">
            <AnimatePresence>
              {view === "spiral" && hover && (
                <motion.div
                  key={hover.id}
                  className="pp-chip"
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
                  exit={{ opacity: 0, y: -12, scale: 0.96, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
                >
                  <img src={hover.image} alt="" />
                  <span>{hover.title}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
