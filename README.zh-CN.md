# TabSort

中文 | [English](README.md)

一个跨浏览器扩展，可按域名对标签页进行分组，并按 URL 排序。点击工具栏按钮后，它会整理当前窗口中的标签页。

## 功能

- 为每个主机名创建一个原生标签页组（例如 `docs.example.com`）。
- 按主机名排序，并按完整 URL 的升序字典顺序排列每个标签页组中的标签页。
- 保持固定标签页和非 HTTP(S) 标签页不变。
- 可重新整理已经位于标签页组中的符合条件的标签页。
- 点击整理时会删除 URL 完全相同的非固定 HTTP(S) 重复标签页，并保留最先出现的标签页。

## 加载扩展

此项目没有外部依赖。运行以下命令构建浏览器专用的扩展目录：

```sh
npm run build
```

- **Chrome：** 打开 `chrome://extensions`，启用“开发者模式”，选择“加载已解压的扩展程序”，然后选择 `dist/chrome`。
- **Firefox：** 打开 `about:debugging#/runtime/this-firefox`，选择“此 Firefox”，再选择“临时载入附加组件”，并加载 `dist/firefox/manifest.json`。最低要求为 Firefox 140（Android 版 Firefox 142）。

## 发布到 Firefox Add-ons

1. 运行 `npm run build` 构建扩展。
2. 将 `dist/firefox` 目录中的内容打包成 ZIP，并确保压缩包根目录直接包含 `manifest.json`：

   ```powershell
   Compress-Archive -Path .\dist\firefox\* -DestinationPath .\tabsort-firefox-1.0.0.zip -Force
   ```

3. 登录 [Firefox 附加组件开发者中心](https://addons.mozilla.org/developers/)，选择 **Submit a New Add-on**。
4. 选择 **On this site** 公开上架，上传 ZIP，填写扩展介绍等信息并提交审核。Mozilla 会验证并签名提交的扩展。

发布更新时，先递增 `manifest.firefox.json` 中的版本号，再重新构建，并将新包上传到已有的扩展条目。请保持 Gecko 扩展 ID 不变。

## 测试

```sh
npm test
```
