export function getDomainGroups(tabs) {
  const groups = new Map();

  for (const tab of tabs) {
    if (tab.pinned || typeof tab.url !== "string" || tab.id === undefined) {
      continue;
    }

    let url;
    try {
      url = new URL(tab.url);
    } catch {
      continue;
    }

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      continue;
    }

    const domain = url.hostname.toLowerCase();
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
