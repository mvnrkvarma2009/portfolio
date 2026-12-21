import {useRef,useState} from "react";
import {createPortal} from "react-dom";
import {ArrowUpRight,Maximize2,X,Clapperboard} from "lucide-react";
import {useReducedMotion} from "framer-motion";
import {film,projects} from "../data/portfolio";
import {Sift,Memory} from "./Previews";

export function Theater({start}:{start?:number}) {
 const ref=useRef<HTMLDialogElement>(null)
 const video=useRef<HTMLVideoElement>(null)
 const reduced=useReducedMotion()
 const [index,set]=useState<number|null>(null)
 const [chapter,mark]=useState(0)
 const resume=useRef<HTMLVideoElement|null>(null)
 function show(i:number){
   set((i+projects.length)%projects.length)
   mark(0)
   ref.current?.scrollTo(0,0)
   if(ref.current?.open)ref.current.querySelector<HTMLButtonElement>(".filmTop button")?.focus({preventScroll:true})
 }
 function launch(){
   const playing=document.querySelector<HTMLVideoElement>(".track video")
   if(playing&&!playing.paused){resume.current=playing;playing.pause()}
   show(start??0)
   ref.current?.showModal()
 }
 return <>
  <button className={start===undefined?"showReel":"expandProject"} onClick={launch}>
   {start===undefined?<><Clapperboard size={19}/>Project cinema</>:<><Maximize2 size={15}/>Full screen</>}
  </button>
  {createPortal(<dialog className="theater" ref={ref} aria-label="Project cinema"
    onClose={()=>{
      set(null)
      resume.current?.play().catch(()=>{})
      resume.current=null
    }}
    onKeyDown={e=>{
     if(index===null||e.target instanceof HTMLVideoElement||e.defaultPrevented||ref.current?.querySelector("dialog[open]"))return
     if(e.key==="ArrowRight"||e.key==="ArrowLeft"){
       e.preventDefault()
       show(index+(e.key==="ArrowRight"?1:-1))
     }
    }}>
    <div className="filmTop">
     <div><Clapperboard size={19}/> Project cinema</div>
     <button aria-label="Close project cinema" onClick={()=>ref.current?.close()}><X/></button>
    </div>
    {index!==null&&<>
      <div className="filmFrame" key={index}>
       <div className="filmTitle"><h2>{projects[index].title}</h2>
        <a href={projects[index].live} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={16}/></a>
       </div>
       {index===0?<div className="reel">
        <video ref={video} controls playsInline muted autoPlay={!reduced} poster={film.poster} src={film.video}
         onTimeUpdate={e=>{const t=e.currentTarget.currentTime;mark(film.chapters.reduce<number>((n,[,s],i)=>t>=s?i:n,0))}}/>
        <div className="cuts">{film.chapters.map(([label,time],i)=>
          <button key={label} aria-pressed={i===chapter} onClick={()=>{const v=video.current!;v.currentTime=time;v.play().catch(()=>{})}}>{label}</button>)}</div>
       </div>:index===1?<Sift/>:<Memory/>}
      </div>
      <div className="filmNav">{projects.map((p,i)=>
       <button key={p.title} aria-pressed={index===i} onClick={()=>show(i)}><small>0{i+1}</small>{i===0?"ShatterCraft":p.title}</button>
      )}</div>
    </>}
  </dialog>,document.body)}
 </>
}
