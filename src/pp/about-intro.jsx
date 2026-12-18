import { useEffect, useRef, useState } from "react";

const TEXT =
  "I’m Michael, creative director and designer based in Ulaanbaatar. I take a product from first idea to a live market: the brand, the pictures, the motion and the build. I still draw the sprite and write the campaign copy in the same week.";

// Small round icons that pop in after these words when the light reaches them (as in the
// reference). Keys are word indexes in TEXT.
export const ICONS = {
  1: "/img/about/pfp.png", // Michael,
  8: "/img/about/cube.png", // Ulaanbaatar.
  28: "/img/about/nutag.png", // build.
  33: "/img/about/punk.png", // sprite
};

// Scroll drives it: words light up and icons pop in as you scroll through the block,
// and go back as you scroll up. about.html carries the same markup statically (first
// frame); keep the two in step.
export function AboutIntro() {
  const ref = useRef(null);
  const words = TEXT.split(" ");
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const t = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      // Finish a little before the end of the block so the last words are seen lit.
      setLit(Math.round(Math.min(1, t * 1.15) * words.length));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [words.length]);

  return (
    <section ref={ref} className="pp-about">
      <p className="pp-about__text">
        {words.flatMap((w, i) => {
          const out = [
            <span key={i} className={i < lit ? "is-lit" : undefined}>
              {`${w} `}
            </span>,
          ];
          if (ICONS[i]) {
            out.push(
              <span key={`icon-${i}`} className={`pp-about__icon${i < lit ? " is-on" : ""}`}>
                <img src={ICONS[i]} alt="" />
              </span>,
            );
          }
          return out;
        })}
      </p>
    </section>
  );
}
