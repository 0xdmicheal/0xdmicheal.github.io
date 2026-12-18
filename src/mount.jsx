import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { MorphingButton } from "./components/watermelon/morphing-button.jsx";
import { WorkGallery } from "./components/watermelon/work-bento.jsx";
import { ProcessFlow } from "./components/watermelon/process-flow.jsx";
import { StatsGrid } from "./components/watermelon/stats-grid.jsx";
import { FeatureGrid } from "./components/watermelon/feature-grid.jsx";
import { CtaBlock } from "./components/watermelon/cta-block.jsx";
import { StudioFooter } from "./components/watermelon/studio-footer.jsx";
import { ContactSection } from "./components/watermelon/contact-section.jsx";
import { StudioHero } from "./components/watermelon/studio-hero.jsx";
import { FeaturedCase } from "./components/watermelon/featured-case.jsx";
import { WritingList } from "./components/watermelon/writing-list.jsx";
import { ArticleView } from "./components/watermelon/article-view.jsx";
import { Home } from "./pp/home.jsx";
import { AboutIntro } from "./pp/about-intro.jsx";
import "./tailwind.css";

function mount(id, node) {
  const el = document.getElementById(id);
  if (!el) return;
  createRoot(el).render(<StrictMode>{node}</StrictMode>);
}

mount("wm-hero", <StudioHero />);
mount("wm-featured", <FeaturedCase />);

mount(
  "wm-morph",
  <MorphingButton
    onSubmit={(email) => {
      window.location.href = `mailto:decentralizedmicheal@gmail.com?subject=${encodeURIComponent("Project")}&body=${encodeURIComponent(email)}`;
    }}
  />
);

mount("wm-process", <ProcessFlow />);
mount("wm-work", <WorkGallery />);
mount("wm-stats", <StatsGrid />);
mount("wm-features", <FeatureGrid />);
mount("wm-cta", <CtaBlock />);
mount("pp-home", <Home />);
mount("pp-works", <Home intro={false} initialView="list" />);
// about.html ships this block as static HTML (so it shows on the first frame);
// hydrate it instead of re-rendering, so the word entrance plays once.
const aboutIntro = document.getElementById("pp-about-intro");
if (aboutIntro) hydrateRoot(aboutIntro, <StrictMode><AboutIntro /></StrictMode>);
mount("wm-contact", <ContactSection />);
mount("wm-writing", <WritingList />);
mount("wm-article", <ArticleView />);

