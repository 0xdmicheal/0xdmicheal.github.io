import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FaLinkedinIn, FaTelegram, FaXTwitter } from "react-icons/fa6";

const EASE = [0.22, 1, 0.36, 1];
const EMAIL = "decentralizedmicheal@gmail.com";

const LINKS = [
  { href: "/", label: "works" },
  { href: "/about.html", label: "about" },
  { href: "/writing.html", label: "writing" },
  { href: "/contact.html", label: "contact" },
];

const SOCIAL = [
  { href: "https://x.com/MichealOnChain", label: "X", Icon: FaXTwitter },
  { href: "https://t.me/oxdmicheal", label: "Telegram", Icon: FaTelegram },
  { href: "https://www.linkedin.com/in/michealnumads", label: "LinkedIn", Icon: FaLinkedinIn },
];

// Corner badge: a tilted thumbnail half off the screen, with its label running round the edge
// one letter at a time (same build as the reference's showreel badge).
const LABEL = "latest work • 2026 • ";
const LETTERS = Array.from(LABEL.repeat(4));

function Badge() {
  const ref = useRef(null);
  // The badge is drawn in px (the letter path cannot use relative units), so it is scaled as
  // one piece with the screen width.
  useEffect(() => {
    const fit = () => {
      const k = Math.min(1.45, Math.max(0.8, window.innerWidth / 1580));
      if (ref.current) ref.current.style.transform = `scale(${k.toFixed(3)})`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div className="pp-badge" ref={ref}>
      <a className="pp-badge__card" href="/work/ubbw2026.html" aria-label="Latest work: UB Blockchain Week 2026">
        <img src="/img/thumbs/ubbw2026.webp" alt="" />
        <span className="pp-badge__ring" aria-hidden="true">
          {LETTERS.map((ch, i) => (
            <span key={i} style={{ animationDelay: `${(-(LETTERS.length - i) * 0.12).toFixed(2)}s` }}>
              {ch}
            </span>
          ))}
        </span>
      </a>
    </div>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const home = document.body.classList.contains("pp-stage-page");
  const isCase = window.location.pathname.startsWith("/work/");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a className="pp-logo pp-fixed" href="/" aria-label="Michael, home">
        <img src="/img/pixel/pfp-v2.png" alt="" />
      </a>
      {isCase ? (
        <a className="pp-close pp-fixed" href="/" aria-label="Close, back to works">
          ×
        </a>
      ) : (
        <button type="button" className="pp-pill pp-menu-btn pp-fixed" onClick={() => setOpen(true)} aria-expanded={open}>
          menu <span className="pp-dot" />
        </button>
      )}
      {home && <Badge />}

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="pp-scrim"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
            <motion.aside
              className="pp-panel"
              role="dialog"
              aria-label="Menu"
              initial={{ clipPath: "inset(0 0 100% 60% round 1.4rem)", opacity: 0.6 }}
              animate={{ clipPath: "inset(0 0 0% 0% round 1.4rem)", opacity: 1 }}
              exit={{ clipPath: "inset(0 0 100% 60% round 1.4rem)", opacity: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <button type="button" className="pp-panel__close" onClick={() => setOpen(false)} autoFocus>
                close <span>×</span>
              </button>
              <nav className="pp-panel__links">
                {LINKS.map((l, i) => (
                  <motion.a
                    key={l.href}
                    href={l.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.12 + i * 0.05 }}
                  >
                    {l.label}
                  </motion.a>
                ))}
              </nav>
              <div className="pp-panel__foot">
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                <div className="pp-panel__social">
                  {SOCIAL.map(({ href, label, Icon }) => (
                    <a key={href} href={href} aria-label={label} target="_blank" rel="noreferrer">
                      <Icon />
                    </a>
                  ))}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
