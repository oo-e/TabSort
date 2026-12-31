import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const outputDirectory = resolve(root, "dist");

await mkdir(outputDirectory, { recursive: true });

for (const [browser, manifestFile] of [
  ["chrome", "manifest.json"],
  ["firefox", "manifest.firefox.json"]
]) {
  const browserDirectory = resolve(outputDirectory, browser);
  await mkdir(browserDirectory, { recursive: true });
  const manifest = await readFile(resolve(root, manifestFile), "utf8");
  await writeFile(resolve(browserDirectory, "manifest.json"), manifest);
  await cp(resolve(root, "src"), resolve(browserDirectory, "src"), {
    recursive: true,
    force: true
  });
  await cp(resolve(root, "assets"), resolve(browserDirectory, "icons"), {
    recursive: true,
    force: true
  });
}
