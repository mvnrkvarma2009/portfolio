import { build } from "vite";
import { readFileSync, writeFileSync } from "node:fs";

// The offline edition embeds local assets so file:// needs no module fetches.
const result = await build({
  logLevel: "error",
  build: {
    write: false,
    assetsInlineLimit: 100000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const files = result.output;
const js = files.find((f) => f.type === "chunk").code;
const css = files.find((f) => f.fileName.endsWith(".css")).source;
const html = readFileSync("index.html", "utf8")
  .replace(/<link rel="manifest".*?>/,"")
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () =>
      '<script type="module">' +
      js.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  )
  .replace(
    /\.\/(?:shattercraft\/|sift\/)?[\w-]+\.(png|webp|svg|mp4|pdf)/g,
    (path, ext) => {
      const mime =
        ext === "webp" ? "image/webp" : ext === "pdf" ? "application/pdf" : ext === "mp4"
          ? "video/mp4"
          : ext === "png"
            ? "image/png"
            : "image/svg+xml";
      return (
        "data:" +
        mime +
        ";base64," +
        readFileSync(
          ext === "mp4" && process.argv[2] ? process.argv[2] : "public/" + path,
        ).toString("base64")
      );
    },
  );
writeFileSync("Nagendra-Aperture-Satin.html", html);
