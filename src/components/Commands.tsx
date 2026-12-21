import {useRef,useState,useEffect} from "react"
import {X} from "lucide-react"
import {projects,navigation} from "../data/portfolio"
export function Commands(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [query,search]=useState(""),[idx,set]=useState(0)
 function open(){if(document.querySelector("dialog[open]"))return;search("");set(0);dialog.current?.showModal();dialog.current?.querySelector("input")?.focus()}
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(dialog.current?.open)dialog.current.close();else open()}}
  window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key)
 },[])
 const items:[string,()=>void][]=[
  ["Inspect iris",()=>document.querySelector<HTMLButtonElement>(".inspect")?.click()],
  ["Recruiter view",()=>document.querySelector<HTMLDialogElement>("dialog.summary")?.showModal()],
  ["AI Memory · Sort notes",()=>{location.hash="handoff"}],
  ["Project cinema",()=>document.querySelector<HTMLButtonElement>(".showReel")?.click()],
  ...[...projects.map((p,i)=>["work-"+i,p.title]),...navigation].map(([id,title]):[string,()=>void]=>[title,()=>{location.hash=id}])
 ]
 const matches=items.filter(([s])=>s.toLowerCase().includes(query.toLowerCase().trim()))
 function run(i:number){if(matches[i]){dialog.current?.close();requestAnimationFrame(matches[i][1])}}
 return <>
 <button className="cmd" aria-label="Open commands" onClick={open}>Ctrl K</button>
 <dialog className="palette" ref={dialog} aria-label="Commands" onKeyDown={e=>{
  if(e.key==="Enter"&&e.target instanceof HTMLInputElement){e.preventDefault();run(idx)}
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const i=(idx+(e.key==="ArrowDown"?1:-1)+matches.length)%(matches.length||1);set(i);dialog.current?.querySelectorAll(".command")[i]?.scrollIntoView({block:"nearest"})}
 }}>
 <button aria-label="Close commands" className="closeCmd" onClick={()=>dialog.current?.close()}><X size={18}/></button>
 <input placeholder="Find a project or section" aria-label="Search commands" value={query} onChange={e=>{set(0);search(e.target.value)}}/>
 {matches.map(([s],i)=><button className="command" key={s} data-active={i===idx} onClick={()=>run(i)}>{s}</button>)}
 {!matches.length&&<p>No matching commands</p>}
 </dialog></>
}
