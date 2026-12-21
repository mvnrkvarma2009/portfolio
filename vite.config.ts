import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwind()],
  base: "./",
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "renderer", test: /three\.module\.js/, priority: 40 },
            { name: "timeline", test: /node_modules[\\/]gsap/ },
            { name: "geometry", priority: 50, test: /three\.core\.js/ },
          ],
        },
      },
    },
  },
});
