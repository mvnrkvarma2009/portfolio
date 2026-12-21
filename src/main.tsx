import { Handoff } from "./components/Handoff";
import { Theater } from "./components/Theater";
import { useState,useLayoutEffect } from "react";

import { Commands } from "./components/Commands";
import { Progress } from "./components/Progress";
import { createRoot } from "react-dom/client";
import { type ReactNode } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ArrowUp, ArrowLeft, ArrowRight } from "lucide-react";
import { Lab, Notes, Stack } from "./components/Notes";
import { Hero, Closing } from "./components/Hero";
import { Showcase } from "./components/Showcase";
import { Sift, Memory, ProjectScene } from "./components/Previews";
import { contact, projects, name, galleries } from "./data/portfolio";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/barlow-condensed/latin-800.css";
import "./style.css";

const steps = [
  [
    "Discovering computer science",
    "I started with computer science and kept coming back to a question. How does software make decisions from data?",
  ],
  [
    "Running AI locally",
    "I began experimenting with local models to understand how they behave beyond a hosted chat window.",
  ],
  [
    "Launching ShatterCraft Studio",
    "I started building interactive models so I could follow a piston through its stroke and see how a crank becomes a walking motion.",
  ],
  [
    "Building Sift and AI Memory",
    "I'm working on two questions. How do we discover the right AI tools? How do we keep context between conversations?",
  ],
  [
    "Grind. Glow. Repeat.",
    "I keep testing new tools against problems I know, then build small experiments to see what changes.",
  ],
];

function Section({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.section
      id={id}
      className="blockSection wrap"
      initial={reduced ? false : { opacity: 0.86, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -4% 0px" }}
      transition={{ duration: 0.26 }}
    >
      <div className="label">{label}</div>
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}
function Link({ url, text }: { url: string; text: string }) {
  return url ? (
    <a className="link" href={url} target="_blank" rel="noreferrer">
      {text}
      <ArrowUpRight size={16} />
    </a>
  ) : null;
}
function Contact() {
  return (
    <Section
      id="contact"
      label="Contact"
      title="Let's build something unexpected."
    >
      <Closing />
      <p>
        Have a role, an idea, or a difficult engineering problem in mind? I'd
        love to hear about it.
      </p>
      <div className="flex flex-wrap items-center gap-6 mt-9">
        <a className="address" href={"mailto:" + contact.email}>
          {contact.email}
          <ArrowUpRight />
        </a>
        <Link text="GitHub" url={contact.github} />
        <Link text="LinkedIn" url={contact.linkedin} />
        <Link text="X / Twitter" url={contact.x} />
      </div>
      <footer>
        <span>
          &copy; {new Date().getFullYear()} {name}
        </span>
        <span>Grind. Glow. Repeat.</span>
        <a href="#home" aria-label="Back to top">
          <ArrowUp size={20} />
        </a>
      </footer>
    </Section>
  );
}
function App() {
  const [selected,pick]=useState(0)
  useLayoutEffect(()=>{
   function route(){
     const hash=location.hash.slice(1)
     const i=hash==="handoff"?2:/^work-[012]$/.test(hash)?Number(hash.slice(-1)):-1
     if(i>=0)pick(i)
     if(["journey","stack","lab"].includes(hash)){
       const panel=document.getElementById(hash) as HTMLDetailsElement
       panel.open=true
     }
     if(i>=0||["journey","stack","lab"].includes(hash))requestAnimationFrame(()=>document.getElementById(hash)?.scrollIntoView())
   }
   route()
   function repeat(e:MouseEvent){
     const a=(e.target as Element).closest("a")
     if(a&&a.hash&&a.getAttribute("href")===location.hash)route()
   }
   window.addEventListener("click",repeat)
   window.addEventListener("hashchange",route)
   return ()=>{window.removeEventListener("click",repeat);window.removeEventListener("hashchange",route)}
  },[])
  return (
    <MotionConfig reducedMotion="user">
      <Progress />
      <Commands/>
      <main>
        <Hero/>
        <Section id="projects" label="Projects" title="Selected work">
          <Theater />
          <nav className="workIndex" aria-label="Project shortcuts">
            {projects.map((p, i) => (
              <a key={p.title} aria-current={selected===i?"true":undefined} href={"#work-" + i}>
                <div className="cover5" aria-hidden="true">
                  {i<2?<img loading="lazy" alt="" src={galleries[i][0][1]}/>:<svg viewBox="0 0 320 150">
                    {Array.from({length:23},(_,j)=><path key={j} d={"M0 "+(j*6+9)+" C110 10,145 155,195 "+(j*5+16)+" S280 30,340 "+(145-j*6)} stroke={j%4===0?"#ffad9e":"#ff392f"} strokeWidth={j%4===0?1.6:.8} fill="none"/>)}
                  </svg>}
                </div>
                <span className="cardTitle">{p.title}<ArrowUpRight size={20}/></span>
                <small>{["Explore three machines","Browse five product views","Sort your own notes"][i]}</small>
              </a>
            ))}
          </nav>
          {projects.map(({ title, copy, features, live, source, label }, i) => (
            <article hidden={selected!==i} id={"work-" + i} key={title}>
              <div>
                <div className="label">{label}</div>
                <h3>{title}</h3>
                <p>{copy}</p>
                {features && (
                  <ul>
                    {features.map((f) => (
                      <motion.li key={f}>{f}</motion.li>
                    ))}
                  </ul>
                )}
                <div className="workLinks flex flex-wrap gap-6 mt-7">
                  <Theater start={i} />
                  {i===2&&<a href="#handoff" className="link">Try it here <ArrowRight size={15}/></a>}
                  <Link url={live} text="Live Demo" />
                  <Link url={source} text={i ? "Source" : "GitHub"} />
                </div>
              </div>

              {i === 0 ? (
                <Showcase />
              ) : i === 1 ? (
                <Sift />
              ) : (
                <ProjectScene>
                  <Memory />
                </ProjectScene>
              )}
              {i===2&&<Handoff/>}
              <Notes index={i} expanded={false}/>
              <nav className="switchWork" aria-label={title + " navigation"}>
                <a href={i ? "#work-" + (i - 1) : "#projects"}>
                  <ArrowLeft size={16} />
                  {projects[i - 1]?.title ?? "All projects"}
                </a>
                <a
                  href={i === projects.length - 1 ? "#lab" : "#work-" + (i + 1)}
                >
                  {projects[i + 1]?.title ?? "AI Lab"}
                  <ArrowRight size={16} />
                </a>
              </nav>
            </article>
          ))}
        </Section>
        <div className="more wrap">
          <details id="lab"><summary>AI lab</summary><Lab/></details>
          <details id="stack"><summary>What I build with</summary><Stack/></details>
          <details id="journey"><summary>My path so far</summary>
          <ol>
            {steps.map(([title, text]) => (
              <motion.li
                key={title}
                initial={{ opacity: 0.62, x: 8 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ amount: 0.45 }}
              >
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.li>
            ))}
          </ol>
          </details>
        </div>
        <Contact />
      </main>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
import "./system.css";
import "./upgrade.css";
import "./cinema.css";
import "./final.css";
import "./finish.css";
if(import.meta.env.PROD && location.protocol!=="file:" && "serviceWorker" in navigator && document.querySelector('link[rel="manifest"]')){
 window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.warn))
}
