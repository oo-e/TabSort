# TabSort

中文 | [English](README.md)

一个跨浏览器扩展，可按域名对标签页进行分组，并按 URL 排序。点击工具栏按钮后，它会整理当前窗口中的标签页。

## 功能

- 为每个主机名创建一个原生标签页组（例如 `docs.example.com`）。
- 按主机名排序，并按完整 URL 的升序字典顺序排列每个标签页组中的标签页。
- 保持固定标签页和非 HTTP(S) 标签页不变。
- 可重新整理已经位于标签页组中的符合条件的标签页。

## 加载扩展

此项目没有外部依赖。运行以下命令构建浏览器专用的扩展目录：

```sh
npm run build
```

- **Chrome：** 打开 `chrome://extensions`，启用“开发者模式”，选择“加载已解压的扩展程序”，然后选择 `dist/chrome`。
- **Firefox：** 打开 `about:debugging#/runtime/this-firefox`，选择“此 Firefox”，再选择“临时载入附加组件”，并加载 `dist/firefox/manifest.json`。

## 测试

```sh
npm test
```
