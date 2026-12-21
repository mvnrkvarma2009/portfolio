import {useMemo,useState} from "react"
import {Download, ArrowRight, RefreshCw} from "lucide-react"

const labels=["Goal","Decision","Next step","Review"]
const training=[
 ["Our goal is to build","I want to make","we need a way to","our objective is","the aim is to","we are building","the project should help","my goal is","we plan to create","the purpose is to"],
 ["we decided to use","we chose","we selected","we agreed to","we settled on","the decision was","we picked","we switched to","let's use","we will keep","we approved","we rejected"],
 ["next step is to","still need to","todo","next we should","follow up","tomorrow","remaining task","we need to test","check whether","please verify","next test","we must fix","to do"]
]
const tokens=(s:string)=>{
 const words=s.toLowerCase().replace(/[’']/g,"").match(/[a-z0-9]+/g)??[]
 return new Set([...words.filter(w=>w.length>2&&!["the","our","are","was","and","with","for","this","that"].includes(w)),...words.slice(1).map((w,i)=>words[i]+" "+w)])
}
const corpus=training.flatMap((list,group)=>list.map(text=>({group,words:tokens(text)})))
const weights=new Map<string,number>()
for(const {words} of corpus)for(const w of words)weights.set(w,1+(weights.get(w)??0))
for(const [w,n] of weights)weights.set(w,Math.log((corpus.length+1)/(n+1))+1)
function length(words:Set<string>){
 let sum=0
 for(const w of words)sum+=(weights.get(w)??0)**2
 return Math.sqrt(sum)
}
function predict(text:string){
 const input=tokens(text)
 const scores=[0,0,0]
 for(const {group,words} of corpus){
  let dot=0
  for(const w of words)if(input.has(w))dot+=weights.get(w)!**2
  const cosine=dot/Math.max(1,length(input)*length(words))
  scores[group]=Math.max(scores[group],cosine)
 }
 const best=Math.max(...scores)
 const second=[...scores].sort((a,b)=>b-a)[1]
 return best<.4||best-second<.055?3:scores.indexOf(best)
}
const demo="Our goal is to show how a V8 engine works. We chose a cutaway view so the piston stays visible. Next step is to check the controls on a phone."
const parse=(value:string)=>value.split(/\n+|(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean).map(text=>({text,group:predict(text)}))
export function Handoff(){
 const [draft,write]=useState(demo)
 const [rows,set]=useState(()=>parse(demo))
 const [done,mark]=useState(false)
 const result=useMemo(()=>labels.map((label,i)=>{
   const lines=rows.filter(r=>r.group===i)
   return lines.length?label+"\n"+lines.map(r=>"- "+r.text).join("\n"):""
 }).filter(Boolean).join("\n\n"),[rows])
 function download(){
  const url=URL.createObjectURL(new Blob([result+"\n"],{type:"text/plain;charset=utf-8"}))
  const a=document.createElement("a");a.href=url;a.download="Project-handoff.txt";a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section className="handoff" id="handoff">
  <div className="label">AI Memory · Local experiment</div>
  <h4>What should the next chat remember?</h4>
  <div className="testGrid">
   <div>
    <label htmlFor="rawNotes">Paste your project notes</label>
    <textarea id="rawNotes" value={draft} maxLength={4000} placeholder="One sentence or note per line" onChange={e=>{write(e.target.value);set([]);mark(false)}}/>
    <div className="testButtons">
     <button disabled={!draft.trim()} onClick={()=>{set(parse(draft));mark(true)}}>Sort notes <ArrowRight size={15}/></button>
     <button onClick={()=>{write(demo);set(parse(demo));mark(false)}}><RefreshCw size={14}/>Example</button>
     <button onClick={()=>{write("");set([]);mark(false)}}>Clear</button>
    </div>
    <small>Runs in this tab. Your notes stay on this device.</small>
   </div>
   <div>
    <div className="reviewTitle" aria-live="polite">{rows.length?(done?rows.length+" notes to check":"Example handoff"):"Handoff preview"}</div>
    <div className="reviewRows">
     {rows.length?rows.map(({text,group},i)=><div className="reviewRow" key={i}>
      <select aria-label={"Label for note "+(i+1)} value={group} onChange={e=>{const next=Number(e.target.value);set(rows.map((r,j)=>i===j?{...r,group:next}:r))}}>{labels.map((s,k)=><option key={s} value={k}>{s}</option>)}</select>
      <span>{text}</span>
     </div>):<small>Choose Sort notes to create a handoff. You can change each label before downloading.</small>}
    </div>
    {rows.length>0&&<button className="exportNotes" onClick={download}><Download size={15}/>Download handoff</button>}
   </div>
  </div>
  <details><summary>How are labels selected?</summary>
   <p>This small English text classifier compares words and word pairs against {corpus.length} labeled examples using TF-IDF and cosine similarity. Weak or ambiguous matches go to Review. It preserves your wording and can miss negation or a change of plan. Check the labels before sharing.</p>
  </details>
 </section>
}
