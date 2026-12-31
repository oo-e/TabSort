# TabSort

[中文](README.zh-CN.md) | English

Cross-browser extension to group tabs by domain and sort by URL. It organizes
tabs in the current window when you click its toolbar button.

## Features

- Creates one native tab group per hostname (for example, `docs.example.com`).
- Sorts hostnames and sorts each group's tabs by their full URL in ascending
  lexicographic order.
- Leaves pinned tabs and non-HTTP(S) tabs untouched.
- Reorganizes eligible tabs that are already in tab groups.

## Load the extension

The project has no external dependencies. Build browser-specific extension
directories with:

```sh
npm run build
```

- **Chrome:** open `chrome://extensions`, enable Developer mode, select **Load
  unpacked**, and choose `dist/chrome`.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, select **Load
  Temporary Add-on**, and choose `dist/firefox/manifest.json`.

## Test

```sh
npm test
```
