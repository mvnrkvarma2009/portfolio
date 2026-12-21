import { useState, useRef, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { Maximize2, X, ChevronRight, ChevronLeft } from "lucide-react";

import { galleries } from "../data/portfolio";

export function Sift() {
  const slides = galleries[1];
  const [active, set] = useState(0);
  const touch=useRef({x:0,y:0})
  const suppress=useRef(false)
  const swipe={
    onTouchStart:(e:React.TouchEvent)=>{
      suppress.current=false
      touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY}
    },
    onTouchEnd:(e:React.TouchEvent)=>{
      const dx=e.changedTouches[0].clientX-touch.current.x
      const dy=e.changedTouches[0].clientY-touch.current.y
      if(Math.abs(dx)>42&&Math.abs(dx)>1.6*Math.abs(dy)&&!e.touches.length){
        suppress.current=true
        step(dx<0?1:-1)
      }
    }
  }
  const modal = useRef<HTMLDialogElement>(null);
  const [label, url] = slides[active] ?? slides[0];
  function step(by: number) {
    set((v) => (v + by + slides.length) % slides.length);
  }
  return (
    <div className="gallery">
      <div className="viewbar">
        <span>Sift / {label}</span>
        <div>
          <button aria-label="Previous screenshot" onClick={() => step(-1)}>
            <ChevronLeft size={18} />
          </button>
          <span>
            {active + 1} / {slides.length}
          </span>
          <button aria-label="Next screenshot" onClick={() => step(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <button
        className="screen" {...swipe}
        aria-label={"Enlarge " + label}
        onClick={e=>{if(!suppress.current||e.detail===0)modal.current?.showModal();suppress.current=false}} onPointerDown={()=>suppress.current=false}
      >
        <img key={url} loading="lazy" src={url} alt={label} />
        <Maximize2 size={18} />
      </button>
      <div className="tabs">
        {slides.map(([title], i) => (
          <button
            key={title}
            aria-pressed={active === i}
            onClick={() => set(i)}
          >
            {title}
          </button>
        ))}
      </div>
      <dialog
        ref={modal}

        aria-label={label}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) modal.current?.close();
        }}
      >
        <img {...swipe} loading="lazy" src={url} alt={label} />
        <div>
          <button aria-label="Previous" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          {label}
          <button aria-label="Next" onClick={() => step(1)}>
            <ChevronRight />
          </button>
          <button aria-label="Close" onClick={() => modal.current?.close()}>
            <X />
          </button>
        </div>
      </dialog>
    </div>
  );
}
export function ProjectScene({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center", "end start"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [8, 0, -5]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.96, 1, 0.98]);
  return (
    <div className="depth" ref={ref}>
      <motion.div style={reduced ? {} : { rotateX, scale }}>
        {children}
      </motion.div>
    </div>
  );
}

const examples = [
  {
    name: "Engine demo",
    prompt:
      "Let's show how an engine works in the browser. Start with a V8 that people can slow down. We still need to test the cutaway on mobile.",
    sample: [
      "Show how a machine works in the browser.",
      "Start with a running V8 and let the viewer slow it down.",
      "Test the cutaway controls on a phone.",
    ],
  },
  {
    name: "AI search",
    prompt:
      "Help me find an AI tool for writing code. Only include tools with a free tier. Next, check which ones run locally.",
    sample: [
      "Find an AI coding tool.",
      "Only consider tools with a free tier.",
      "Check which tools can run locally.",
    ],
  },
  {
    name: "Study plan",
    prompt:
      "I want to learn Python by building a small app. Let's start with a calculator. Next time we should test division by zero.",
    sample: [
      "Learn Python by building an app.",
      "Start with a calculator.",
      "Test how the app handles division by zero.",
    ],
  },
];
const memories = ["Goal", "Decisions", "Next step"];
export function Memory() {
  const [focus, set] = useState(1);
  const [example, choose] = useState(0);
  const { sample, prompt } = examples[example];
  return (
    <div className="memory">
      <div className="sampleText">
        <div className="label">Example conversation</div>
        <div className="examples">
          {examples.map(({ name }, i) => (
            <button
              key={name}
              aria-pressed={i === example}
              onClick={() => choose(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <p>“{prompt}”</p>
      </div>
      <div className="network">
        <span>Source chat</span>
        <div>
          {memories.map((text, i) => (
            <button
              key={text}
              onClick={() => set(i)}
              aria-pressed={focus === i}
            >
              {text}
            </button>
          ))}
        </div>
        <span>New chat</span>
        <svg
          viewBox="0 0 600 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {memories.map((m, i) => (
            <path
              key={m}
              className={focus === i ? "lit" : ""}
              d={`M80 150 C180 150,160 ${60 + 90 * i},300 ${60 + 90 * i} S420 150,520 150`}
            />
          ))}
        </svg>
      </div>
      <div className="recall" aria-live="polite">
        <span>New chat recalls &nbsp; / &nbsp; {memories[focus]}</span>
        <p key={focus}>{sample[focus]}</p>
      </div>
    </div>
  );
}
