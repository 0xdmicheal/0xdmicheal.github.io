import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const FEATURED = [
  {
    id: "ubbw2026",
    image: "/img/ubbw/cube.jpg",
    alt: "UB Blockchain Week 2026 cube key art",
    kicker: "Featured · 2026–now",
    title: "UB Blockchain Week 2026",
    teaser: "Mongolia's blockchain week: motion identity, venue screens, event site and attendee app. Click to open the case.",
    body: "Six days in Ulaanbaatar for builders, researchers, students and policymakers. An identity built to move — one cube across the launch film, invitations, stage screens and broadcast — plus the event site and an attendee app that runs on stars.",
    tags: ["Brand", "Motion", "Product design", "Event"],
    href: "/work/ubbw2026.html",
  },
  {
    id: "ediinzasag",
    image: "/img/ez/hero.jpg",
    alt: "EZ Эдийн засаг key art",
    kicker: "Featured · 2026–now",
    title: "EZ Эдийн засаг",
    teaser: "A Mongolian newsroom on the economy and markets. Click to open the case.",
    body: "A Mongolian-language newsroom on the economy and world markets, live at ediinzasag.mn. Brand, newsroom site, markets desk, and the editor app behind it — with a daily news agent that files leads for the desk.",
    tags: ["Brand", "Product design", "Web build", "Editorial"],
    href: "/work/ediinzasag.html",
  },
];

export function FeaturedCase() {
  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-[var(--space,1.5rem)] py-6">
      {FEATURED.map((item) => (
        <FeaturedCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function FeaturedCard({ item }) {
  const layoutId = `featured-${item.id}`;
  const [open, setOpen] = useState(false);

  return (
    <>
      <div>
        <motion.button
          type="button"
          layoutId={layoutId}
          onClick={() => setOpen(true)}
          className="group relative w-full cursor-pointer overflow-hidden rounded-[1.75rem] border border-[#e4e4e4] bg-[#0e0d0b] text-left shadow-[0_20px_50px_rgba(0,0,0,0.18)]"
        >
          <motion.div layoutId={`${layoutId}-media`} className="relative h-[22rem] w-full sm:h-[28rem]">
            <motion.img
              layoutId={`${layoutId}-img`}
              src={item.image}
              alt={item.alt}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e0d0b] via-[#0e0d0b]/25 to-transparent" />
          </motion.div>
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <motion.p
              layoutId={`${layoutId}-kicker`}
              className="font-mono text-[10px] tracking-[0.18em] text-[#d6ff32] uppercase"
            >
              {item.kicker}
            </motion.p>
            <motion.h2 layoutId={`${layoutId}-title`} className="mt-1 font-serif text-4xl text-[#fafafa] sm:text-5xl">
              {item.title}
            </motion.h2>
            <p className="mt-2 max-w-xl text-sm text-[#fafafa]/75">
              {item.teaser}
            </p>
          </div>
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-[#0e0d0b]/70 backdrop-blur-md"
            />
            <motion.div
              layoutId={layoutId}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[1.75rem] border border-[#e4e4e4] bg-[#ffffff] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-4 right-4 z-20 flex size-8 items-center justify-center rounded-full bg-[#0e0d0b]/50 text-[#fafafa]"
                aria-label="Close"
              >
                ×
              </button>
              <motion.div layoutId={`${layoutId}-media`} className="relative h-56 shrink-0 sm:h-72">
                <motion.img
                  layoutId={`${layoutId}-img`}
                  src={item.image}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </motion.div>
              <div className="overflow-y-auto p-6 sm:p-8">
                <motion.p
                  layoutId={`${layoutId}-kicker`}
                  className="font-mono text-[10px] tracking-[0.18em] text-[#111111] uppercase"
                >
                  {item.kicker}
                </motion.p>
                <motion.h2 layoutId={`${layoutId}-title`} className="mt-1 font-serif text-4xl text-[#111111]">
                  {item.title}
                </motion.h2>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 space-y-4 text-[#3a3a3a]"
                >
                  <p>{item.body}</p>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#e4e4e4] px-3 py-1 font-mono text-[10px] tracking-wider text-[#3a3a3a] uppercase"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <a
                    href={item.href}
                    className="inline-flex rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-[#fafafa]"
                  >
                    Read the case
                  </a>
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
