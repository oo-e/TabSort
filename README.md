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
- Removes duplicate unpinned HTTP(S) tabs with the exact same URL when you
  organize tabs, keeping the first tab.

## Load the extension

The project has no external dependencies. Build browser-specific extension
directories with:

```sh
npm run build
```

- **Chrome:** open `chrome://extensions`, enable Developer mode, select **Load
  unpacked**, and choose `dist/chrome`.
- **Firefox:** open `about:debugging#/runtime/this-firefox`, select **Load
  Temporary Add-on**, and choose `dist/firefox/manifest.json`. Requires Firefox
  140 or later (Firefox for Android 142 or later).

## Publish on Firefox Add-ons

1. Build the extension with `npm run build`.
2. Package the contents of `dist/firefox` into a ZIP file, keeping
   `manifest.json` at the archive root:

   ```powershell
   Compress-Archive -Path .\dist\firefox\* -DestinationPath .\tabsort-firefox-1.0.0.zip -Force
   ```

3. Sign in to the [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/)
   and select **Submit a New Add-on**.
4. Choose **On this site** to list the extension publicly, upload the ZIP,
   complete the listing details, and submit it for review. Mozilla validates
   and signs submitted extensions.

For updates, increment the version in `manifest.firefox.json`, rebuild, and
upload the new package to the existing add-on listing. Keep the Gecko add-on ID
unchanged.

## Test

```sh
npm test
```
