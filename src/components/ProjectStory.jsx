import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronRight, ExternalLink, Github } from "lucide-react";
import RollText from "./RollText";

const TAG_LABELS = {
  "next.js": "Next.js",
  react: "React",
  typescript: "TypeScript",
  javascript: "JavaScript",
  tailwind: "Tailwind",
  "framer-motion": "Framer Motion",
  firebase: "Firebase",
  supabase: "Supabase",
  html: "HTML",
  ai: "AI",
  web: "Web",
  utility: "Utility",
  "tanstack-query": "TanStack Query",
  zod: "Zod",
  tiptap: "Tiptap",
};

function ProjectDetails({ project, onDetails }) {
  return (
    <div className="space-y-5">
      <h3 className="font-display text-3xl sm:text-4xl xl:text-5xl leading-[1.02] text-text-primary">
        {project.title}
      </h3>
      <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-md">
        {project.desc}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {project.tags.slice(0, 5).map((t) => (
          <span
            key={t}
            className="font-mono text-[10px] px-2 py-0.5 rounded-[4px] bg-surface-subtle text-text-secondary"
          >
            {TAG_LABELS[t] ?? t}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {project.live && (
          <a
            href={project.live}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-minimal-primary !py-2 !px-3.5 !text-xs"
            aria-label={`Open live site for ${project.title}`}
          >
            <RollText text="Live Preview" /> <ExternalLink size={12} />
          </a>
        )}
        {!project.live && project.liveSoon && (
          <span
            className="btn-minimal-primary !py-2 !px-3.5 !text-xs opacity-45 cursor-not-allowed select-none"
            aria-disabled="true"
            title="Live link coming soon"
          >
            Live soon <ExternalLink size={12} />
          </span>
        )}
        {project.code && (
          <a
            href={project.code}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-minimal-secondary !py-2 !px-3.5 !text-xs"
            aria-label={`View code repository for ${project.title}`}
          >
            <Github size={13} /> <RollText text="Code" />
          </a>
        )}
        <button
          type="button"
          onClick={() => onDetails(project)}
          className="ml-1 text-xs font-mono font-medium text-text-tertiary hover:text-text-primary transition-colors flex items-center gap-1 group/btn"
        >
          <RollText text="Details" />
          <ArrowRight size={12} className="group-hover/btn:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}

// Pinned scroll story: on large screens the details column stays pinned while
// screenshots scroll past; the project whose screenshot crosses the middle of
// the viewport becomes active. On small screens it is a simple stacked list.
export default function ProjectStory({ projects, onSelectProject }) {
  const [active, setActive] = useState(0);
  const shotRefs = useRef([]);

  useEffect(() => {
    const shots = shotRefs.current.slice(0, projects.length).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    shots.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [projects]);

  const jumpTo = (i) => {
    shotRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="min-[700px]:grid min-[700px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[700px]:gap-8 lg:gap-14 xl:gap-20">
      {/* Pinned details column (large screens only) */}
      <div className="hidden min-[700px]:block">
        <div className="sticky top-24 flex min-h-[calc(100vh-8rem)] flex-col justify-between py-6">
          <div className="grid">
            {projects.map((project, i) => (
              <div
                key={project.id}
                inert={i !== active}
                className={`story-panel [grid-area:1/1] ${i === active ? "is-active" : ""}`}
              >
                <ProjectDetails project={project} onDetails={onSelectProject} />
              </div>
            ))}
          </div>

          <nav aria-label="Projects" className="pt-8 border-t border-border">
            <ul className="space-y-1">
              {projects.map((project, i) => (
                <li key={project.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(i)}
                    aria-current={i === active ? "true" : undefined}
                    className={`story-nav flex items-center gap-2 text-left text-sm transition-colors ${
                      i === active ? "text-text-primary font-semibold" : "text-text-tertiary hover:text-text-secondary"
                    }`}
                  >
                    <ChevronRight size={15} strokeWidth={2.25} className="story-nav-icon shrink-0" aria-hidden="true" />
                    {project.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Scrolling screenshots (and, on small screens, the details under each) */}
      <div className="divide-y divide-border-strong min-[700px]:divide-y-0">
        {projects.map((project, i) => (
          <article
            key={project.id}
            className="py-12 first:pt-0 last:pb-0 min-[700px]:py-0 min-[700px]:flex min-[700px]:min-h-[85vh] min-[700px]:items-center"
          >
            <div className="w-full space-y-6">
              <button
                type="button"
                ref={(el) => (shotRefs.current[i] = el)}
                data-index={i}
                onClick={() => onSelectProject(project)}
                aria-label={`Open details for ${project.title}`}
                className={`story-shot block w-full overflow-hidden rounded-[6px] bg-surface-subtle ${
                  i === active ? "is-active" : ""
                }`}
              >
                <img
                  src={project.image}
                  alt={`Screenshot of ${project.title}`}
                  className="aspect-[16/10] w-full object-cover object-top"
                  loading="lazy"
                />
              </button>
              <div className="min-[700px]:hidden">
                <ProjectDetails project={project} onDetails={onSelectProject} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
