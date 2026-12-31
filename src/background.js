import { getDomainGroups, getDuplicateTabIds } from "./tab-organization.js";

const extensionApi = globalThis.browser ?? globalThis.chrome;

extensionApi.action.onClicked.addListener(async (clickedTab) => {
  try {
    const tabs = await extensionApi.tabs.query({ windowId: clickedTab.windowId });
    const duplicateTabIds = getDuplicateTabIds(tabs);
    if (duplicateTabIds.length > 0) {
      await extensionApi.tabs.remove(duplicateTabIds);
    }

    const remainingTabs = tabs.filter((tab) => !duplicateTabIds.includes(tab.id));
    const groups = getDomainGroups(remainingTabs);
    const sortedTabIds = groups.flatMap(({ tabs: groupTabs }) =>
      groupTabs.map((tab) => tab.id)
    );

    if (sortedTabIds.length === 0) {
      await extensionApi.action.setBadgeText({ text: "0" });
      await extensionApi.action.setTitle({ title: "No unpinned web tabs to organize" });
      return;
    }

    const groupedTabIds = tabs
      .filter((tab) => sortedTabIds.includes(tab.id) && tab.groupId >= 0)
      .map((tab) => tab.id);
    if (groupedTabIds.length > 0 && extensionApi.tabs.ungroup) {
      await extensionApi.tabs.ungroup(groupedTabIds);
    }

    await extensionApi.tabs.move(sortedTabIds, { index: -1 });

    for (const { domain, tabs: groupTabs } of groups) {
      const groupId = await extensionApi.tabs.group({
        tabIds: groupTabs.map((tab) => tab.id)
      });

      if (extensionApi.tabGroups?.update) {
        await extensionApi.tabGroups.update(groupId, { title: domain });
      }
    }

    await extensionApi.action.setBadgeText({ text: String(groups.length) });
    await extensionApi.action.setTitle({
      title: `Organized tabs into ${groups.length} domain groups; removed ${duplicateTabIds.length} duplicate tabs`
    });
  } catch (error) {
    console.error("Could not organize tabs by domain:", error);
    await extensionApi.action.setBadgeText({ text: "!" });
    await extensionApi.action.setTitle({ title: "Could not organize tabs; see extension errors" });
  }
});
