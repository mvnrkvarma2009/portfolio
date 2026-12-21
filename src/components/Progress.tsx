import { useEffect, useState, useRef } from "react";
import { navigation, projects } from "../data/portfolio";
import { ArrowUp, Menu, X } from "lucide-react";

const items = navigation.flatMap(([id, title]) =>
  id === "projects"
    ? [
        [id, title],
        ...projects.map((project, index) => ["work-" + index, project.title]),
      ]
    : [[id, title]],
);
export function Progress() {
  const rail = useRef<HTMLDivElement>(null);
  const [open, set] = useState(false);
  const [section, select] = useState("");
  useEffect(() => {
    const chapters = items.map(([id]) => document.getElementById(id)!);
    let stops: { id: string; top: number }[] = [];
    let maxScroll = 1;
    let active = "";
    const update = () => {
      const y = Math.max(0, Math.min(scrollY, maxScroll));
      let id = "";
      for (const stop of stops) if (stop.top <= y) id = stop.id;
      if (y >= maxScroll - 5) id = "contact";
      rail.current?.style.setProperty("--read", String(y / maxScroll));
      if (active === id) return;
      active = id;
      select(id);
      if (!id) set(false);
    };
    const measure = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      stops = chapters.filter(el => !el.hidden).map(el => {
        // Ignore entrance transforms when measuring chapter positions.
        let top = -innerHeight * 0.4;
        for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null)
          top += node.offsetTop;
        return { id: el.id, top };
      });
      update();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    chapters.forEach(el => sizes.observe(el));
    const outside = (e: PointerEvent) => {
      if (!rail.current?.contains(e.target as Node)) set(false);
    };
    measure();
    window.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointerdown", outside);
    };
  }, []);
  return (
    <div
      className="rail"
      ref={rail}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="readout" />
      {section && (
        <div className="jump">
          <button
            aria-expanded={open}
            aria-label="Jump to section"
            onClick={() => set(!open)}
          >
            {open ? <X size={17} /> : <Menu size={17} />}
            <span>{items.find(([id]) => id === section)?.[1]}</span>
          </button>
          {open && (
            <nav aria-label="Jump to section">
              {items.map(([id, label]) => (
                <a
                  key={id}
                  className={id.startsWith("work-") ? "projectJump" : undefined}
                  aria-current={section === id ? "location" : undefined}
                  onClick={() => set(false)}
                  href={"#" + id}
                >
                  {label}
                </a>
              ))}
            </nav>
          )}
          <a href="#projects" onClick={()=>set(false)} aria-label="Projects" className="dockWork">Work</a>
          <a href="#contact" onClick={()=>set(false)} className="dockContact">Contact</a>
          <a href="#home" onClick={() => set(false)} aria-label="Return home">
            <ArrowUp size={16} />
          </a>
        </div>
      )}
    </div>
  );
}
