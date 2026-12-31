import test from "node:test";
import assert from "node:assert/strict";
import { getDomainGroups, getDuplicateTabIds } from "../src/tab-organization.js";

test("groups unpinned HTTP(S) tabs by hostname and sorts links ascending", () => {
  const groups = getDomainGroups([
    { id: 1, url: "https://example.com/z" },
    { id: 2, url: "https://docs.example.com/a" },
    { id: 3, url: "http://example.com/a" },
    { id: 4, url: "https://example.com/b" }
  ]);

  assert.deepEqual(
    groups.map(({ domain, tabs }) => [domain, tabs.map(({ id }) => id)]),
    [
      ["docs.example.com", [2]],
      ["example.com", [3, 4, 1]]
    ]
  );
});

test("skips pinned tabs, non-web URLs, and tabs without an ID", () => {
  const groups = getDomainGroups([
    { id: 1, url: "https://example.com/", pinned: true },
    { id: 2, url: "about:blank" },
    { url: "https://example.com/missing-id" },
    { id: 3, url: "https://example.com/" }
  ]);

  assert.deepEqual(groups.map(({ tabs }) => tabs.map(({ id }) => id)), [[3]]);
});

test("finds exact duplicate URLs among unpinned HTTP(S) tabs and keeps the first", () => {
  const duplicateTabIds = getDuplicateTabIds([
    { id: 1, url: "https://example.com/page?x=1" },
    { id: 2, url: "https://example.com/page?x=2" },
    { id: 3, url: "https://example.com/page?x=1" },
    { id: 4, url: "https://example.com/page?x=1", pinned: true },
    { id: 5, url: "about:blank" },
    { url: "https://example.com/page?x=1" }
  ]);

  assert.deepEqual(duplicateTabIds, [3]);
});
