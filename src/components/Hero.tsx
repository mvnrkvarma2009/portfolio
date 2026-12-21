
import { Inspector } from "./Inspector";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Menu,
  X,
  LayoutList,
  Aperture,
  Pause,
  Play,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { contact, name, navigation, projects } from "../data/portfolio";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const Iris = lazy(() => import("./Iris"));
gsap.registerPlugin(ScrollTrigger);
function QuickView() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="quick" onClick={() => dialog.current?.showModal()}>
        <LayoutList size={17} />
        Recruiter view
      </button>
      <dialog
        className="summary"
        aria-labelledby="fastTitle"
        ref={dialog}

        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div>
          <button
            className="dismiss"
            aria-label="Close recruiter view"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <span className="label">Recruiter view</span>
          <h2 id="fastTitle">{name}</h2>
          <p>Computer science and engineering student focused on AI, machine learning and interactive 3D applications.</p>
          <div className="recruitLinks">
            <a href="./Nagendra-Varma-Profile-3.pdf" download="Nagendra-Varma-Profile-3.pdf">Download profile ↓</a>
            <a href={contact.github}>GitHub ↗</a><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
            <a href="#handoff" onClick={()=>dialog.current?.close()}>Try the local demo</a>
            <a href={"mailto:"+contact.email}>Email ↗</a>
          </div>
          {projects.map((project, i) => (
            <div className="digest" key={project.title}>
              <h3>{project.title}</h3>
              <p>{project.copy}</p>
              <div className="flex gap-5 flex-wrap">
                <a href={project.live} target="_blank" rel="noreferrer">
                  Live demo <ArrowUpRight size={15} />
                </a>
                {project.source && (
                  <a href={project.source} target="_blank" rel="noreferrer">
                    Source <ArrowUpRight size={15} />
                  </a>
                )}
                <a href={"#work-" + i} onClick={() => dialog.current?.close()}>
                  Details <ArrowDown size={15} />
                </a>
              </div>
            </div>
          ))}
          <a href={"mailto:" + contact.email}>{contact.email}</a>
        </div>
      </dialog>
    </>
  );
}
function Header() {
  const [menu, set] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <a className="brand" href="#home" onClick={() => set(false)}>
        <img src="./mark.svg" width="52" alt="" />
        {name}
      </a>
      <nav className={menu ? "open" : ""}>
        {navigation.map(([id, text]) => (
          <a key={id} href={"#" + id} onClick={() => set(false)}>
            {text}
          </a>
        ))}
        <a
          className="mobileGit"
          href={contact.github}
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </nav>
      <div className="headActions">
        <QuickView />
        <a
          className="button github"
          href={contact.github}
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ArrowUpRight size={16} />
        </a>
        <button
          className="toggle"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          onClick={() => set(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
const principles = [
  [
    "Grind.",
    "Get close to the problem.",
    "I study computer science and engineering with a focus on AI and machine learning. When I get curious about something, I build a version I can test.",
  ],
  [
    "Glow.",
    "Make the invisible visible.",
    "That’s what led me to ShatterCraft. A running engine is hard to read. Slow it down, cut through the casing, and the sequence of events becomes clear.",
  ],
  [
    "Repeat.",
    "Follow the next question.",
    "I took the same approach to AI. Sift makes it easier to choose a tool. AI Memory tackles what happens when the work has to move from one tool to another.",
  ],
];
export function Hero() {
  const [phone, setPhone] = useState(
    () => matchMedia("(max-width:760px)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(max-width:760px)");
    const resize = () => setPhone(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  const chapter = useRef<{progress:number;pressed:boolean;paint?:()=>void}>({ progress: 0.33, pressed: false });
  const reduce = useReducedMotion();
  const [paused, set] = useState(false);
  const still = Boolean(reduce || paused);
  useEffect(()=>{
    document.documentElement.classList.toggle("paused",paused)
    window.dispatchEvent(new Event("motionchange"))
    return ()=>document.documentElement.classList.remove("paused")
  },[paused]);
  const root = useRef<HTMLDivElement>(null);
  const drive = useRef<{progress:number;pressed:boolean;paint?:()=>void}>({ progress: 0, pressed: false });
  useEffect(() => {
    if (still) return;
    const region = root.current!;
    const instrument=region.querySelector<HTMLElement>(".instrument")!
    const mobile=region.querySelector<HTMLElement>(".mobileFlow")
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: region,
        start: "top top",
        end: "bottom bottom",
        onUpdate: ({ progress: p }) => {
          drive.current.progress = p; drive.current.paint?.();
          instrument.style.setProperty("--travel",p.toFixed(4));
        },
      });
      if (!phone) {
        gsap.to(".intro", {yPercent:-18,opacity:0,scale:0.96,transformOrigin:"left center",ease:"none",
          scrollTrigger:{trigger:"#home",start:"top top",end:"75% top",scrub:true}})
        gsap.fromTo(".callouts path",{strokeDasharray:400,strokeDashoffset:400},{strokeDashoffset:0,ease:"none",
          scrollTrigger:{trigger:region,start:"28% top",end:"47% top",scrub:true}})
      }
      if (phone)
        ScrollTrigger.create({
          trigger: region.querySelector("#about"),
          start: "top top",
          end: "bottom bottom",
          onUpdate: ({ progress }) => {
            chapter.current.progress = 0.32 + 0.575 * progress; chapter.current.paint?.();
            const step=String(Math.round(progress*2)); if(region.dataset.step!==step)region.dataset.step=step;
            mobile?.style.setProperty(
              "--chapter",
              String(chapter.current.progress),
            );
          },
        });
      if (!phone)
        gsap.utils.toArray<HTMLElement>(".statement").forEach((node) => {
          gsap.fromTo(
            node,
            { opacity: 0.28, y: 65 },
            {
              opacity: 1,
              y: 0,
              scrollTrigger: {
                trigger: node,
                start: "top 92%",
                end: "center 58%",
                scrub: true,
              },
            },
          );
        });
    }, region);
    return () => {
      ctx.revert();
        instrument.style.removeProperty("--travel");
      drive.current.progress = 0;
      delete region.dataset.step;
      mobile?.style.removeProperty("--chapter");
    };
  }, [still, phone]);
  return (
    <div ref={root} className={"sequence" + (still ? " still" : "")}>
      <div className="rig">
        <div className="instrument">
          <svg aria-hidden="true" className="callouts" viewBox="0 0 600 600">
            <path d="M111 153V81H50 M328 175V62H390 M555 346V495H518" />
            <circle cx="111" cy="153" r="4" />
            <circle cx="328" cy="175" r="4" />
            <circle cx="555" cy="346" r="4" />
            <text x="50" y="70">
              BEZEL
            </text>
            <text x="337" y="50">
              BLADES
            </text>
            <text x="450" y="517">
              HOUSING
            </text>
          </svg>
          <img className="monogram" src="./mark.svg" alt="" />
          <div className="sitter">
            <img src="./portrait.webp" alt={name} fetchPriority="high" />
          </div>
          <Suspense fallback={null}>
            <Iris drive={drive} still={still} />
          </Suspense>
        </div>
      </div>
      <section id="home">
        <Header />
        <div className="wrap intro">
          <div className="eyebrow">Computer science &middot; AI &amp; 3D</div>
          <h1>
            {["Nagendra", "Varma"].map((word, i) => (
              <span key={word}>
                <motion.b
                  initial={reduce ? false : { y: "12%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.48,
                    delay: i * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {word}
                  {i === 1 && <em>.</em>}
                </motion.b>
              </span>
            ))}
          </h1>
          <div className="signature">
            GRIND. <strong>GLOW.</strong> REPEAT.
          </div>
          <p>
            I build machines you can take apart in a browser and AI tools that help you carry work between chats.
          </p>
          <div className="actions" onPointerMove={e=>{
            const b=(e.target as Element).closest<HTMLElement>(".button")
            if(!b||still||e.pointerType!=="mouse")return
            const rect=b.getBoundingClientRect()
            b.style.setProperty("--mx",(e.clientX-rect.left-rect.width/2)*.065+"px")
            b.style.setProperty("--my",(e.clientY-rect.top-rect.height/2)*.11+"px")
          }} onPointerOut={e=>{
            const b=(e.target as Element).closest<HTMLElement>(".button")
            b?.style.removeProperty("--mx");b?.style.removeProperty("--my")
          }}>
            <a className="button primary" href="#projects">
              Explore Projects <ArrowDown size={17} />
            </a>
            <a className="button" href="#contact">Get in touch <ArrowUpRight size={17}/></a>
          </div>
        </div>
        <div className="wrap base">
          <a href="#about" aria-label="Scroll to explore">
            <i /> <span>Scroll to explore</span>
          </a>
          <Inspector still={still} />
          {!reduce && (
            <>
              <button
                className="trigger" aria-label="Hold to close iris" title="Hold to close iris"
                disabled={paused}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  {drive.current.pressed = true;drive.current.paint?.();}
                }}
                onLostPointerCapture={() => {drive.current.pressed = false;drive.current.paint?.()}}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter")
                    {drive.current.pressed = true;drive.current.paint?.();}
                }}
                onKeyUp={() => {drive.current.pressed = false;drive.current.paint?.()}}
                onBlur={() => {drive.current.pressed = false;drive.current.paint?.()}}
              >
                <Aperture size={17} />
                <span>Hold to close</span>
              </button>
              <button onClick={() => set(!paused)}>
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? "Play" : "Pause"} motion
              </button>
            </>
          )}
        </div>
      </section>
      <section id="about" className="wrap philosophy">
        <div className="chapterStage">
          {phone && !still && (
            <div className="mobileFlow">
              <img className="monogram" src="./mark.svg" alt="" />
              <Suspense fallback={null}>
                <Iris drive={chapter} still={still} />
              </Suspense>
            </div>
          )}
          {principles.map(([word, title, copy], i) => (
            <div className={"statement step" + i} key={word}>
              <div className="label">
                {["About me", "My approach", "What comes next"][i]}
              </div>
              <h2>{word}</h2>
              <h3>{title}</h3>
              <p>{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
export function Closing() {
  const [paused,setPaused]=useState(false)
  useEffect(()=>{
   const sync=()=>setPaused(document.documentElement.classList.contains("paused"))
   window.addEventListener("motionchange",sync)
   return ()=>window.removeEventListener("motionchange",sync)
  },[])
  const still = !!useReducedMotion()||paused;
  const drive = useRef<{progress:number;pressed:boolean;paint?:()=>void}>({ progress: 1, pressed: false });
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (still) return;
    const st = ScrollTrigger.create({
      trigger: ref.current!,
      start: "top bottom",
      end: "center 64%",
      onUpdate: (e) => {
        drive.current.progress = e.progress; drive.current.paint?.();
      },
    });
    return () => st.kill();
  }, [still]);
  return (
    <div className="seal" ref={ref}>
      <img src="./mark.svg" alt="" />
      <Suspense fallback={null}>
        <Iris drive={drive} still={still} closing />
      </Suspense>
    </div>
  );
}
