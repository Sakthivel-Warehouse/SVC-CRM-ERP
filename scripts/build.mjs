import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "tailwindcss";
import { readFile, writeFile, cp } from "node:fs/promises";
await build({
  entryPoints: ["frontend/src/main.tsx"],
  bundle: true,
  minify: true,
  outdir: "dist",
  loader: { ".woff2": "file" },
  plugins: [
    {
      name: "tailwind",
      setup(b) {
        b.onLoad({ filter: /style\.css$/ }, async ({ path }) => ({
          contents: (
            await postcss([tailwind({ content: ["./frontend/src/**/*.tsx"] })]).process(
              await readFile(path, "utf8"),
              { from: path },
            )
          ).css,
          loader: "css",
        }));
      },
    },
  ],
});
await cp("public", "dist", { recursive: true });
await writeFile(
  "dist/index.html",
  (await readFile("frontend/index.html", "utf8"))
    .replace("/main.tsx", "/main.js")
    .replace("</head>", '<link href="/main.css" rel="stylesheet"></head>'),
);

