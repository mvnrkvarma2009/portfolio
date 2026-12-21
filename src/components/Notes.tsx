import { Study } from "./Study";
import { Diagram } from "./Diagram";
import { useState } from "react";
import { ChevronDown, ArrowUpRight } from "lucide-react";

const notes = [
  [
    "A machine can look convincing at full speed while hiding the motion that makes it work.",
    "I wanted to follow individual parts through a cycle, especially the moments when a piston changes direction.",
    "The simulations pair moving components with diagrams and controls for speed, camera angle, and cutaways.",
    "I kept the controls beside the model so someone can change a parameter and watch the mechanism respond.",
    "I’d add guided paths that follow a single part through a complete cycle.",
  ],
  [
    "A tool directory can leave you with more tabs open and no clear choice.",
    "I wanted to start with a task and see why a tool suited it.",
    "Sift extracts requirements, checks them against tool information, and shows the checks behind a recommendation.",
    "I wanted readers to see which requirements a tool meets and which details still need checking.",
    "I’d let people compare the tradeoffs between two shortlisted tools side by side.",
  ],
  [
    "Switching AI chats often means explaining a project all over again.",
    "I wanted a way to keep important decisions when a conversation ends.",
    "The user supplies a conversation. AI Memory organizes the project goal, current state, decisions, and remaining work into a reusable handoff.",
    "A portable text package lets people take context into another assistant without connecting accounts.",
    "I’d add a review that highlights conflicting decisions before a handoff.",
  ],
];
const questions = [
  "The problem",
  "Why I built it",
  "How it works",
  "Design decision",
  "What I’d try next",
];
export function Notes({ index,expanded }: { index: number; expanded:boolean }) {
  return (
    <details className="notes" open={expanded}>
      <summary>
        Behind the project <ChevronDown />
      </summary>
      <Study index={index} />
      <dl>
        {notes[index].map((answer, i) => (
          <div key={i}>
            <dt>{questions[i]}</dt>
            <dd>{answer}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
const experiments = [
  [
    "Local LLMs",
    "How much can run on my own machine?",
    "Compare the same prompt across local models and check where the answers lose detail.",
    ["Prompt", "Ollama", "Response"],
  ],
  [
    "AI agents",
    "When should an agent ask for help?",
    "Break a task into steps and find the point where a human decision matters.",
    ["Goal", "Plan", "Review"],
  ],
  [
    "AI applications",
    "What changes when context changes?",
    "Try a question with and without the decisions from an earlier chat.",
    ["Context", "Model", "Answer"],
  ],
  [
    "Frontier models",
    "What can a new model do better?",
    "Run a familiar task through a new model and look for the errors it still makes.",
    ["Task", "Models", "Compare"],
  ],
  [
    "Hands-on experiments",
    "What makes movement readable?",
    "Follow one moving part at different speeds and compare it with a synchronized diagram.",
    ["Input", "Motion", "Trace"],
  ],
  [
    "Developer tools",
    "Which tools shorten the feedback loop?",
    "Compare the steps between changing a component and seeing it in a working interface.",
    ["Edit", "Build", "Preview"],
  ],
];
export function Lab() {
  const [active, set] = useState(0);
  const [area, question, description, chain] = experiments[active];
  return (
    <div className="labGrid">
      <div>
        {experiments.map(([title], i) => (
          <button
            aria-pressed={i === active}
            key={String(title)}
            onClick={() => set(i)}
          >
            {title}
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <div className="labPanel" key={active} aria-live="polite">
        <Diagram index={active} />
        <div className="flow">
          {(chain as string[]).map((part) => (
            <span key={part}>{part}</span>
          ))}
        </div>
        <div className="label">{area}</div>
        <h3>{question}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
}
const tools = [
  ["Foundation", "Python", "TypeScript"],
  ["Intelligence", "Ollama", "Local LLMs", "AI Agents"],
  ["Interface", "React", "Tailwind CSS"],
  ["Graphics", "Three.js", "GLSL"],
  ["Development", "Vite", "Git", "GitHub"],
];
const related = [
  [1, 2, 3, 4],
  [0, 2],
  [0, 1, 3, 4],
  [0, 2],
  [0, 2],
];
export function Stack() {
  const [active, set] = useState(2);
  return (
    <div className="architecture">
      <div className="layers">
        {tools.map(([title, ...items], i) => (
          <button
            key={title}
            aria-pressed={active === i}
            className={related[active].includes(i) ? "related" : ""}
            onClick={() => set(i)}
          >
            <span>{title}</span>
            <small>{items.join("  /  ")}</small>
          </button>
        ))}
      </div>
      <div className="stackView" aria-live="polite">
        <svg className="stackDiagram" viewBox="0 0 320 146" aria-hidden="true">
          {tools.map(([item], i) => (
            <path
              key={item}
              transform={"translate(0 " + (72 - i * 17) + ")"}
              d="M160 4 L265 38 L160 72 L55 38 Z"
              fill={i === active ? "#e7281b" : "#130e0e"}
              stroke={related[active].includes(i) ? "#ff6b59" : "#866460"}
              style={{ translate: i === active ? "23px 0" : "0 0" }}
            />
          ))}
        </svg>
        <div className="label">How they connect</div>
        <h3>{tools[active][0]}</h3>
        <p>
          {
            [
              "Python lets me experiment with models and data. TypeScript keeps the shape of the data explicit as it moves into a web interface.",
              "Ollama runs a model locally. An agent can use its output to choose the next step in a workflow.",
              "React connects the controls on screen to the application state. Tailwind CSS handles layout across screen sizes.",
              "Three.js describes the scene. GLSL shapes the iris blades and changes their reflections as the assembly tilts.",
              "Vite runs the local preview and builds the site. Git records changes, and GitHub makes the source easy to share.",
            ][active]
          }
        </p>
        <div className="label">Connected layers</div>
        <p>{related[active].map((i) => tools[i][0]).join(" / ")}</p>
      </div>
    </div>
  );
}
