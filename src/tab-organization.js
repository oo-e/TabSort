// 判断标签是否可由扩展操作：跳过固定标签、缺少 URL/ID 的条目和非 HTTP(S) 页面。
function isEligibleTab(tab) {
  if (tab.pinned || typeof tab.url !== "string" || tab.id === undefined) {
    return false;
  }

  let url;
  try {
    // URL 构造器同时验证 URL 格式；例如 about:blank 会在协议检查时被排除。
    url = new URL(tab.url);
  } catch {
    return false;
  }

  return url.protocol === "http:" || url.protocol === "https:";
}

export function getDuplicateTabIds(tabs) {
  // Set 用于 O(1) 平均时间检查 URL 是否出现过；比较的是完整原始 URL 字符串。
  const seenUrls = new Set();
  const duplicateTabIds = [];

  // 按浏览器查询返回的顺序扫描：首次出现的 URL 留下，之后同 URL 的标签 ID 标记为重复。
  for (const tab of tabs) {
    if (!isEligibleTab(tab)) {
      continue;
    }

    if (seenUrls.has(tab.url)) {
      duplicateTabIds.push(tab.id);
    } else {
      seenUrls.add(tab.url);
    }
  }

  return duplicateTabIds;
}

export function getDomainGroups(tabs) {
  // Map 的键为小写 hostname，值为属于该 hostname 的标签对象数组。
  const groups = new Map();

  // 先筛选可整理标签；URL.hostname 不包含端口，转小写以统一主机名大小写。
  for (const tab of tabs) {
    if (!isEligibleTab(tab)) {
      continue;
    }

    const domain = new URL(tab.url).hostname.toLowerCase();
    const group = groups.get(domain) ?? [];
    group.push(tab);
    groups.set(domain, group);
  }

  // 使用明确的三态比较器，避免依赖区域设置相关的排序规则。
  const compare = (valueA, valueB) => (valueA < valueB ? -1 : valueA > valueB ? 1 : 0);

  // 先按 hostname 排列分组，再按每个标签的完整 URL 排列组内标签，返回 { domain, tabs } 结构。
  return [...groups.entries()]
    .sort(([domainA], [domainB]) => compare(domainA, domainB))
    .map(([domain, groupTabs]) => ({
      domain,
      tabs: groupTabs.sort((tabA, tabB) => compare(tabA.url, tabB.url))
    }));
}
