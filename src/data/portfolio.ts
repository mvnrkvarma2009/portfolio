export const name = "Nagendra Varma Mudunuri";
export const navigation = [
  ["about", "About"],
  ["projects", "Projects"],
  ["lab", "AI Lab"],
  ["stack", "Stack"],
  ["journey", "Journey"],
  ["contact", "Contact"],
] as const;
export const contact = {
  github: "https://github.com/mvnrkvarma2009",
  linkedin: "https://www.linkedin.com/in/nagendra-varma-mudunuri-4366103a5/",
  x: "",
  email: "nagendravarma0307@gmail.com",
};
export const projects = [
  {
    title: "ShatterCraft Studio",
    label: "Flagship project",
    copy: "A running engine is hard to read at full speed. In my browser studio, you can slow a V8 down, cut through a turbofan or trace the linkages that make a walker move.",
    live: "https://shattercraft-studio-two.vercel.app",
    source: "https://github.com/mvnrkvarma2009/shattercraft-studio",
  },
  {
    title: "Sift",
    label: "AI discovery",
    copy: "I built Sift around a question I kept asking when trying new AI tools. Which one fits this task? Start with what you need, then explore the tools and models behind the results.",
    features: ["Tool directory", "Model discovery", "AI news"],
    live: "https://sift-ai-taupe.vercel.app/",
    source: "",
  },
  {
    title: "AI Memory",
    label: "Persistent context",
    copy: "I built AI Memory to carry a project between chats. It turns a conversation into a record of the goal, decisions, and next steps so another AI can pick up the work.",
    live: "https://ai-memory-jpea.vercel.app/",
    source: "",
  },
];

export const galleries = [
  [
    ["Turbofan", "./shattercraft/turbofan-model-cover.webp"],
    ["V8 engine", "./shattercraft/v8-model-cover.webp"],
    ["Walker", "./shattercraft/frame_19.webp"],
  ],
  [
    ["Overview", "./sift/home.webp"],
    ["News", "./sift/news.webp"],
    ["Tools", "./sift/tools.webp"],
    ["Discover", "./sift/discover.webp"],
    ["Light", "./sift/light.webp"],
  ],
] as const;

export const film = {
  poster: "./shattercraft/studio.webp",
  video: "./shattercraft/showcase.mp4",
  chapters: [
    ["Studio", 0],
    ["V8 engine", 5],
    ["Walker", 14],
    ["Turbofan", 20],
  ],
} as const;
export const machines = [
  {
    live: projects[0].live + "/turbofan-live.html",
    note: "Cut through the casing to trace the path of air from the fan to the exhaust.",
  },
  {
    live: projects[0].live + "/v8-live.html",
    note: "Slow the engine down and follow a piston through a full combustion cycle.",
  },
  {
    live: projects[0].live + "/strandbeest-live.html",
    note: "Watch the linkages turn a rotating crank into a walking motion.",
  },
];
