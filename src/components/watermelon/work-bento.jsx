import { PROJECTS } from "../../lib/projects.js";

function Card({ project }) {
  return (
    <a
      href={project.href}
      className="group block rounded-[1.6rem] border border-[#e4e4e4] bg-[#ffffff] p-2 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_10px_28px_rgba(0,0,0,0.06)] transition-transform duration-300 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.15rem] bg-[#0e0d0b]">
        <img
          src={project.image}
          alt={project.alt}
          className={`h-full w-full transition-transform duration-700 group-hover:scale-[1.04] ${
            project.pixel ? "object-contain p-10" : "object-cover"
          }`}
          style={project.pixel ? { imageRendering: "pixelated" } : undefined}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0d0b] via-[#0e0d0b]/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="font-serif text-2xl leading-none text-[#fafafa]">{project.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-[#fafafa]/75">{project.copy}</p>
        </div>
      </div>
    </a>
  );
}

export function WorkGallery({ home = false }) {
  const items = home ? PROJECTS.filter((p) => p.id !== "ediinzasag" && p.id !== "ubbw2026").slice(0, 6) : PROJECTS;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((project) => (
        <Card key={project.id} project={project} />
      ))}
    </div>
  );
}

export function WorkBento() {
  return <WorkGallery home />;
}
