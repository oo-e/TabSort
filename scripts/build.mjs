import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// 基于脚本自身位置计算项目根目录，避免构建时受当前工作目录影响。
const root = resolve(import.meta.dirname, "..");
const outputDirectory = resolve(root, "dist");

// 创建构建输出根目录；recursive 允许首次构建时目录尚不存在。
await mkdir(outputDirectory, { recursive: true });

// 每个浏览器使用自己的源清单，生成各自可直接加载的扩展目录。
for (const [browser, manifestFile] of [
  ["chrome", "manifest.json"],
  ["firefox", "manifest.firefox.json"]
]) {
  const browserDirectory = resolve(outputDirectory, browser);
  await mkdir(browserDirectory, { recursive: true });

  // 浏览器要求入口清单名为 manifest.json，因此将各自的源清单复制并命名为该文件。
  const manifest = await readFile(resolve(root, manifestFile), "utf8");
  await writeFile(resolve(browserDirectory, "manifest.json"), manifest);

  // 后台模块和其依赖需要保留 src 目录结构，图标则按清单引用复制到 icons 目录。
  // recursive 复制子目录，force 覆盖之前构建遗留的同名文件。
  await cp(resolve(root, "src"), resolve(browserDirectory, "src"), {
    recursive: true,
    force: true
  });
  await cp(resolve(root, "assets"), resolve(browserDirectory, "icons"), {
    recursive: true,
    force: true
  });
}
