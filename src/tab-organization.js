function isEligibleTab(tab) {
  if (tab.pinned || typeof tab.url !== "string" || tab.id === undefined) {
    return false;
  }

  let url;
  try {
    url = new URL(tab.url);
  } catch {
    return false;
  }

  return url.protocol === "http:" || url.protocol === "https:";
}

export function getDuplicateTabIds(tabs) {
  const seenUrls = new Set();
  const duplicateTabIds = [];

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
  const groups = new Map();

  for (const tab of tabs) {
    if (!isEligibleTab(tab)) {
      continue;
    }

    const domain = new URL(tab.url).hostname.toLowerCase();
    const group = groups.get(domain) ?? [];
    group.push(tab);
    groups.set(domain, group);
  }

  const compare = (valueA, valueB) => (valueA < valueB ? -1 : valueA > valueB ? 1 : 0);

  return [...groups.entries()]
    .sort(([domainA], [domainB]) => compare(domainA, domainB))
    .map(([domain, groupTabs]) => ({
      domain,
      tabs: groupTabs.sort((tabA, tabB) => compare(tabA.url, tabB.url))
    }));
}
