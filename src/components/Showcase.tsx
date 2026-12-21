import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { galleries, film, machines } from "../data/portfolio";

export function Showcase() {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused,freeze]=useState(false)
  useEffect(()=>{
    const sync=()=>freeze(document.documentElement.classList.contains("paused"))
    window.addEventListener("motionchange",sync)
    return ()=>window.removeEventListener("motionchange",sync)
  },[])
  const reduced = useReducedMotion()||paused;
  const [scrub, setScrub] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState(0);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    const video = ref.current!;
    if (scrub) {
      video.pause();
      if(video.readyState===0){video.preload="metadata";video.load()}
      let frame = 0;
      const sync = () => {
        frame = 0;
        const rect = track.current!.getBoundingClientRect();
        const fraction = Math.max(
          0,
          Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)),
        );
        if (Number.isFinite(video.duration))
          video.currentTime = fraction * (video.duration - 0.1);
      };
      const queue = () => {
        if (!frame) frame = requestAnimationFrame(sync);
      };

      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
      video.addEventListener("loadedmetadata", queue);
      sync();
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", queue);
        window.removeEventListener("resize", queue);
        video.removeEventListener("loadedmetadata", queue);
      };
    }
    let resume = !reduced;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.32) {
          if (resume && !video.ended) video.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          if (!video.paused) {
            resume = true;
            video.pause();
          } else if (video.currentTime > 0) resume = false;
        }
      },
      { threshold: [0, 0.32] },
    );
    io.observe(video);
    return () => {
      io.disconnect();
      video.pause();
    };
  }, [reduced, scrub]);
  function seek(seconds: number) {
    const video = ref.current!;
    if (scrub) {
      if(!Number.isFinite(video.duration))return;
      const el = track.current!;
      window.scrollTo({
        top:
          window.scrollY +
          el.getBoundingClientRect().top +
          (seconds / (video.duration - 0.1)) * (el.offsetHeight - innerHeight),
        behavior: "instant",
      });
      return;
    }
    video.currentTime = seconds;
    video.play().catch(() => {});
  }
  return (
    <>
      <div ref={track} className={scrub ? "track scrub" : "track"}>
        <div className="cinema">
          <div className="filmBar">
            <span>{scrub ? "Scroll to seek" : "Studio film"}</span>
            <button
              aria-pressed={scrub}
              onClick={() => {
                const el = track.current!;
                const top = scrollY + el.getBoundingClientRect().top;
                setScrub(!scrub);
                requestAnimationFrame(() =>
                  window.scrollTo({ top, behavior: "instant" }),
                );
              }}
            >
              {scrub ? "Return to playback" : "Scrub with scroll"}
            </button>
          </div>
          <video
            ref={ref}
            muted
            playsInline
            controls={!scrub}
            preload="none"
            aria-label="ShatterCraft Studio showcase film"
            poster={film.poster}
            src={film.video}
            onError={() => setBlocked(true)}
            onTimeUpdate={(e) => {
              const elapsed = e.currentTarget.currentTime;
              setChapter(
                film.chapters.reduce(
                  (selected, [, time], i) => (elapsed >= time ? i : selected),
                  0,
                ),
              );
            }}
          />
          {blocked ? (
            <p>Open the live studio to see the simulations.</p>
          ) : (
            <div className="chapters">
              {film.chapters.map(([label, time], i) => (
                <button
                  key={label}
                  aria-pressed={chapter === i}
                  onClick={() => seek(time)}
                >
                  <small>00:{String(time).padStart(2, "0")}</small>
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="machineHeading">
        <h4>Inside the studio</h4>
        <p>Choose a machine to explore it live.</p>
      </div>
      <div className="machines">
        {galleries[0].map(([label, url], i) => (
          <a
            key={label}
            href={machines[i].live}
            target="_blank"
            rel="noreferrer"
          >
            <div>
              <img loading="lazy" src={url} alt={label + " simulation"} />
            </div>
            <h5>
              {label}
              <ArrowUpRight />
            </h5>
            <p>{machines[i].note}</p>
          </a>
        ))}
      </div>
    </>
  );
}
