import { build } from "esbuild";
import { cpSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
await build({
  entryPoints: ["client/app.ts"],
  outfile: "dist/app.js",
  bundle: true,
  format: "esm",
  minify: true,
  legalComments: "inline",
});
