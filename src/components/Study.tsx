import {useState} from "react";

const phases = ["Intake","Compression","Power","Exhaust"]
const events = [
  "The piston descends and draws in a fresh charge.",
  "Both valves close as the piston rises and compresses the charge.",
  "Expanding gases push the piston down and turn the crank.",
  "The piston rises again, pushing spent gases through the exhaust valve."
]
function position(deg:number) {
  const a = deg*Math.PI/180, x = 40*Math.sin(a), y = 198-40*Math.cos(a)
  return {x:80+x,y,pin:y-Math.sqrt(120**2-x*x)}
}
const trace = Array.from({length:181},(_,i)=>[176+i*1.6,position(i*4).pin*1.6-4].join(",")).join(" ")
function Cycle(){
 const [angle,set] = useState(90)
 const {x,y,pin}=position(angle)
 const phase = Math.min(3,Math.floor(angle/180))
 return <div className="cycle">
   <svg viewBox="0 0 480 255" role="img" aria-label="Piston and crank linked to a plot of travel over two revolutions">
    <path stroke="#777" fill="none" strokeWidth="4" d="M46 139V18H114V139"/>
    <rect x="49" y="20" width="62" height={pin-33} fill={phase===2?"#cf3020":"#68322c"}/>
    <circle cx="80" cy="198" r="40" fill="none" stroke="#807575" strokeDasharray="4 4"/>
    <path d={'M80 198L'+x+' '+y} stroke="#fb4733" strokeWidth="17" strokeLinecap="round"/>
    <line x1="80" y1={pin} x2={x} y2={y} stroke="#bbb" strokeWidth="9"/>
    <rect x="49" y={pin-13} width="62" height="26" rx="3" fill="#eee"/>
    <circle cx={x} cy={y} r="5" fill="#242222"/>
    <circle cx="80" cy={pin} r="5" fill="#333"/>
    <rect x={176+phase*72} y="42" width="72" height="158" fill="#ff49351c"/>
    {[0,1,2,3,4].map(i=><g key={i}><path d={'M'+(176+i*72)+' 42v158'} stroke="#544744"/><text x={176+i*72} y="224" fill="#ccc" fontSize="12" textAnchor="middle">{i*180}°</text></g>)}
    <polyline points={trace} stroke="#ff5842" strokeWidth="3" fill="none"/>
    <path d={'M'+(176+angle*.4)+' 42v158'} stroke="white"/>
    <circle cx={176+angle*.4} cy={pin*1.6-4} r="6" fill="white"/>
   </svg>
   <div><div className="label">Single cylinder · idealized</div>
   <h4>{phases[phase]} / {angle}°</h4>
   <p>{events[phase]}</p>
   <input type="range" aria-label="Crank angle in degrees" min="0" max="720" value={angle} onChange={e=>set(e.target.valueAsNumber)}/>
   <div className="choices">{phases.map((s,i)=><button key={s} aria-pressed={i===phase} onClick={()=>set(i*180+90)}>{s}</button>)}</div>
   <p>Travel from the top is {((pin-38)*1.25).toFixed(1)}% of the stroke. The connecting rod tilts, so a quarter turn takes the piston past halfway.</p></div>
 </div>
}
const scenarios = [
 [["Task","Find a transcription tool for a recorded lecture. The input is an audio file, so live captions alone won’t do."],["Constraint","Add a free plan to the requirements. A trial and a lasting free tier are different offers."],["Verification","Check the plan’s upload limit against the lecture length. Leave the result undecided if the limit is missing."]],
 [["Goal","Continue a dashboard redesign in a fresh chat. Keep the goal separate from individual design choices."],["Decision","Use a compact table on desktop and stacked rows on mobile. Mark the earlier idea of shrinking the entire table as superseded."],["Handoff","Test the stacked rows at 360 px. The next assistant gets a specific check to run and knows which design to preserve."]]
]
export function Study({index}:{index:number}){
 const [step,set]=useState(0)
 if(index===0)return <Cycle/>
 const items=scenarios[index-1]
 return <div className="scenario"><div className="label">Worked example</div>
 <h4>{index===1?"Would this tool work for a lecture?":"Which decisions should survive a new chat?"}</h4>
 <div className="choices">{items.map(([title],i)=><button key={title} aria-pressed={i===step} onClick={()=>set(i)}>0{i+1} {title}</button>)}</div>
 <p aria-live="polite">{items[step][1]}</p></div>
}
