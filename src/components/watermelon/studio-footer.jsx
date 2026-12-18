import { motion } from "motion/react";
import { MotesField } from "./motes-field.jsx";
import { FaArrowRight } from "react-icons/fa6";

const columns = [
  {
    title: "Work",
    links: [
      { label: "UB Blockchain Week", href: "/work/ubbw2026.html" },
      { label: "Nutag", href: "/work/nutag.html" },
      { label: "EZ Эдийн засаг", href: "/work/ediinzasag.html" },
      { label: "Insomnus", href: "/work/insomnus.html" },
      { label: "Somnia", href: "/work/somnia.html" },
      { label: "MegaETH", href: "/work/megaeth.html" },
      { label: "All work", href: "/work.html" },
    ],
  },
  {
    title: "Studio",
    links: [
      { label: "About", href: "/about.html" },
      { label: "Writing", href: "/writing.html" },
      { label: "Contact", href: "/contact.html" },
      { label: "Start a project", href: "/contact.html" },
    ],
  },
  {
    title: "Social",
    links: [
      { label: "X", href: "https://x.com/MichealOnChain" },
      { label: "Telegram", href: "https://t.me/oxdmicheal" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/michealnumads" },
      { label: "Email", href: "mailto:decentralizedmicheal@gmail.com" },
    ],
  },
];

const stagger = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const rise = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", duration: 0.6, bounce: 0 },
  },
};

export function StudioFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative isolate w-full overflow-hidden rounded-t-[2.5rem] bg-[#0e0d0b] md:rounded-t-[3rem]">
      <div className="absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,black_35%,black)]">
        <MotesField tone="dark" />
      </div>
      <motion.div
        variants={stagger}
        initial={false}
        animate="visible"
        className="px-6 pt-10 pb-0 sm:px-10 sm:pt-14 lg:px-14 lg:pt-16"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-10 lg:flex-row lg:gap-16">
          <motion.div variants={rise} className="flex shrink-0 flex-col gap-5 lg:max-w-[260px]">
            <span className="text-lg font-medium tracking-wide text-[#e8e0cc] uppercase">Michael</span>
            <p className="text-sm leading-[1.6] font-light text-[#a8a08c]">
              Graphic designer and creative director. Marks, posters, and campaign systems for startups.
            </p>
            <motion.a
              href="/contact.html"
              whileTap={{ scale: 0.96 }}
              className="group mt-1 inline-flex w-fit items-center gap-2.5 rounded-full bg-[#d6ff32] py-0.5 pr-1 pl-5"
            >
              <span className="text-sm font-medium" style={{ color: "#0e0d0b" }}>Start a project</span>
              <span className="flex size-10 items-center justify-center rounded-full bg-[#111111]">
                <FaArrowRight className="size-4 text-[#fafafa] transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </motion.a>
            <p className="text-xs text-[#7a7368]">© {year} Khureltulga Gantsetseg</p>
          </motion.div>
          <nav
            aria-label="Footer"
            className="grid w-full max-w-[540px] grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3"
          >
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="m-0 font-mono text-[11px] font-normal tracking-[0.16em] text-[#7a7368] uppercase">{col.title}</h3>
                <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0" style={{ listStyle: "none" }}>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-sm whitespace-nowrap"
                        style={{ color: "#e8e0cc" }}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </motion.div>
      <div className="relative overflow-hidden px-3 pt-6 pb-0 md:px-6 md:pt-14">
        <p
          className="select-none text-center font-sans font-extrabold tracking-[-0.06em] text-[#e8e0cc]"
          style={{
            fontSize: "clamp(2.4rem, 12.5vw, 11rem)",
            lineHeight: 0.78,
            transform: "translateY(18%)",
          }}
        >
          MICHAEL
        </p>
      </div>
    </footer>
  );
}
