import { getDomainGroups, getDuplicateTabIds } from "./tab-organization.js";

// Firefox 使用 browser 命名空间，Chrome 使用 chrome；优先采用浏览器提供的 browser API。
const extensionApi = globalThis.browser ?? globalThis.chrome;

// 工具栏按钮被点击时整理该按钮所在窗口，不触碰其他窗口中的标签页。
extensionApi.action.onClicked.addListener(async (clickedTab) => {
  try {
    // 用被点击标签的 windowId 限定查询范围，后续去重、移动和分组都只处理此结果。
    const tabs = await extensionApi.tabs.query({ windowId: clickedTab.windowId });

    // 仅对未固定的 HTTP(S) 标签页按完整 URL 字符串去重；辅助函数保留列表中最先出现的标签。
    const duplicateTabIds = getDuplicateTabIds(tabs);
    if (duplicateTabIds.length > 0) {
      // tabs.remove 接受标签 ID 数组；没有重复项时跳过 API 调用。
      await extensionApi.tabs.remove(duplicateTabIds);
    }

    // query 返回的是删除前的快照，因此从快照中过滤已关闭标签，再计算后续分组。
    const remainingTabs = tabs.filter((tab) => !duplicateTabIds.includes(tab.id));
    const groups = getDomainGroups(remainingTabs);

    // groups 已按域名及 URL 排序；展平后得到浏览器 move API 所需的标签 ID 顺序。
    const sortedTabIds = groups.flatMap(({ tabs: groupTabs }) =>
      groupTabs.map((tab) => tab.id)
    );

    // 没有可整理的网页标签时保留其余窗口状态，并通过徽标和悬停标题说明结果。
    if (sortedTabIds.length === 0) {
      await extensionApi.action.setBadgeText({ text: "0" });
      await extensionApi.action.setTitle({ title: "No unpinned web tabs to organize" });
      return;
    }

    // 只解除符合整理条件且已经分组的标签；固定标签及其他不符合条件的标签不在列表内。
    const groupedTabIds = tabs
      .filter((tab) => sortedTabIds.includes(tab.id) && tab.groupId >= 0)
      .map((tab) => tab.id);
    // Firefox/Chrome 支持 tabs.ungroup；检测 API 是否存在以兼容未提供该方法的环境。
    if (groupedTabIds.length > 0 && extensionApi.tabs.ungroup) {
      await extensionApi.tabs.ungroup(groupedTabIds);
    }

    // index 为 -1 时将标签移到窗口末尾；传入有序 ID 数组以按分组顺序排列。
    await extensionApi.tabs.move(sortedTabIds, { index: -1 });

    // 每个 hostname 创建一个原生标签组，组内标签已经按完整 URL 升序排列。
    for (const { domain, tabs: groupTabs } of groups) {
      const groupId = await extensionApi.tabs.group({
        tabIds: groupTabs.map((tab) => tab.id)
      });

      // tabGroups.update 用域名设置组名；功能检测用于兼容没有该扩展 API 的浏览器。
      if (extensionApi.tabGroups?.update) {
        await extensionApi.tabGroups.update(groupId, { title: domain });
      }
    }

    // 徽标显示创建的分组数，悬停标题同时报告分组数和本次关闭的重复标签数。
    await extensionApi.action.setBadgeText({ text: String(groups.length) });
    await extensionApi.action.setTitle({
      title: `Organized tabs into ${groups.length} domain groups; removed ${duplicateTabIds.length} duplicate tabs`
    });
  } catch (error) {
    // 捕获浏览器 API 或分组操作失败，保留错误详情供开发者排查，并在工具栏显示失败标记。
    console.error("Could not organize tabs by domain:", error);
    await extensionApi.action.setBadgeText({ text: "!" });
    await extensionApi.action.setTitle({ title: "Could not organize tabs; see extension errors" });
  }
});
