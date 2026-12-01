window.__ModuleLoader__.load({
  id: 'dsh-connect-hub',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const NS = 'dsh-connect-hub';
    const PANEL_ID = 'connect-hub';
    const STORAGE_KEY = 'dsh-connect-hub:v1';
    const AUTO_KEY = 'dsh-connect-hub:auto';
    /* The panel used to be called dsh-credit-radar. Its stored records and
       auto-refresh settings are the user's data, not the package's, so they are
       carried across once instead of being orphaned by the rename. */
    const LEGACY_STORAGE_KEY = 'dsh-credit-radar:v1';
    const LEGACY_AUTO_KEY = 'dsh-credit-radar:auto';
    /* A focus-driven stale check waits at most this long, so switching windows
       does not fire a sync on every visit; with a 5-second interval the timer
       itself is a shorter wait anyway, so this bound rarely applies. */
    const AUTO_STALE_MS = 60 * 1000;
    const AUTO_DEFAULT_MS = 30 * 1000;
    /* Seven choices, same count as before: the menu sizes itself from the
       popup's remaining height, so adding options must not lengthen the list. */
    const AUTO_OPTIONS = [
      5 * 1000,
      10 * 1000,
      30 * 1000,
      60 * 1000,
      2 * 60 * 1000,
      3 * 60 * 1000,
      5 * 60 * 1000
    ];

    const ZH = {
      panelLabel: '连接中心',
      title: '连接中心',
      eyebrow: '连接器与额度',
      subtitle: '集中查看和管理已接入的平台：安装、启用、看额度与到期日，都在这一个页面。',
      sync: '同步连接器',
      syncing: '同步中…',
      back: '返回会话',
      lastSynced: '上次同步 {time}',
      neverSynced: '尚未同步',
      autoOn: '自动刷新',
      autoOff: '自动刷新已关',
      autoTitle: '自动刷新设置',
      autoInterval: '刷新间隔',
      autoSeconds: '{n} 秒',
      autoMinutes: '{n} 分钟',
      autoEvery: '每 {n} 自动读取一次',
      autoClose: '关闭自动刷新',
      syncDoneDetail: '已同步 {n} 个账号（新增 {added}，更新 {updated}）。',
      syncSomeFailed: '{sources} 未响应，可手动补充。',
      syncNone: '没有检测到 Loomy / Trae / WorkBuddy / Meoo 秒悟 / 码道 / Qoder 连接器；先手动添加订阅吧。',
      syncNoAccounts: '连接器已响应，但没有读取到可用的积分数据（可能尚未登录）。',
      syncSourceIdle: '{sources} 已响应但没有账号（可能未登录）。',
      syncAllOff: '以下连接器已关闭或未安装，本次没有读取：{sources}。',
      syncFailed: '同步失败，请稍后再试。',
      listSep: '、',
      sourceLoomy: 'Loomy',
      loomySessionNote: '登录态 {n} 天后失效，需在 Loomy 客户端重新登录',
      loomySessionNoteExpired: '登录态已过期，需在 Loomy 客户端重新登录',
      sourceTrae: 'Trae',
      sourceWorkBuddy: 'WorkBuddy',
      sourceMeoo: 'Meoo 秒悟',
      sourceMadao: '华为云码道',
      sourceQoder: 'Qoder',
      heroUseFirst: '建议优先使用',
      heroActiveDesc: '剩余 {credits} 积分，{date} 到期。先把它花掉。',
      heroActiveDescLot: '其中 {credits} 积分 {date} 到期，先把它花掉。',
      heroDraftTitle: '有一条还缺数据',
      heroDraftDesc: '「{name}」的连接器没有给出积分或到期日，所以它暂时排不进优先队列。重新同步或检查该连接器登录状态。',
      heroExpiredTitle: '额度已过期',
      heroExpiredDesc: '「{name}」的到期日已经过去。续期后更新日期，它会重新参与排序。',
      heroEmptyCreditTitle: '额度已用完',
      heroEmptyCreditDesc: '「{name}」当前没有剩余积分，记得续期或补充额度。',
      nextStep: '下一步',
      statCredits: '可用积分',
      statCreditsNote: '来自 {n} 个订阅',
      statSoon: '7 天内到期',
      statSoonNote: '{credits} 积分即将过期',
      statSoonEmpty: '暂无临近到期',
      statExpired: '已过期',
      statExpiredNote: '记得续期或清理',
      statExpiredEmpty: '没有过期记录',
      statSubs: '订阅 / 账号',
      statSubsNote: '全部记录',
      statDrafts: '{n} 条待补充',
      filterAll: '全部',
      filterSoon: '7 天内',
      filterMonth: '30 天内',
      filterExpired: '已过期',
      filterDraft: '待补充',
      search: '搜索服务或账号',
      emptyTitle: '还没有订阅记录',
      emptyDesc: '点「同步连接器」读取 Loomy、Trae、WorkBuddy、Meoo 秒悟、华为云码道、Qoder 的积分与到期日。数据只来自连接器，这里不提供手工录入。',
      emptyFiltered: '没有符合条件的订阅',
      emptyFilteredDesc: '换个筛选条件或搜索词试试。',
      clearFilters: '清除筛选',
      popPill: '连接中心',
      popPillTitle: '查看连接中心',
      popPillTitleSoon: '{n} 个订阅快到期，查看连接中心',
      popEmpty: '还没有订阅，先在连接中心里同步连接器。',
      popRefresh: '刷新额度',
      popOpen: '打开面板',
      noAccount: '未填写账号',
      noExpiry: '未设置到期日',
      creditsUnit: '积分',
      badgeDraft: '待补充',
      badgeNoDate: '未提供到期日',
      badgeEmpty: '已用完',
      badgeExpired: '已过期',
      badgeToday: '今天到期',
      badgeTomorrow: '明天到期',
      badgeDays: '{n} 天后到期',
      badgePartial: '部分 {n} 天后到期',
      today: '今天到期',
      tomorrow: '明天到期',
      inDays: '还有 {n} 天',
      shortToday: '今天',
      shortTomorrow: '明天',
      shortDays: '{n} 天后',
      lotNote: '其中 {credits} 积分 {when}到期',
      overdueDays: '已过期 {n} 天',
      daysUnit: '天',
      untilExpiry: '距离到期',
      legacyManual: '旧手动记录（只读）',
      synced: '连接器同步',
      sourceReady: '已接入',
      sourceOff: '已关闭',
      sourceFailed: '启动失败',
      sourceAbsent: '未安装',
      sourceRetryStart: '重试启动',
      sourceEnabling: '开启中…',
      sourceEnable: '启用',
      sourceDisable: '禁用',
      sourceDisableHint: '关闭 {service}，已同步的记录会保留',
      sourceDisabled: '{package} 已关闭，记录会保留。',
      update: '更新',
      updateHint: '更新到 {version}，期间连接器会短暂停止',
      updateTitle: '更新 {name}',
      updateStepChecking: '检查 {version}',
      updateStepRemoving: '停止并移除 {version}',
      updateStepInstalling: '从 {source} 安装 {version}',
      updateStepRestoring: '重新安装 {version}',
      updateRunning: '正在更新',
      updateDone: '已更新到 {version}',
      updateDoneDetail: '新版本已经开始运行。',
      updateRestart: '已安装 {version}，重启后生效',
      updateRestartDetail: '关闭并重新打开 DeepSeek Harness 后生效。',
      updateFailed: '更新失败：{code}',
      updateIncompatible: '{version} 与当前 DeepSeek Harness 不兼容，未更新。',
      updateNetwork: '检查或下载失败，请稍后重试。',
      updateUpToDate: '已经是最新版本。',
      updateRestored: '更新失败，已恢复到 {version}',
      updateLost: '与 DSH 的连接中断，无法确认更新结果；刷新页面查看当前版本。',
      updateSourceDefault: '默认安装源',
      updateClose: '关闭',
      updateFinish: '完成',
      updateRetry: '重试',
      connInstalledHint: '已安装但当前是关闭状态，点「启用」即可接入额度。',
      connAbsentHint: '还没有安装，点「安装」由插件管理器装好后自动同步。',
      connFailedHint: '已安装且已开启，但这次没起来。先「重试启动」，仍不行就去插件页看报错。',
      connInstalledOrigin: '已安装',
      connAbsentOrigin: '未安装',
      connIdleHint: '连接器已就绪，但这次同步没有读到账号（可能还没登录）。',
      connIdleOrigin: '已接入',
      sourceInstall: '安装',
      sourceInstalling: '安装中…',
      sourceInstalled: '已安装 {package}，积分会随下次同步出现。',
      sourceEnabled: '{package} 已开启，积分会随下次同步出现。',
      sourceAlreadyOn: '{package} 已经是开启状态，无需重复操作。',
      sourceRestart: '已安装 {package}，但需要重启 DeepSeek Harness 才会生效。',
      sourceNoManager: '当前环境不允许安装插件（没有插件管理服务），请在「插件」页手动安装。',
      sourceUnknown: '这个连接器不在支持列表里。',
      sourceIncompatible: '{package} 与当前版本的 DeepSeek Harness 不兼容，未安装。',
      sourceNetwork: '安装未完成：网络或超时问题，请稍后重试。',
      sourceInstallFailed: '安装失败：{code}',
      exportSettings: '导出',
      importSettings: '导入',
      exportTitle: '把订阅记录和自动刷新设置存成一个 JSON 文件',
      importTitle: '从 JSON 文件读取订阅记录和自动刷新设置',
      exportDone: '已导出 {n} 条记录。',
      exportEmpty: '还没有记录可导出，文件里只会带上自动刷新设置。',
      importDone: '已导入 {n} 条（新增 {added}，更新 {updated}）。',
      importDoneAuto: '已导入 {n} 条（新增 {added}，更新 {updated}），自动刷新设置也已一并应用。',
      importSkipped: '另有 {n} 条格式不完整，已跳过。',
      importInvalid: '这个文件不是有效的 JSON。',
      importWrongKind: '这个文件不是连接中心的设置备份。',
      importTooNew: '这个文件来自更新版本的插件（v{version}），当前版本读不了。',
      importEmpty: '文件里没有记录。',
      importNoValid: '文件里的记录都缺字段，没有一条能导入。',
      importReadFailed: '读取文件失败，请重试。',
    };

    const EN = {
      panelLabel: 'Connections',
      title: 'Connections',
      eyebrow: 'Subscriptions & credits',
      subtitle: 'Every connected platform in one place: install, switch on, and read each balance and expiry date.',
      sync: 'Sync connectors',
      syncing: 'Syncing…',
      back: 'Back to chat',
      lastSynced: 'Last sync {time}',
      neverSynced: 'Not synced yet',
      autoOn: 'Auto refresh',
      autoOff: 'Auto refresh off',
      autoTitle: 'Auto refresh settings',
      autoInterval: 'Refresh interval',
      autoSeconds: '{n} s',
      autoMinutes: '{n} min',
      autoEvery: 'Reads connectors every {n}',
      autoClose: 'Turn auto refresh off',
      syncDoneDetail: 'Synced {n} accounts ({added} added, {updated} updated).',
      syncSomeFailed: '{sources} did not respond; add them manually.',
      syncNone: 'No Loomy, Trae, WorkBuddy, Meoo, CodeArts or Qoder connector was detected. Add a subscription manually.',
      syncNoAccounts: 'The connectors responded, but no usable credit data was available. They may be signed out.',
      syncSourceIdle: '{sources} responded but has no account (it may be signed out).',
      syncAllOff: 'These connectors are switched off or not installed, so nothing was read: {sources}.',
      syncFailed: 'Sync failed. Try again later.',
      listSep: ', ',
      sourceLoomy: 'Loomy',
      loomySessionNote: 'Sign-in expires in {n} day(s); sign in again in the Loomy app',
      loomySessionNoteExpired: 'Sign-in expired; sign in again in the Loomy app',
      sourceTrae: 'Trae',
      sourceWorkBuddy: 'WorkBuddy',
      sourceMeoo: 'Meoo',
      sourceMadao: 'Huawei CodeArts',
      sourceQoder: 'Qoder',
      heroUseFirst: 'Use this first',
      heroActiveDesc: '{credits} credits left, expiring {date}. Spend it before it lapses.',
      heroActiveDescLot: 'Spend the {credits} credits expiring {date} first.',
      heroDraftTitle: 'One entry has no data yet',
      heroDraftDesc: '“{name}” has no credits or expiry date from its connector, so it cannot join the priority queue. Sync again or check that connector’s sign-in.',
      heroExpiredTitle: 'This balance has expired',
      heroExpiredDesc: '“{name}” is past its expiry date. Renew it and update the date to bring it back into the ranking.',
      heroEmptyCreditTitle: 'This balance is used up',
      heroEmptyCreditDesc: '“{name}” has no credits left. Renew it or add more credit.',
      nextStep: 'Next step',
      statCredits: 'Available credits',
      statCreditsNote: 'Across {n} subscriptions',
      statSoon: 'Expiring in 7 days',
      statSoonNote: '{credits} credits at risk',
      statSoonEmpty: 'Nothing expiring soon',
      statExpired: 'Expired',
      statExpiredNote: 'Renew or remove them',
      statExpiredEmpty: 'No expired entries',
      statSubs: 'Subscriptions',
      statSubsNote: 'All records',
      statDrafts: '{n} to complete',
      filterAll: 'All',
      filterSoon: '7 days',
      filterMonth: '30 days',
      filterExpired: 'Expired',
      filterDraft: 'Incomplete',
      search: 'Search services or accounts',
      emptyTitle: 'No subscriptions yet',
      emptyDesc: 'Sync connectors to read credits and expiry dates from Loomy, Trae, WorkBuddy, Meoo, CodeArts and Qoder. Entries come from connectors only; there is no manual entry.',
      emptyFiltered: 'No matching subscriptions',
      emptyFilteredDesc: 'Try another filter or search term.',
      clearFilters: 'Clear filters',
      popPill: 'Credits',
      popPillTitle: 'Open connections',
      popPillTitleSoon: '{n} subscriptions expiring soon',
      popEmpty: 'No subscriptions yet. Add one or sync the connectors.',
      popRefresh: 'Refresh',
      popOpen: 'Open panel',
      noAccount: 'No account label',
      noExpiry: 'No expiry date',
      creditsUnit: 'credits',
      badgeDraft: 'Incomplete',
      badgeNoDate: 'No expiry reported',
      badgeEmpty: 'Used up',
      badgeExpired: 'Expired',
      badgeToday: 'Expires today',
      badgeTomorrow: 'Expires tomorrow',
      badgeDays: 'In {n} days',
      badgePartial: 'Part expires in {n} days',
      today: 'Expires today',
      tomorrow: 'Expires tomorrow',
      inDays: '{n} days left',
      shortToday: 'today',
      shortTomorrow: 'tomorrow',
      shortDays: 'in {n} days',
      lotNote: '{credits} of them expire {when}',
      overdueDays: 'Expired {n} days ago',
      daysUnit: 'days',
      untilExpiry: 'until expiry',
      legacyManual: 'Legacy manual entry (read-only)',
      synced: 'Synced',
      sourceReady: 'Connected',
      sourceOff: 'Off',
      sourceFailed: 'Failed to start',
      sourceAbsent: 'Not installed',
      sourceRetryStart: 'Retry start',
      sourceEnabling: 'Switching on…',
      sourceEnable: 'Enable',
      sourceDisable: 'Disable',
      sourceDisableHint: 'Turn off {service}; synced records are kept',
      sourceDisabled: '{package} is switched off; its records are kept.',
      update: 'Update',
      updateHint: 'Update to {version}; the connector stops briefly',
      updateTitle: 'Update {name}',
      updateStepChecking: 'Checking {version}',
      updateStepRemoving: 'Stopping and removing {version}',
      updateStepInstalling: 'Installing {version} from {source}',
      updateStepRestoring: 'Reinstalling {version}',
      updateRunning: 'Updating',
      updateDone: 'Updated to {version}',
      updateDoneDetail: 'The new version is already running.',
      updateRestart: 'Installed {version}; it takes effect after a restart',
      updateRestartDetail: 'Quit and reopen DeepSeek Harness to load it.',
      updateFailed: 'Update failed: {code}',
      updateIncompatible: '{version} is incompatible with this DeepSeek Harness version and was not installed.',
      updateNetwork: 'The check or download failed. Try again later.',
      updateUpToDate: 'Already on the newest version.',
      updateRestored: 'Update failed; restored {version}',
      updateLost: 'The connection to DSH dropped, so the result is unknown. Refresh the page to see the current version.',
      updateSourceDefault: 'default source',
      updateClose: 'Close',
      updateFinish: 'Done',
      updateRetry: 'Retry',
      connInstalledHint: 'Installed but currently switched off. Enable it to read its credits.',
      connAbsentHint: 'Not installed yet. Install it here and its credits sync automatically.',
      connFailedHint: 'Installed and enabled, but it did not start this time. Retry, then check Plugins for the error.',
      connInstalledOrigin: 'Installed',
      connAbsentOrigin: 'Not installed',
      connIdleHint: 'The connector is ready, but the last sync found no accounts (it may be signed out).',
      connIdleOrigin: 'Connected',
      sourceInstall: 'Install',
      sourceInstalling: 'Installing…',
      sourceInstalled: '{package} installed; its credits appear on the next sync.',
      sourceEnabled: '{package} is switched on; its credits appear on the next sync.',
      sourceAlreadyOn: '{package} is already switched on; nothing to do.',
      sourceRestart: '{package} is installed but takes effect after DeepSeek Harness restarts.',
      sourceNoManager: 'This environment cannot install plugins (no plugin manager service). Install it from Plugins instead.',
      sourceUnknown: 'That connector is not in the supported list.',
      sourceIncompatible: '{package} is incompatible with this DeepSeek Harness version and was not installed.',
      sourceNetwork: 'Install did not finish: network or timeout. Try again later.',
      sourceInstallFailed: 'Install failed: {code}',
      exportSettings: 'Export',
      importSettings: 'Import',
      exportTitle: 'Save the subscriptions and auto-refresh setting as a JSON file',
      importTitle: 'Read subscriptions and auto-refresh setting from a JSON file',
      exportDone: 'Exported {n} records.',
      exportEmpty: 'Nothing to export yet; the file will carry the auto-refresh setting only.',
      importDone: 'Imported {n} records ({added} added, {updated} updated).',
      importDoneAuto: 'Imported {n} records ({added} added, {updated} updated), and applied the auto-refresh setting.',
      importSkipped: '{n} more were incomplete and were skipped.',
      importInvalid: 'That file is not valid JSON.',
      importWrongKind: 'That file is not a Connections backup.',
      importTooNew: 'That file comes from a newer plugin (v{version}); this version cannot read it.',
      importEmpty: 'That file holds no records.',
      importNoValid: 'Every record in that file was missing required fields, so nothing was imported.',
      importReadFailed: 'Could not read that file. Try again.',
    };

    function pad2(value) {
      return value < 10 ? '0' + value : String(value);
    }

    function dateFromMs(value) {
      const n = asNumber(value);
      if (n === null || n <= 0) return null;
      const date = new Date(n);
      if (Number.isNaN(date.getTime())) return null;
      return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
    }

    function dateFromString(value) {
      if (typeof value !== 'string') return null;
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
      if (match === null) return null;
      const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (Number.isNaN(date.getTime())) return null;
      return match[1] + '-' + match[2] + '-' + match[3];
    }

    function daysUntil(value) {
      const normalized = dateFromString(value);
      if (normalized === null) return null;
      const match = normalized.split('-');
      const target = new Date(Number(match[0]), Number(match[1]) - 1, Number(match[2]));
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return Math.round((target.getTime() - today.getTime()) / 86400000);
    }

    function formatDate(value) {
      const normalized = dateFromString(value);
      return normalized === null ? '' : normalized.replace(/-/g, '/');
    }

    function asNumber(value) {
      if (value === null || value === undefined || value === '') return null;
      const n = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(n) ? n : null;
    }

    function formatNum(value) {
      const n = asNumber(value);
      if (n === null) return '—';
      return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);
    }

    function formatSyncTime(value) {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      const now = new Date();
      const sameDay = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
      if (sameDay) return pad2(date.getHours()) + ':' + pad2(date.getMinutes());
      return (date.getMonth() + 1) + '/' + date.getDate() + ' ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
    }

    function uid() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
      return 'cr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
    }

    /* Live credit batches: still-usable chunks with their own expiry date. */
    function liveLots(entry) {
      const lots = Array.isArray(entry && entry.lots) ? entry.lots : [];
      return lots
        .filter(function (lot) {
          if (!lot || !lot.expiresAt) return false;
          const credits = asNumber(lot.credits);
          if (credits === null || credits <= 0) return false;
          const days = daysUntil(lot.expiresAt);
          return days !== null && days >= 0;
        })
        .slice()
        .sort(function (a, b) {
          return String(a.expiresAt).localeCompare(String(b.expiresAt));
        });
    }

    /* The date that decides urgency: the soonest batch, whichever is earlier. */
    function dueOf(entry) {
      let due = entry && entry.expiresAt ? entry.expiresAt : null;
      liveLots(entry).forEach(function (lot) {
        if (!due || String(lot.expiresAt) < String(due)) due = lot.expiresAt;
      });
      return due;
    }

    /* The batch worth calling out on the card, or null when there is nothing to
       separate it from the rest.

       Two shapes deserve the sentence: a batch that lapses earlier than the
       next one, and a batch that is only PART of the balance — Loomy's daily
       gift is exactly that, because the rest of the balance carries no deadline
       at all. Without the second shape a single partial batch would stay
       invisible, which is how "其中 4,991 积分今天到期" went missing. */
    function urgentLotOf(entry) {
      const lots = liveLots(entry);
      if (lots.length === 0) return null;
      const first = lots[0];
      /* Only worth a callout once that batch is actually close. */
      const days = daysUntil(first.expiresAt);
      if (days === null || days < 0 || days > 7) return null;
      if (lots.length >= 2) return String(first.expiresAt) === String(lots[1].expiresAt) ? null : first;
      const credits = asNumber(entry.credits);
      const lotCredits = asNumber(first.credits);
      return credits !== null && lotCredits !== null && lotCredits < credits ? first : null;
    }

    /* Credits that actually lapse inside `within` days: the batches inside the
       window, or the whole balance when the source reports no split. */
    function soonCreditsOf(entry, within) {
      const days = daysUntil(dueOf(entry));
      if (days === null || days < 0 || days > within) return 0;
      const lots = liveLots(entry);
      if (lots.length === 0) return asNumber(entry.credits) || 0;
      const soon = lots.reduce(function (sum, lot) {
        const d = daysUntil(lot.expiresAt);
        return d !== null && d >= 0 && d <= within ? sum + (asNumber(lot.credits) || 0) : sum;
      }, 0);
      return soon > 0 ? soon : asNumber(entry.credits) || 0;
    }

    /* Sources whose upstream publishes no credit deadline at all. For those a
       missing date is a fact about the API, not an incomplete record, so they
       must not be filed under 待补充 — which is what a connector-synced row with
       a real balance used to become the moment its session date stopped being
       passed off as an expiry. Loomy is the only one today: `/state` exposes
       two balance buckets and a SESSION expiry, and no credit dates. */
    const DATE_OPTIONAL_SOURCES = new Set(['loomy']);
    function dateOptional(entry) {
      const key = sourceKeyOf(entry);
      return key !== null && DATE_OPTIONAL_SOURCES.has(key);
    }

    function statusOf(entry) {
      if (!entry) return 'draft';
      const credits = asNumber(entry.credits);
      if (credits === null) return 'draft';
      const due = dueOf(entry);
      if (!due) return dateOptional(entry) && credits > 0 ? 'idle' : 'draft';
      const days = daysUntil(due);
      if (days === null) return 'draft';
      if (credits <= 0) return days < 0 ? 'expired' : 'empty';
      if (days < 0) return 'expired';
      if (days <= 7) return 'warn';
      if (days <= 30) return 'brand';
      return 'idle';
    }

    function toneOfStatus(status) {
      if (status === 'expired') return 'error';
      if (status === 'warn') return 'warn';
      if (status === 'brand') return 'brand';
      if (status === 'empty') return 'idle';
      if (status === 'draft') return 'draft';
      return 'idle';
    }

    function isUsable(status) {
      return status === 'warn' || status === 'brand' || status === 'idle';
    }

    function sortEntries(entries) {
      return entries.slice().sort(function (a, b) {
        const sa = statusOf(a);
        const sb = statusOf(b);
        const group = function (status) {
          if (status === 'draft') return 3;
          if (status === 'expired') return 2;
          if (status === 'empty') return 1;
          return 0;
        };
        const ga = group(sa);
        const gb = group(sb);
        if (ga !== gb) return ga - gb;
        const da = daysUntil(dueOf(a));
        const db = daysUntil(dueOf(b));
        if (da !== null && db !== null && da !== db) {
          if (ga === 2) return db - da;
          return da - db;
        }
        if (da === null && db !== null) return 1;
        if (da !== null && db === null) return -1;
        const ca = asNumber(a.credits);
        const cb = asNumber(b.credits);
        if (ca !== null && cb !== null && ca !== cb) return ca - cb;
        if (ca === null && cb !== null) return 1;
        if (ca !== null && cb === null) return -1;
        return String(a.service || '').localeCompare(String(b.service || ''));
      });
    }

    function badgeText(entry, t) {
      const status = statusOf(entry);
      const days = daysUntil(dueOf(entry));
      if (status === 'draft') return t('badgeDraft');
      if (status === 'empty') return t('badgeEmpty');
      if (days !== null && days < 0) return t('badgeExpired');
      if (days === 0) return t('badgeToday');
      if (days === 1) return t('badgeTomorrow');
      if (days !== null && days >= 2 && urgentLotOf(entry)) return t('badgePartial', { n: days });
      if (days !== null) return t('badgeDays', { n: days });
      /* No date at all: a connector that never publishes one is not an
         incomplete record, so it must not borrow the 待补充 badge. */
      if (dateOptional(entry) && (asNumber(entry.credits) || 0) > 0) return t('badgeNoDate');
      return t('badgeDraft');
    }

    function daysText(days, t) {
      if (days === null) return t('noExpiry');
      if (days < 0) return t('overdueDays', { n: Math.abs(days) });
      if (days === 0) return t('today');
      if (days === 1) return t('tomorrow');
      return t('inDays', { n: days });
    }

    function lotNoteText(lot, t) {
      const days = daysUntil(lot.expiresAt);
      if (days === null) return '';
      const when = days === 0 ? t('shortToday') : days === 1 ? t('shortTomorrow') : t('shortDays', { n: days });
      return t('lotNote', { credits: formatNum(lot.credits), when: when });
    }

    /* Brand marks, shipped as PNGs in this package's `lib/assets/brand/`.

       They are downloaded copies, not hotlinks: the page must render them with
       no network access, and a brand site rearranging its assets must not blank
       a tile.

       Why not reuse the connector packages' own `icons/*.png`: trae, workbuddy
       and qoder all ship the SAME placeholder image (identical SHA-256), madao
       ships a 「码」 glyph and meoo ships none — reusing them would put one logo
       on five different platforms. Each file below was taken from the brand's
       own published favicon or logo and squared to 128px:

         trae       www.trae.ai favicon           (its dark plate + neon mark)
         workbuddy  www.workbuddy.ai logo.svg     (rasterized)
         meoo       meoo.com favicon              (alicdn, 184px)
         madao      codearts.huaweicloud.com      (the CodeArts brand mark)
         qoder      www.qoder.com favIcon.svg     (rasterized)
         loomy      Loomy.app/Contents/Resources/icon.icns (the vendor's own
                    app icon, rasterized to 128px — not a favicon scrape)

       The revision in each file name is the content hash, matching the
       framework's `./assets/*` convention: a changed file gets a new URL, so a
       stale cache can never show the wrong logo. `sources.md` beside the images
       records what each file came from. */
    const BRAND_ASSETS = {
      loomy: 'loomy-7b2dbd28502f.png',
      trae: 'trae-35d7c9b8eb9b.png',
      workbuddy: 'workbuddy-c398bbf5f99a.png',
      meoo: 'meoo-445128ff6dcb.png',
      madao: 'madao-76880438ca99.png',
      qoder: 'qoder-dcdea0167b20.png'
    };

    /* How many times a failed mark is re-requested before the tile settles on
       initials, and how long each wait is. The delays grow because the usual
       cause is a Host that has not finished bringing this package up yet: the
       first attempt can land in that window, and later ones must outlast it.
       A genuinely missing file costs three extra 404s and then nothing. */
    const BRAND_RETRIES = 3;
    const BRAND_RETRY_DELAYS = [300, 900, 2000];

    /* Document-relative, like every other app-owned route: the reference
       resolves under any mount point instead of assuming the site root.

       Handed to `require.asset` when the Host provides one, so the reference
       goes through the same resolver first-party plugins use; the Host's
       default resolver returns it unchanged, so the string is the same either
       way. Older Hosts have no `asset` member at all — the raw reference is
       still the correct form there. */
    function brandAssetUrl(file, attempt) {
      const reference = 'plugins/dsh-connect-hub/assets/brand/' + file;
      const resolved = typeof require.asset === 'function' ? require.asset(reference) : reference;
      /* A retry carries a query the Host ignores (it routes on the pathname
         alone) so the browser treats it as a different resource: an immutable
         asset URL that answered 404 is otherwise pinned by its own cache
         entry, and re-rendering the same `src` never asks again. */
      return attempt > 0 ? resolved + '?retry=' + attempt : resolved;
    }

    /* Which brand a service belongs to. Matched on the names the connectors
       write, including the Chinese label, so a renamed account still lands on
       the right tile. */
    function brandKeyOf(service) {
      const name = String(service || '').trim();
      if (name === '') return null;
      const lower = name.toLowerCase();
      if (lower.indexOf('loomy') >= 0 || name.indexOf('讯飞') >= 0) return 'loomy';
      if (lower.indexOf('trae') >= 0) return 'trae';
      if (lower.indexOf('workbuddy') >= 0 || lower.indexOf('work buddy') >= 0) return 'workbuddy';
      if (lower.indexOf('meoo') >= 0 || name.indexOf('秒悟') >= 0) return 'meoo';
      if (name.indexOf('码道') >= 0 || lower.indexOf('codearts') >= 0 || lower.indexOf('madao') >= 0) return 'madao';
      if (lower.indexOf('qoder') >= 0) return 'qoder';
      return null;
    }

    /* The tile at the head of every card: the platform's mark when we know it,
       its initials otherwise.
 
       `sourceKey` is the reliable answer — a synced entry carries the connector
       it came from — while the service name is free text a user could have
       renamed. Name matching is the fallback for a legacy manual entry, which
       has no source key at all. */
    function BrandTile(props) {
      const key = props.sourceKey && Object.hasOwn(BRAND_ASSETS, props.sourceKey)
        ? props.sourceKey
        : brandKeyOf(props.service);
      /* Which attempt is on screen, and whether that attempt has already
         failed. Kept per tile so one card's failure never re-requests another
         card's mark. */
      const [attempt, setAttempt] = React.useState(0);
      const [broken, setBroken] = React.useState(false);
      const retryTimer = React.useRef(0);
      React.useEffect(function () {
        return function () {
          if (retryTimer.current) clearTimeout(retryTimer.current);
          retryTimer.current = 0;
        };
      }, []);
      /* A cold start can ask for the mark before the Host is ready to answer
         it — the install that put this package here has only just finished —
         and an image that fails once stays broken: re-rendering the same `src`
         does not ask again, so the tile would keep showing a broken image for
         the rest of the session. Each failure schedules one more attempt on a
         fresh URL, spaced out so the Host has time to settle; running out of
         attempts settles on initials, which is what a platform with no mark of
         its own gets anyway. */
      function onMarkError() {
        /* One retry in flight at a time: a re-render can fire onError again for
           the same failed url, and two timers would burn the budget twice as
           fast. */
        if (retryTimer.current) return;
        setBroken(true);
        if (attempt >= BRAND_RETRIES) return;
        retryTimer.current = setTimeout(function () {
          retryTimer.current = 0;
          setBroken(false);
          setAttempt(attempt + 1);
        }, BRAND_RETRY_DELAYS[Math.min(attempt, BRAND_RETRY_DELAYS.length - 1)]);
      }
      const label = initials(props.service);
      /* Out of attempts: drop the image entirely and settle on the same tile
         an unknown platform gets. */
      if (key === null || (broken && attempt >= BRAND_RETRIES)) {
        return h('div', { className: 'cr-tile' }, label);
      }
      /* The initials sit under the mark and stay there. A failed image is
         hidden rather than removed: it has to stay in the tree to be the thing
         that asks again, but a broken image still paints its own glyph, and
         that glyph would sit on top of the initials. */
      return h('div', { className: 'cr-tile cr-tile-brand', title: props.service },
        h('span', { className: 'cr-tile-fallback', 'aria-hidden': 'true' }, label),
        h('img', {
          className: broken ? 'cr-tile-img cr-tile-img-off' : 'cr-tile-img',
          src: brandAssetUrl(BRAND_ASSETS[key], attempt),
          alt: '',
          width: 34,
          height: 34,
          /* Not lazy: the tile sits at the top of a card that is already on
             screen, and these files are 5–33 KB each. */
          decoding: 'async',
          draggable: 'false',
          onError: onMarkError
        }));
    }

    function initials(service) {
      const name = String(service || '').trim();
      if (name === '') return '?';
      const lower = name.toLowerCase();
      if (lower.indexOf('trae') >= 0) return 'TR';
      if (lower.indexOf('workbuddy') >= 0 || lower.indexOf('work buddy') >= 0) return 'WB';
      if (lower.indexOf('meoo') >= 0 || name.indexOf('秒悟') >= 0) return 'MO';
      if (name.indexOf('码道') >= 0 || lower.indexOf('codearts') >= 0 || lower.indexOf('madao') >= 0) return '码';
      const words = name.split(/\s+/).filter(Boolean);
      if (words.length > 1 && /^[A-Za-z]/.test(words[0])) return (words[0][0] + words[1][0]).toUpperCase();
      if (/^[\x00-\x7F]+$/.test(name)) return name.slice(0, 2).toUpperCase();
      return name.slice(0, 2);
    }

    /* Collapse imported batches into one row per expiry date. */
    function cleanLots(list) {
      const merged = new Map();
      (list || []).forEach(function (lot) {
        if (!lot) return;
        const credits = asNumber(lot.credits);
        const expiresAt = dateFromString(lot.expiresAt);
        if (credits === null || credits <= 0 || !expiresAt) return;
        merged.set(expiresAt, (merged.get(expiresAt) || 0) + credits);
      });
      return Array.from(merged.entries())
        .map(function (pair) {
          return { credits: Math.round(pair[1] * 100) / 100, expiresAt: pair[0] };
        })
        .sort(function (a, b) {
          return a.expiresAt.localeCompare(b.expiresAt);
        });
    }

    function normalizeEntry(raw) {
      if (raw === null || typeof raw !== 'object') return null;
      const service = typeof raw.service === 'string' ? raw.service.trim() : '';
      if (service === '') return null;
      const credits = asNumber(raw.credits);
      const total = asNumber(raw.total);
      return {
        id: typeof raw.id === 'string' && raw.id !== '' ? raw.id : uid(),
        service: service,
        account: typeof raw.account === 'string' ? raw.account : '',
        plan: typeof raw.plan === 'string' ? raw.plan : '',
        credits: credits,
        total: total,
        expiresAt: dateFromString(raw.expiresAt),
        lots: cleanLots(raw.lots),
        note: typeof raw.note === 'string' ? raw.note : '',
        sourceKey: typeof raw.sourceKey === 'string' && raw.sourceKey !== '' ? raw.sourceKey : null,
        createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
        updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now()
      };
    }

    /* One-time carry-over of a value stored under the panel's old name. The
       legacy key is read only when the new one is absent, and the value is then
       written under the new key: a later write by the new version must win, so
       this can never resurrect old data over fresh data. */
    function adoptLegacy(legacyKey, key) {
      try {
        const legacy = window.localStorage.getItem(legacyKey);
        if (legacy === null) return;
        if (window.localStorage.getItem(key) === null) {
          window.localStorage.setItem(key, legacy);
        }
        window.localStorage.removeItem(legacyKey);
      } catch (error) {
        /* Storage unavailable: the old value simply stays where it is. */
      }
    }

    function readStore() {
      try {
        let raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          adoptLegacy(LEGACY_STORAGE_KEY, STORAGE_KEY);
          raw = window.localStorage.getItem(STORAGE_KEY);
        }
        if (!raw) return { entries: [], lastSyncedAt: null };
        const parsed = JSON.parse(raw);
        const entries = Array.isArray(parsed && parsed.entries)
          ? parsed.entries.map(normalizeEntry).filter(Boolean)
          : [];
        return {
          entries: entries,
          lastSyncedAt: typeof parsed.lastSyncedAt === 'number' ? parsed.lastSyncedAt : null
        };
      } catch (error) {
        return { entries: [], lastSyncedAt: null };
      }
    }

    function writeStore(store) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          version: 1,
          entries: store.entries,
          lastSyncedAt: store.lastSyncedAt
        }));
      } catch (error) {
        /* Storage can be unavailable; the page still works for this visit. */
      }
    }

    /* Intervals this list used to offer and no longer does. A stored choice is
       carried to the nearest remaining option rather than the default: someone
       who picked 30 minutes once wanted to poll rarely, and dropping them onto
       the 30-second default would multiply their requests by sixty. */
    const AUTO_RETIRED = new Map([
      [10 * 60 * 1000, 5 * 60 * 1000],
      [30 * 60 * 1000, 5 * 60 * 1000]
    ]);

    function normalizeInterval(value) {
      const ms = Number(value);
      if (AUTO_OPTIONS.indexOf(ms) >= 0) return ms;
      if (AUTO_RETIRED.has(ms)) return AUTO_RETIRED.get(ms);
      return AUTO_DEFAULT_MS;
    }

    function intervalLabel(ms, t) {
      if (ms < 60000) return t('autoSeconds', { n: Math.round(ms / 1000) });
      return t('autoMinutes', { n: Math.round(ms / 60000) });
    }

    function readAuto() {
      try {
        adoptLegacy(LEGACY_AUTO_KEY, AUTO_KEY);
        const raw = window.localStorage.getItem(AUTO_KEY);
        if (!raw) return { enabled: true, intervalMs: AUTO_DEFAULT_MS };
        const parsed = JSON.parse(raw);
        return {
          enabled: !(parsed && parsed.enabled === false),
          intervalMs: normalizeInterval(parsed && parsed.intervalMs)
        };
      } catch (error) {
        return { enabled: true, intervalMs: AUTO_DEFAULT_MS };
      }
    }

    function writeAuto(value) {
      try {
        window.localStorage.setItem(AUTO_KEY, JSON.stringify({
          version: 2,
          enabled: !!value.enabled,
          intervalMs: normalizeInterval(value.intervalMs)
        }));
      } catch (error) {
        /* Storage can be unavailable; the settings still work for this visit. */
      }
    }

    /* Auto refresh lives outside the panel: any mounted surface (the page or
       the composer pill) keeps one shared timer alive, so credits keep
       updating while the user stays in the conversation. */
    let localeT = function (key) { return key; };
    const autoEngine = {
      settings: readAuto(),
      refs: 0,
      timer: null,
      boot: null,
      lastAttempt: 0,
      listeners: new Set()
    };

    function autoNotify() {
      autoEngine.listeners.forEach(function (listener) { listener(autoEngine.settings); });
    }

    function autoApply(next) {
      autoEngine.settings = {
        enabled: !!next.enabled,
        intervalMs: normalizeInterval(next.intervalMs)
      };
      writeAuto(autoEngine.settings);
      autoNotify();
      autoSchedule();
    }

    function autoSyncNow(staleOnly) {
      const settings = autoEngine.settings;
      if (!settings.enabled) return;
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      if (syncState.running) return;
      const now = Date.now();
      if (staleOnly) {
        const last = storeSnapshot().lastSyncedAt || 0;
        if (now - last <= Math.min(settings.intervalMs, AUTO_STALE_MS)) return;
      } else if (now - autoEngine.lastAttempt < Math.max(1000, Math.round(settings.intervalMs * 0.8))) {
        return;
      }
      autoEngine.lastAttempt = now;
      syncNow(localeT);
    }

    function autoOnVisible() {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      autoSyncNow(true);
    }

    function autoSchedule() {
      if (autoEngine.timer !== null) {
        window.clearInterval(autoEngine.timer);
        autoEngine.timer = null;
      }
      if (autoEngine.boot !== null) {
        window.clearTimeout(autoEngine.boot);
        autoEngine.boot = null;
      }
      if (autoEngine.refs === 0 || !autoEngine.settings.enabled) return;
      autoEngine.timer = window.setInterval(function () { autoSyncNow(false); }, autoEngine.settings.intervalMs);
      autoEngine.boot = window.setTimeout(function () { autoSyncNow(true); }, 1200);
    }

    function autoRetain() {
      autoEngine.refs += 1;
      if (autoEngine.refs === 1) {
        document.addEventListener('visibilitychange', autoOnVisible);
        window.addEventListener('focus', autoOnVisible);
      }
      autoSchedule();
      return function () {
        autoEngine.refs = Math.max(0, autoEngine.refs - 1);
        if (autoEngine.refs === 0) {
          document.removeEventListener('visibilitychange', autoOnVisible);
          window.removeEventListener('focus', autoOnVisible);
        }
        autoSchedule();
      };
    }

    function useAutoSettings() {
      const state = React.useState(autoEngine.settings);
      React.useEffect(function () {
        function onChange(next) { state[1](next); }
        autoEngine.listeners.add(onChange);
        const release = autoRetain();
        return function () {
          autoEngine.listeners.delete(onChange);
          release();
        };
      }, []);
      return [state[0], autoApply];
    }





    function mergeImported(entries, imported, now) {
      const next = entries.slice();
      const bySource = new Map();
      next.forEach(function (entry, index) {
        if (entry.sourceKey) bySource.set(entry.sourceKey, index);
      });
      let added = 0;
      let updated = 0;
      imported.forEach(function (item) {
        if (!item || !item.sourceKey) return;
        const index = bySource.get(item.sourceKey);
        if (index === undefined) {
          next.push({
            id: uid(),
            service: item.service || 'Subscription',
            account: item.account || '',
            plan: item.plan || '',
            credits: item.credits === undefined ? null : item.credits,
            total: item.total === undefined ? null : item.total,
            expiresAt: item.expiresAt || null,
            lots: cleanLots(item.lots),
            /* The update path below already carries `note` forward; the add
               path used to hardcode it away, so a source that explained itself
               in `note` lost the sentence on its very first sync and only got
               it back on the second. Keep the two paths symmetric. */
            note: typeof item.note === 'string' ? item.note : '',
            sourceKey: item.sourceKey,
            createdAt: now,
            updatedAt: now
          });
          bySource.set(item.sourceKey, next.length - 1);
          added += 1;
          return;
        }
        const previous = next[index];
        next[index] = {
          ...previous,
          service: item.service || previous.service,
          account: item.account || previous.account,
          plan: item.plan || previous.plan,
          credits: item.credits === undefined || item.credits === null ? previous.credits : item.credits,
          total: item.total === undefined || item.total === null ? previous.total : item.total,
          expiresAt: item.expiresAt || previous.expiresAt,
          lots: Array.isArray(item.lots) ? cleanLots(item.lots) : previous.lots || [],
          updatedAt: now
        };
        updated += 1;
      });
      return { entries: next, added: added, updated: updated };
    }

    /* Drop the ghost a renamed source key leaves behind.
       A connector that starts reporting an account under a new key (the Trae
       identity fallback did exactly that) leaves the old row with no expiry
       and no producer, so it sits in 待补充 forever. Only rows that are BOTH
       unproduced now AND empty of an expiry are dropped — a manual entry
       (no sourceKey) and any synced row that still carries a date are kept,
       and a live key is never touched. */
    function pruneStale(entries, items) {
      const live = new Set(items.map(function (item) { return item.sourceKey; }));
      const sameService = new Map();
      items.forEach(function (item) {
        const list = sameService.get(item.service) || [];
        list.push({ credits: asNumber(item.credits), account: (item.account || '').trim() });
        sameService.set(item.service, list);
      });
      return entries.filter(function (entry) {
        if (!entry || !entry.sourceKey) return true;
        if (live.has(entry.sourceKey)) return true;
        const peers = sameService.get(entry.service);
        if (!peers) return true;
        const credits = asNumber(entry.credits);
        const account = (entry.account || '').trim();
        return !peers.some(function (peer) {
          /* Same balance: the same account under a key the connector no
             longer produces. */
          if (credits !== null && peer.credits !== null && Math.abs(peer.credits - credits) < 0.01) return true;
          /* Same account name, or a nameless row while the connector now
             names the account — a genuinely different account always has a
             name, so this only matches the identity-less duplicate. */
          if (account !== '' && peer.account === account) return true;
          return account === '' && peer.account !== '';
        });
      });
    }

    /* ---------------------------------------------------------------
       Settings backup: one JSON file that carries the stored records
       and the auto-refresh setting, so a fresh browser profile (or a
       second machine) starts where the last one left off instead of
       waiting for every connector to answer again.

       Two decisions shape the format:

         - It is the store's own shape, version 1 plus a package marker,
           so an exported file is also a readable record of what the page
           holds. Nothing is renamed on the way out.
         - Nothing secret travels. The store holds credit balances and
           expiry dates only; connector sign-ins live in each connector's
           own storage and are never touched here.
       --------------------------------------------------------------- */
    const BACKUP_KIND = 'dsh-connect-hub/backup';
    const BACKUP_VERSION = 1;

    function backupStamp(date) {
      const d = date || new Date();
      return String(d.getFullYear()) + pad2(d.getMonth() + 1) + pad2(d.getDate()) +
        '-' + pad2(d.getHours()) + pad2(d.getMinutes());
    }

    /* The exported document. Entries are written through normalizeEntry so a
       record that lost a field in storage is repaired on the way out rather
       than shipped broken. */
    function buildBackup(store, auto) {
      const entries = (store.entries || []).map(normalizeEntry).filter(Boolean);
      return {
        kind: BACKUP_KIND,
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        auto: {
          enabled: !!(auto && auto.enabled),
          intervalMs: normalizeInterval(auto && auto.intervalMs)
        },
        entries: entries,
        lastSyncedAt: typeof store.lastSyncedAt === 'number' ? store.lastSyncedAt : null
      };
    }

    function downloadBackup(store, auto) {
      const payload = buildBackup(store, auto);
      const text = JSON.stringify(payload, null, 2);
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'dsh-connect-hub-' + backupStamp() + '.json';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      /* Revoking on a later task keeps the download alive in Safari, which
         reads the blob after the click returns. */
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      return { entries: payload.entries.length, auto: payload.auto };
    }

    /* Read an imported file into entries plus the auto-refresh setting.

       Every failure is a code, not an exception: the caller turns it into a
       sentence next to the button that started the import. A file is accepted
       when it is either a full backup (kind marker) or a bare array of
       records, which is what someone writing a few subscriptions by hand
       would produce. */
    function parseBackup(text) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (error) {
        return { ok: false, code: 'invalid-json' };
      }
      let list = null;
      let auto = null;
      let lastSyncedAt = null;
      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (parsed && typeof parsed === 'object') {
        if (parsed.kind !== undefined && parsed.kind !== BACKUP_KIND) {
          return { ok: false, code: 'wrong-kind' };
        }
        if (typeof parsed.version === 'number' && parsed.version > BACKUP_VERSION) {
          return { ok: false, code: 'too-new', version: parsed.version };
        }
        if (Array.isArray(parsed.entries)) list = parsed.entries;
        else if (parsed.entries !== undefined) return { ok: false, code: 'invalid-json' };
        if (parsed.auto && typeof parsed.auto === 'object') {
          auto = {
            enabled: parsed.auto.enabled !== false,
            intervalMs: normalizeInterval(parsed.auto.intervalMs)
          };
        }
        if (typeof parsed.lastSyncedAt === 'number') lastSyncedAt = parsed.lastSyncedAt;
      }
      if (list === null) return { ok: false, code: 'invalid-json' };
      const entries = [];
      let dropped = 0;
      list.forEach(function (raw) {
        const entry = normalizeEntry(raw);
        if (entry === null) {
          dropped += 1;
          return;
        }
        entries.push(entry);
      });
      if (entries.length === 0) return { ok: false, code: dropped > 0 ? 'no-valid-entries' : 'empty' };
      return { ok: true, entries: entries, auto: auto, lastSyncedAt: lastSyncedAt, dropped: dropped };
    }


    /* One place that turns a parse failure into the key the UI shows, so a new
       failure code cannot ship as a blank message. */
    function backupErrorKey(code) {
      if (code === 'wrong-kind') return 'importWrongKind';
      if (code === 'too-new') return 'importTooNew';
      if (code === 'empty') return 'importEmpty';
      if (code === 'no-valid-entries') return 'importNoValid';
      return 'importInvalid';
    }

    /* The identity two records share when they describe the same account:
       service name plus account label, both lowercased. Kept beside
       mergeBackup because it is the only place that decides "same card". */
    function identOf(entry) {
      return String(entry && entry.service || '').trim().toLowerCase() +
        '\u0000' + String(entry && entry.account || '').trim().toLowerCase();
    }

    /* Merge an imported batch into what is already stored.

       Matching is by source key first and by service plus account second: the
       same account synced twice must not become two cards, and a record the
       user retyped by hand should land on the card it describes. Anything
       unmatched is appended. The newer updatedAt wins on a match, so
       importing an old file over fresh data cannot roll balances back. */
    function mergeBackup(entries, incoming, now) {
      const next = entries.slice();
      const bySource = new Map();
      const byIdent = new Map();
      next.forEach(function (entry, index) {
        if (entry.sourceKey) bySource.set(entry.sourceKey, index);
        byIdent.set(identOf(entry), index);
      });
      let added = 0;
      let updated = 0;
      incoming.forEach(function (item) {
        const index = item.sourceKey && bySource.has(item.sourceKey)
          ? bySource.get(item.sourceKey)
          : byIdent.get(identOf(item));
        if (index === undefined) {
          const fresh = Object.assign({}, item, {
            id: uid(),
            createdAt: now,
            updatedAt: now
          });
          next.push(fresh);
          if (fresh.sourceKey) bySource.set(fresh.sourceKey, next.length - 1);
          byIdent.set(identOf(fresh), next.length - 1);
          added += 1;
          return;
        }
        const previous = next[index];
        const previousAt = typeof previous.updatedAt === 'number' ? previous.updatedAt : 0;
        const incomingAt = typeof item.updatedAt === 'number' ? item.updatedAt : now;
        if (incomingAt < previousAt) return;
        next[index] = Object.assign({}, previous, {
          service: item.service || previous.service,
          account: item.account || previous.account,
          plan: item.plan || previous.plan,
          credits: item.credits === null || item.credits === undefined ? previous.credits : item.credits,
          total: item.total === null || item.total === undefined ? previous.total : item.total,
          expiresAt: item.expiresAt || previous.expiresAt,
          lots: item.lots && item.lots.length > 0 ? item.lots : previous.lots || [],
          note: item.note || previous.note || '',
          sourceKey: item.sourceKey || previous.sourceKey,
          updatedAt: Math.max(previousAt, incomingAt)
        });
        updated += 1;
      });
      return { entries: next, added: added, updated: updated };
    }

    async function getJson(url, timeoutMs) {
      const controller = new AbortController();
      const timer = window.setTimeout(function () {
        controller.abort();
      }, timeoutMs || 15000);
      try {
        const response = await fetch(url, {
          method: 'GET',
          signal: controller.signal,
          headers: { accept: 'application/json' },
          cache: 'no-store'
        });
        if (!response.ok) return null;
        return await response.json();
      } catch (error) {
        return null;
      } finally {
        window.clearTimeout(timer);
      }
    }

    async function syncTrae() {
      const results = await Promise.all([
        getJson('/plugins/dsh-connect-trae/usage?region=cn&detail=full', 20000),
        getJson('/plugins/dsh-connect-trae/account-credits?region=cn', 20000)
      ]);
      const usage = results[0];
      const credits = results[1];
      if (usage === null && credits === null) return null;
      const rows = credits && Array.isArray(credits.accounts) ? credits.accounts : [];
      const selectedRow = rows.find(function (row) { return row && row.selected === true; }) || null;
      const signedIn = !!(usage && usage.status === 'signed-in' && usage.credits);
      /* `usage.account` is often an empty object even when signed in, so the
         identity has to come from account-credits' selected row as well —
         otherwise the same account lands twice under two different keys. */
      const account = (usage && usage.account) || {};
      const currentId = account.accountId || (selectedRow && selectedRow.id) || null;
      const currentName = account.accountName || (selectedRow && selectedRow.accountName) || '';
      const out = [];
      const seen = new Set();
      const key = 'trae:cn:' + (currentId || currentName || 'current');
      if (signedIn) {
        const packs = Array.isArray(usage.credits.accounts) ? usage.credits.accounts : [];
        const dated = packs
          .map(function (pack) {
            return { remain: asNumber(pack.remain), ms: asNumber(pack.expiresAtMs) };
          })
          .filter(function (pack) {
            return pack.remain !== null && pack.remain > 0 && pack.ms !== null && pack.ms > 0;
          })
          .sort(function (a, b) {
            return a.ms - b.ms;
          });
        const value = asNumber(usage.credits.available);
        if (value !== null) {
          out.push({
            sourceKey: key,
            service: 'Trae',
            account: currentName,
            plan: 'CN',
            credits: value,
            total: asNumber(usage.credits.total),
            expiresAt: dated.length > 0 ? dateFromMs(dated[0].ms) : null,
            lots: cleanLots(packs.map(function (pack) {
              const ms = asNumber(pack.expiresAtMs);
              return { credits: pack.remain, expiresAt: ms ? dateFromMs(ms) : null };
            }))
          });
          seen.add(key);
        }
      }
      rows.forEach(function (row) {
        if (!row || typeof row !== 'object') return;
        const value = asNumber(row.generalAvailable);
        if (value === null) return;
        const isCurrent = (currentId !== null && row.id === currentId)
          || (currentId === null && currentName !== '' && row.accountName === currentName)
          || (row.selected === true && out.length > 0);
        if (isCurrent) return;
        const rowKey = 'trae:cn:' + (row.id || row.accountName || 'account');
        if (seen.has(rowKey)) return;
        out.push({
          sourceKey: rowKey,
          service: 'Trae',
          account: row.accountName || '',
          plan: 'CN',
          credits: value,
          total: null,
          expiresAt: null,
          lots: []
        });
        seen.add(rowKey);
      });
      return out;
    }

    async function syncWorkBuddy() {
      const regions = [
        { region: 'cn', plan: 'CN' },
        { region: 'global', plan: 'Global' }
      ];
      const results = await Promise.all(regions.map(async function (entry) {
        /* account-credits carries the per-account totals; usage carries the
           package split, which is the only place a monthly cycle reset (a
           batch that lapses without moving the account's nearest expiry) is
           visible. The usage read is best effort: an older connector simply
           answers without packages and the card falls back to nearestExpiry. */
        const pair = await Promise.all([
          getJson('/plugins/dsh-connect-workbuddy/account-credits?region=' + entry.region, 20000),
          getJson('/plugins/dsh-connect-workbuddy/usage?region=' + entry.region, 25000)
        ]);
        const credits = pair[0];
        const status = pair[1];
        if (credits === null) return null;
        const packs = status && status.credits && Array.isArray(status.credits.packages)
          ? status.credits.packages
          : [];
        const selectedId = status && typeof status.accountId === 'string' && status.accountId !== ''
          ? status.accountId
          : (status && status.account && typeof status.account.accountId === 'string' ? status.account.accountId : null);
        const lots = cleanLots(packs.map(function (pack) {
          if (!pack || typeof pack !== 'object') return null;
          const remain = asNumber(pack.remain);
          if (remain === null) return null;
          const ms = asNumber(pack.monthly ? pack.cycleRefreshMs : pack.expiresAtMs);
          return { credits: remain, expiresAt: ms ? dateFromMs(ms) : null };
        }));
        const out = [];
        const rows = Array.isArray(credits.accounts) ? credits.accounts : [];
        rows.forEach(function (row) {
          if (!row || typeof row !== 'object') return;
          const value = asNumber(row.credits);
          if (value === null) return;
          out.push({
            sourceKey: 'workbuddy:' + entry.region + ':' + (row.id || row.accountName || 'account'),
            service: 'WorkBuddy',
            account: row.accountName || '',
            plan: entry.plan,
            credits: value,
            total: null,
            expiresAt: dateFromMs(row.nearestExpiryMs),
            lots: selectedId !== null && row.id === selectedId ? lots : []
          });
        });
        return out;
      }));
      const answered = results.some(function (value) { return value !== null; });
      if (!answered) return null;
      const out = [];
      results.forEach(function (value) {
        if (value !== null) out.push.apply(out, value);
      });
      return out;
    }

    async function syncMeoo() {
      const data = await getJson('/plugins/dsh-connect-meoo/status', 15000);
      if (data === null) return null;
      const points = data.points;
      if (!points || points.state !== 'ok') return [];
      const value = asNumber(points.available);
      if (value === null) return [];
      const lots = cleanLots((Array.isArray(points.grants) ? points.grants : []).map(function (grant) {
        return { credits: grant && grant.remaining, expiresAt: grant && grant.expiresDate };
      }));
      const account = data.login && typeof data.login.name === 'string' ? data.login.name : '';
      return [{
        sourceKey: 'meoo:' + (account || 'account'),
        service: 'Meoo 秒悟',
        account: account,
        plan: 'Meoo',
        credits: value,
        total: null,
        expiresAt: dateFromString(points.nextExpiry) || (lots.length > 0 ? lots[0].expiresAt : null),
        lots: lots
      }];
    }

    async function syncMadao() {
      const data = await getJson('http://127.0.0.1:8765/diag/account', 8000);
      if (data === null) return null;
      if (!data.ok || !data.credit) return [];
      const credit = data.credit;
      const value = asNumber(credit.remain);
      if (value === null) return [];
      const account = typeof data.account === 'string' ? data.account : '';
      return [{
        sourceKey: 'madao:' + (account || 'account'),
        service: '华为云码道',
        account: account,
        plan: 'CodeArts',
        credits: value,
        total: asNumber(credit.total),
        expiresAt: dateFromString(credit.packageEnd),
        lots: []
      }];
    }

    async function syncQoder() {
      const regions = [
        { region: 'cn', plan: 'CN' },
        { region: 'global', plan: 'Global' }
      ];
      /* Two documents per region, and they answer different questions:
         `usage` carries the serving account plus `pool.accounts[]`, where each
         row has its own `credits` / `nearestExpiryMs` / `expiringSoon` — the
         only place a batch expiry exists, because the connector derives it
         from daily check-in batches. `account-credits` answers even when usage
         failed (timeout / upstream hiccup) and covers accounts the pool view
         leaves out, so a bad usage read costs the expiry dates, not the rows. */
      const results = await Promise.all(regions.map(async function (entry) {
        const pair = await Promise.all([
          getJson('/plugins/dsh-connect-qoder/usage?region=' + entry.region, 20000),
          getJson('/plugins/dsh-connect-qoder/account-credits?region=' + entry.region, 20000)
        ]);
        const usage = pair[0];
        const credits = pair[1];
        if (usage === null && credits === null) return null;
        const out = [];
        const seen = new Set();
        /* Per-account expiry, keyed by account id, from the pool view. */
        const poolRows = usage && usage.pool && Array.isArray(usage.pool.accounts)
          ? usage.pool.accounts
          : [];
        const poolById = new Map();
        poolRows.forEach(function (row) {
          if (row && typeof row === 'object' && row.accountId) poolById.set(row.accountId, row);
        });
        /* `nearestExpiryMs` + `expiringSoon` (the AMOUNT inside the 3-day
           window) describe one batch, not one per package — `packages[]` has
           no per-package expiry at all. Emitting the package count as lots
           would multiply the balance. */
        function batchOf(row) {
          const ms = asNumber(row && row.nearestExpiryMs);
          const amount = asNumber(row && row.expiringSoon);
          if (ms === null || amount === null || amount <= 0) return [];
          const date = dateFromMs(ms);
          return date === null ? [] : [{ credits: amount, expiresAt: date }];
        }
        /* Credit expiry comes ONLY from check-in batches, the one thing the
           connector can actually date. `planExpiresAtMs` is the plan's own
           end and the connector keeps it deliberately separate — feeding it
           in as the credit date would rank Qoder by a date when nothing
           lapses, the exact conflation its README calls out as a fixed bug.
           No batch, no date: the card drops into the incomplete group instead
           of guessing a date. */
        function expiryOf(row) {
          const nearest = asNumber(row && row.nearestExpiryMs);
          return nearest !== null ? dateFromMs(nearest) : null;
        }

        const signedIn = !!(usage && usage.status === 'signed-in');
        const accountId = usage && typeof usage.accountId === 'string' ? usage.accountId : '';
        const accountName = usage && typeof usage.accountName === 'string' ? usage.accountName : '';
        /* `credits.total` is the REMAINING sum (see the connector's
           `creditsOf`), so the progress bar needs the sum of `size`. */
        const creditsDoc = usage && usage.credits ? usage.credits : null;
        const value = creditsDoc ? asNumber(creditsDoc.total) : null;
        if (signedIn && value !== null) {
          const packs = creditsDoc && Array.isArray(creditsDoc.packages) ? creditsDoc.packages : [];
          const sizeSum = packs.reduce(function (sum, pack) {
            const size = asNumber(pack && pack.size);
            return size !== null && size > 0 ? sum + size : sum;
          }, 0);
          const key = 'qoder:' + entry.region + ':' + (accountId || accountName || 'current');
          const poolRow = poolById.get(accountId) || null;
          out.push({
            sourceKey: key,
            service: 'Qoder',
            account: accountName,
            plan: entry.plan,
            credits: value,
            total: sizeSum > 0 ? sizeSum : null,
            expiresAt: poolRow ? expiryOf(poolRow) : null,
            lots: poolRow ? batchOf(poolRow) : []
          });
          seen.add(key);
        }

        /* Every account the connector knows about, pool rows first: they carry
           the expiry, and the serving account is already in `seen`. */
        poolRows.forEach(function (row) {
          if (!row || typeof row !== 'object') return;
          const rowValue = asNumber(row.credits);
          if (rowValue === null) return;
          const key = 'qoder:' + entry.region + ':' + (row.accountId || row.accountName || 'account');
          if (seen.has(key)) return;
          out.push({
            sourceKey: key,
            service: 'Qoder',
            account: row.accountName || '',
            plan: entry.plan,
            credits: rowValue,
            total: null,
            expiresAt: expiryOf(row),
            lots: batchOf(row)
          });
          seen.add(key);
        });

        /* Rows `usage` did not describe at all (pool off, or a failed usage
           read). `account-credits` carries no expiry, so these stay dateless
           rather than borrowing one. */
        const rows = credits && Array.isArray(credits.accounts) ? credits.accounts : [];
        rows.forEach(function (row) {
          if (!row || typeof row !== 'object') return;
          const rowValue = asNumber(row.credits);
          if (rowValue === null) return;
          const key = 'qoder:' + entry.region + ':' + (row.id || row.accountName || 'account');
          if (seen.has(key)) return;
          out.push({
            sourceKey: key,
            service: 'Qoder',
            account: row.accountName || '',
            plan: entry.plan,
            credits: rowValue,
            total: null,
            expiresAt: null,
            lots: []
          });
          seen.add(key);
        });
        return out;
      }));
      const answered = results.some(function (value) { return value !== null; });
      if (!answered) return null;
      const out = [];
      results.forEach(function (value) {
        if (value !== null) out.push.apply(out, value);
      });
      return out;
    }

    /* Loomy (讯飞办公助手) — the one source whose numbers come from a gateway
       that is itself a DSH plugin (dsh-connect-loomy-kit), not from a desktop
       client's local cache.

       Read from the kit's `/state`, which already merges the totals: every
       account row carries `available` / `balance` / `daily_balance`, and the
       upstream reads them per account. One account = one row, keyed by
       `userid` rather than the pool's display name — the name is derived from
       the phone number's last four digits and collides whenever two accounts
       share it.

       Two deliberate choices about the two fields this source cannot honestly
       fill:

       1. **No progress bar.** `balance + daily_balance` does not reconcile with
          `available` (measured: 5000 + 5000 vs 9991), because the upstream
          returns all three independent buckets. Feeding the sum in as `total`
          would draw a meter that means nothing, so `total` stays null and the
          card shows the number alone.

       2. **`expiresAt` is null; the only credit deadline is a LOT.** Loomy has
          no per-grant dates (its `/points/records` carries balance,
          `dailyBalance` and `availableBalance`, nothing else), so the session
          expiry the pool records in `expire_at` is NOT a credit deadline, and
          passing it off as one (`9991 分 13 天后到期`) was reading as "these
          points are safe for two weeks" while the daily gift lapses today.
          The session date now lives only in `note` where it belongs.

          The one dated bucket is `daily_balance`, the daily gift: it is spent
          or lapses with the day. It becomes a lot dated today (see
          `loomyDailyResetDate`), which is what makes the card say "今天到期"
          and the 7-day total count those credits. When the gift is empty there
          is no lot at all and the card shows "未提供到期日" (see
          `DATE_OPTIONAL_SOURCES`), never the session date. */

    /* The day Loomy's daily gift lapses, in the zone the account is billed in.
       Expiries in this file are date-granular everywhere else, so the lot says
       "今天" for as long as the gift is still spendable today — it is the end
       of that day, not the start of the next one, that voids it.

       The upstream publishes no timestamp for this bucket, so the date is
       INFERRED from "daily". If Loomy turns out to reset on a rolling 24-hour
       window instead of at local midnight, this constant is the one line to
       change — and if it turns out to be rolling, the date has to come from
       upstream rather than being inferred at all. */
    const LOOMY_RESET_ZONE = 'Asia/Shanghai';
    function loomyDailyResetDate() {
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: LOOMY_RESET_ZONE,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).formatToParts(new Date());
        const pick = function (type) {
          for (let i = 0; i < parts.length; i += 1) {
            if (parts[i].type === type) return parts[i].value;
          }
          return null;
        };
        const year = pick('year');
        const month = pick('month');
        const day = pick('day');
        if (year !== null && month !== null && day !== null) return year + '-' + month + '-' + day;
      } catch (error) {
        /* No Intl/timeZone data: fall back to the page's own calendar, which is
           right whenever the user sits in the same zone as the account. */
      }
      return dateFromMs(Date.now());
    }

    async function syncLoomy() {
      const payload = await getJson('/plugins/dsh-connect-loomy-kit/state', 25000);
      if (payload === null || payload.ok !== true) return null;
      const body = payload.data;
      if (!body || typeof body !== 'object') return null;
      const rows = Array.isArray(body.accounts) ? body.accounts : [];
      const out = [];
      rows.forEach(function (row) {
        if (!row || typeof row !== 'object' || row.enabled === false) return;
        /* `available` is null for the first second or two after the gateway
           starts, before its first quota read lands (measured: null at t+2s,
           9991 at t+4s). Skipping those rows — the rule the other five sources
           use — made the account invisible exactly when a sync races a fresh
           start, which reads as "connector connected but no account".
           Emitting the row with `credits: null` instead keeps the identity on
           screen ("—" until the number arrives) and lets the next sync fill it
           in. The identity is trustworthy here, which is not true of a source
           whose rows only exist once a balance read succeeds. */
        const value = asNumber(row.available);
        const name = typeof row.name === 'string' ? row.name : '';
        const userid = typeof row.userid === 'string' ? row.userid : '';
        const masked = typeof row.loginid_masked === 'string' && row.loginid_masked !== ''
          ? row.loginid_masked
          : name;
        /* `expire_at` (epoch seconds) is the SESSION expiry and deliberately
           does not become `expiresAt`: see the header comment. It survives
           only inside `note` below, where it reads as what it is. */
        const daysLeft = asNumber(row.session_days_left);
        /* The note has to survive a language switch: `localeT` is the same
           binder every rendered label uses, and it falls back to the key when
           the locale has not been bound yet (first paint of a cold start). */
        const note = daysLeft !== null && daysLeft > 0
          ? localeT('loomySessionNote', { n: Math.max(1, Math.round(daysLeft)) })
          : localeT('loomySessionNoteExpired');
        /* The daily gift is the only bucket with a real deadline. It is capped
           by `available` so a torn read (daily bucket ahead of the total) can
           never make the batch bigger than the balance on screen. */
        const daily = asNumber(row.daily_balance);
        const dailyCredits = daily !== null && daily > 0
          ? (value === null ? daily : Math.min(daily, value))
          : 0;
        out.push({
          sourceKey: 'loomy:' + (userid || name || 'account'),
          service: 'Loomy',
          account: masked,
          plan: 'Loomy',
          credits: value,
          /* See the header comment: no honest denominator exists. */
          total: null,
          expiresAt: null,
          lots: dailyCredits > 0
            ? [{ credits: dailyCredits, expiresAt: loomyDailyResetDate() }]
            : [],
          note: note
        });
      });
      return out;
    }

    /* Which connectors the Host says are installed and switched on, and which
       of those actually mounted. `installed` and `enabled` are separate answers
       on purpose: a profile dependency that is installed but not selected has
       no Loader row at all, and reporting that as "not installed" is what made
       the panel offer "install" for a package already on disk.
       `map: null` means "the Host did not answer" — an older Host, a
       non-Desktop surface, or a failed read. That is NOT the same as "all off",
       so it falls back to trying every source exactly as before; hiding sources
       on an unknown answer would silently drop a user's accounts. */
    const INSTALL_ROUTE = '/plugins/dsh-connect-hub/install';
    const SWITCH_ROUTE = '/plugins/dsh-connect-hub/enable';
    const UPDATES_ROUTE = '/plugins/dsh-connect-hub/updates';
    const UPDATE_ROUTE = '/plugins/dsh-connect-hub/update';
    let sourceState = { known: false, map: null };
    let sourceStateAt = 0;
    /* Mounted surfaces that render the Host's connector states. A change made
       from one surface pushes the new snapshot to all of them, so the page does
       not keep showing the pre-change row until something else forces a
       re-render. */
    const subscribers = new Set();
    function publishSourceState(next) {
      subscribers.forEach(function (setState) {
        setState(next);
      });
    }
    const SOURCE_STATE_TTL_MS = 10 * 1000;

    function sourceAvailable(key) {
      const map = sourceState.map;
      if (!map) return true;
      const row = map.get(key);
      /* A connector the Host does not know about is simply absent from the
         list; treat it as unavailable only when the answer was authoritative. */
      return row ? row.available === true : false;
    }

    /* Which source an entry came from. `sourceKey` is `<source>:<...>`, and the
       prefix is the key the Host reports, so one split serves every source. */
    function sourceKeyOf(entry) {
      const key = entry && entry.sourceKey;
      if (typeof key !== 'string' || key === '') return null;
      const at = key.indexOf(':');
      return at === -1 ? key : key.slice(0, at);
    }

    /* Hide an entry whose connector is switched off or gone — but never a
       manual entry (no sourceKey), and never one from a source the Host does
       not report (that is an unknown, not a "no"). */
    function isEntryHidden(state, entry) {
      const map = state && state.map;
      if (!map) return false;
      const key = sourceKeyOf(entry);
      if (key === null) return false;
      const row = map.get(key);
      if (!row) return false;
      return row.available !== true;
    }

    function visibleEntries(state, entries) {
      return (entries || []).filter(function (entry) { return !isEntryHidden(state, entry); });
    }

    /* Load the Host's answer once per surface; re-read when the window comes
       back so a connector toggled in Settings shows up without a reload. */
    function useSourceState() {
      const state = React.useState(sourceState);
      const setState = state[1];
      /* Every mounted surface subscribes here, so a change made from one
         surface reaches the others. The setter is captured in the ref the
         change helper calls after an install or a switch. */
      React.useEffect(function () {
        subscribers.add(setState);
        return function () {
          subscribers.delete(setState);
        };
      }, []);
      React.useEffect(function () {
        let alive = true;
        function refresh() {
          loadSourceState().then(function (next) {
            if (alive) setState(next);
          });
        }
        refresh();
        function onVisible() {
          if (document.visibilityState && document.visibilityState !== 'visible') return;
          refresh();
        }
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('focus', onVisible);
        return function () {
          alive = false;
          document.removeEventListener('visibilitychange', onVisible);
          window.removeEventListener('focus', onVisible);
        };
      }, []);
      return state[0];
    }

    /* The display name each source writes onto its cards. Quick-add chips and
       the editor's datalist offer these, so a manual entry starts with the
       same spelling the sync would produce. */
    const SOURCE_SERVICE = {
      loomy: 'Loomy',
      trae: 'Trae',
      workbuddy: 'WorkBuddy',
      meoo: 'Meoo 秒悟',
      madao: '华为云码道',
      qoder: 'Qoder'
    };

    /* Read the Host's connector states. Cheap (the Loader is read in memory),
       cached briefly so the pill and the page do not both hammer it. */
    async function loadSourceState() {
      const now = Date.now();
      if (sourceState.map && now - sourceStateAt < SOURCE_STATE_TTL_MS) return sourceState;
      const data = await getJson('/plugins/dsh-connect-hub/connectors', 5000);
      if (!data || data.known !== true || !Array.isArray(data.connectors)) {
        sourceState = { known: false, map: null };
        sourceStateAt = now;
        return sourceState;
      }
      const map = new Map();
      data.connectors.forEach(function (row) {
        if (row && typeof row.key === 'string') map.set(row.key, row);
      });
      sourceState = { known: true, map: map };
      sourceStateAt = now;
      return sourceState;
    }

    /* What each source is, for the source list. Kept beside SOURCE_SERVICE so
       the panel can name a connector it has never synced with. */
    const SOURCE_INFO = {
      /* The kit is local-only for now, so it has no upstream repo to link to.
         `repo: null` is the shape the card already handles for a source with
         no public home. */
      loomy: { service: 'Loomy', repo: null },
      trae: { service: 'Trae', repo: 'https://github.com/dingminhua/dsh-connect-trae' },
      workbuddy: { service: 'WorkBuddy', repo: 'https://github.com/dingminhua/dsh-connect-workbuddy' },
      meoo: { service: 'Meoo 秒悟', repo: 'https://github.com/xinstart-1/dsh-connect-meoo' },
      madao: { service: '华为云码道', repo: 'https://github.com/KaenFelix/dsh-connect-madao' },
      qoder: { service: 'Qoder', repo: 'https://github.com/dingminhua/dsh-connect-qoder' }
    };

    /* Ask the Host to change one connector. The Host owns the package names;
       this only ever sends a key, so a mistake here cannot install or enable
       anything outside the five known connectors.

       `route` is the install route or the enable route; an enable is a profile
       selection and returns in well under a second, while an install runs pnpm
       and gets the long bound. */
    async function changeSource(route, key, timeoutMs, extra) {
      const controller = new AbortController();
      const timer = window.setTimeout(function () { controller.abort(); }, timeoutMs);
      try {
        const response = await fetch(route, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(Object.assign({ key: key }, extra || {}))
        });
        if (!response.ok) return { ok: false, state: 'failed', code: 'http-' + response.status };
        return await response.json();
      } catch (error) {
        return { ok: false, state: 'failed', code: error && error.name === 'AbortError' ? 'timeout' : 'network' };
      } finally {
        window.clearTimeout(timer);
      }
    }

    function installSource(key) {
      return changeSource(INSTALL_ROUTE, key, 120000);
    }

    /* Switch an installed connector on or off. Neither direction touches
       packages, so both are safe to retry and need no progress wording beyond
       "开启中…" / "关闭中…". */
    function enableSource(key, enabled) {
      return changeSource(SWITCH_ROUTE, key, 30000, { enabled: enabled });
    }

    /* ---- updates ----
 
       The Host answers which installed connectors have a newer published
       version; a package it has not checked yet comes back as `checking` and
       the answer is asked for again a moment later. The page never runs pnpm
       itself and never guesses a version: everything shown here comes from the
       Host's own `listVersions` answer. */

    const UPDATES_CACHE_MS = 5 * 60 * 1000;
    const UPDATES_POLL_MS = 2500;
    const UPDATES_POLLS_MAX = 24;
    let updatesCache = { at: 0, value: null };
    let updatesRun = null;

    /** One Host answer as `{ supported, map, checking }`, or no map at all. */
    function readUpdatesDocument(data) {
      if (!data || data.supported !== true || !Array.isArray(data.connectors)) {
        return { supported: false, map: null, checking: [] };
      }
      const map = new Map();
      data.connectors.forEach(function (row) {
        if (row && typeof row.key === 'string') map.set(row.key, row);
      });
      return {
        supported: true,
        map: map,
        checking: Array.isArray(data.checking) ? data.checking : []
      };
    }

    /**
     * Read the Host's update inventory.
     *
     * An answer that is still collecting checks is not cached: the page polls
     * it, and caching it would poll a stale "checking" forever. A finished
     * answer is kept briefly so opening the panel twice does not re-run pnpm
     * version lookups.
     */
    function loadUpdates(force) {
      const now = Date.now();
      if (!force && updatesCache.value !== null && now - updatesCache.at < UPDATES_CACHE_MS) {
        return Promise.resolve(updatesCache.value);
      }
      /* A forced read (right after an update) must not reuse a request that
         was already in flight, or the card would keep offering the version
         that just landed; wait for that request and ask again. */
      if (updatesRun !== null) {
        return force ? updatesRun.then(function () { return loadUpdates(true); }) : updatesRun;
      }
      updatesRun = (async function () {
        const controller = new AbortController();
        const timer = window.setTimeout(function () { controller.abort(); }, 15000);
        try {
          const response = await fetch(UPDATES_ROUTE, {
            signal: controller.signal,
            headers: { accept: 'application/json' }
          });
          if (!response.ok) return { supported: false, map: null, checking: [] };
          const value = readUpdatesDocument(await response.json());
          if (value.supported && value.checking.length === 0) {
            updatesCache = { at: Date.now(), value: value };
          }
          return value;
        } catch (error) {
          /* A Host that cannot answer is "no update button", not an error the
             panel should shout about. */
          return { supported: false, map: null, checking: [] };
        } finally {
          window.clearTimeout(timer);
          updatesRun = null;
        }
      })();
      return updatesRun;
    }

    /* Which registry a target comes from, in words the step line can use. The
       official npm registry is the default the manager falls back to, so it
       reads as "默认安装源" just like the Plugins page's own update dialog. */
    function registryLabel(registry, t) {
      if (typeof registry !== 'string' || registry === '') return t('updateSourceDefault');
      try {
        const host = new URL(registry).host;
        if (host === 'registry.npmjs.org') return t('updateSourceDefault');
        return host;
      } catch (error) {
        return t('updateSourceDefault');
      }
    }

    /**
     * Run one update and hand every streamed line to `onEvent`.
     *
     * The Host answers `application/x-ndjson`: a `step` line per step it
     * announces, then one `result`. Resolves with the result line, or with a
     * synthetic failure when the transport itself broke.
     */
    async function streamUpdate(key, onEvent) {
      const controller = new AbortController();
      /* pnpm can be slow, but five minutes is a bound, not a promise: the
         dialog stays open and the Host keeps working if this fires. */
      const timer = window.setTimeout(function () { controller.abort(); }, 5 * 60 * 1000);
      let final = null;
      try {
        const response = await fetch(UPDATE_ROUTE, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'content-type': 'application/json',
            accept: 'application/x-ndjson'
          },
          body: JSON.stringify({ key: key })
        });
        /* A refusal is plain JSON, not a stream: "already up to date" and
           "not updatable" arrive with status 200 and no step lines, so they
           must be read as a document instead of waiting for an answer line. */
        const kind = response.headers.get('content-type') || '';
        if (kind.indexOf('application/x-ndjson') < 0
          || !response.body || typeof response.body.getReader !== 'function') {
          let refusal = null;
          try {
            refusal = await response.json();
          } catch (error) {
            refusal = null;
          }
          return Object.assign({ type: 'result', ok: false }, refusal || {}, {
            code: refusal && typeof refusal.code === 'string'
              ? refusal.code
              : 'http-' + response.status
          });
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        const handle = function (line) {
          if (line === '') return;
          let event;
          try {
            event = JSON.parse(line);
          } catch (error) {
            return;
          }
          if (!event || typeof event !== 'object') return;
          if (event.type === 'result') final = event;
          onEvent(event);
        };
        for (;;) {
          const chunk = await reader.read();
          if (chunk.done) break;
          buffer += decoder.decode(chunk.value, { stream: true });
          let at;
          while ((at = buffer.indexOf('\n')) !== -1) {
            handle(buffer.slice(0, at).trim());
            buffer = buffer.slice(at + 1);
          }
        }
        if (buffer.trim() !== '') handle(buffer.trim());
        return final || { type: 'result', ok: false, code: 'no-answer' };
      } catch (error) {
        return {
          type: 'result',
          ok: false,
          code: error && error.name === 'AbortError' ? 'timeout' : 'network'
        };
      } finally {
        window.clearTimeout(timer);
      }
    }

    const SYNC_SOURCES = [
      { key: 'loomy', labelKey: 'sourceLoomy', load: syncLoomy },
      { key: 'trae', labelKey: 'sourceTrae', load: syncTrae },
      { key: 'workbuddy', labelKey: 'sourceWorkBuddy', load: syncWorkBuddy },
      { key: 'meoo', labelKey: 'sourceMeoo', load: syncMeoo },
      { key: 'madao', labelKey: 'sourceMadao', load: syncMadao },
      { key: 'qoder', labelKey: 'sourceQoder', load: syncQoder }
    ];

    /* Read every connector once and merge the result into the shared store.
       Both the page and the composer pill call this, and the in-flight flag
       keeps two visible surfaces from syncing over each other. */
    async function syncNow(t) {
      if (syncState.running) return { skipped: true, tone: null, text: null };
      syncState.running = true;
      try {
        /* Ask the Host first: a connector the user switched off (or never
           installed) must not be probed, and must not be reported as "did not
           respond" either — that sentence is what a broken source deserves,
           not a deliberate switch. */
        const known = await loadSourceState();
        const active = SYNC_SOURCES.filter(function (source) {
          return sourceAvailable(source.key);
        });
        const skipped = known.known
          ? SYNC_SOURCES.filter(function (source) { return !sourceAvailable(source.key); })
          : [];
        if (known.known && active.length === 0) {
          return { tone: 'warn', text: t('syncAllOff', { sources: skipped.map(function (source) { return t(source.labelKey); }).join(t('listSep')) }) };
        }
        const results = await Promise.all(active.map(async function (source) {
          try {
            const entries = await source.load();
            return { key: source.key, entries: entries };
          } catch (error) {
            return { key: source.key, entries: null };
          }
        }));
        const found = [];
        /* Responded, but with no usable rows. That is the signed-out case, and
           it needs its own sentence: counting it as success leaves the user
           wondering where their account went, while counting it as failure
           claims the connector is broken when it is merely logged out. */
        const idle = [];
        const failed = [];
        const imported = [];
        results.forEach(function (result) {
          const label = t((SYNC_SOURCES.find(function (item) { return item.key === result.key; }) || {}).labelKey || result.key);
          if (result.entries === null) {
            failed.push(label);
            return;
          }
          if (result.entries.length === 0) {
            idle.push(label);
            return;
          }
          found.push(label);
          imported.push.apply(imported, result.entries);
        });
        const unique = new Map();
        imported.forEach(function (entry) {
          if (entry && entry.sourceKey && !unique.has(entry.sourceKey)) unique.set(entry.sourceKey, entry);
        });
        const items = Array.from(unique.values());
        const idleText = idle.length > 0 ? ' ' + t('syncSourceIdle', { sources: idle.join(t('listSep')) }) : '';
        if (items.length === 0) {
          if (found.length > 0) {
            return { tone: 'warn', text: t('syncNoAccounts') + idleText };
          }
          return {
            tone: failed.length > 0 ? 'warn' : 'warn',
            text: t('syncNone') + idleText
          };
        }
        const now = Date.now();
        const merged = mergeImported(storeSnapshot().entries, items, now);
        storeWrite({ entries: pruneStale(merged.entries, items), lastSyncedAt: now });
        const detail = t('syncDoneDetail', { n: items.length, added: merged.added, updated: merged.updated });
        const failureText = failed.length > 0 ? ' ' + t('syncSomeFailed', { sources: failed.join(t('listSep')) }) : '';
        return { tone: failed.length > 0 ? 'warn' : 'ok', text: detail + idleText + failureText };
      } catch (error) {
        return { tone: 'error', text: t('syncFailed') };
      } finally {
        syncState.running = false;
      }
    }

    const ICON_STYLE = {
      display: 'inline-block',
      verticalAlign: 'middle',
      flex: '0 0 auto'
    };

    function Svg(props) {
      return h('svg', {
        width: props.size || 16,
        height: props.size || 16,
        viewBox: props.viewBox || '0 0 20 20',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: props.strokeWidth || 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        className: props.className,
        style: Object.assign({}, ICON_STYLE, props.style)
      }, props.children);
    }

    /* The connector-hub mark: one centre that platforms report into, four
       around it. This replaced a radar sweep when the panel stopped being a
       credit radar and became the place connectors are managed.
 
       Spokes run between the circles' edges rather than under them, so the
       glyph stays open at 14–16px, where a full line through an unfilled node
       would read as a blob. */
    function IconRadar(props) {
      return h(Svg, { size: props.size || 16, className: props.className }, [
        h('path', { key: 's1', d: 'M5.5 5.5L7.9 7.9' }),
        h('path', { key: 's2', d: 'M14.5 5.5L12.1 7.9' }),
        h('path', { key: 's3', d: 'M5.5 14.5L7.9 12.1' }),
        h('path', { key: 's4', d: 'M14.5 14.5L12.1 12.1' }),
        h('circle', { key: 'n1', cx: 4.4, cy: 4.4, r: 1.7 }),
        h('circle', { key: 'n2', cx: 15.6, cy: 4.4, r: 1.7 }),
        h('circle', { key: 'n3', cx: 4.4, cy: 15.6, r: 1.7 }),
        h('circle', { key: 'n4', cx: 15.6, cy: 15.6, r: 1.7 }),
        h('circle', { key: 'hub', cx: 10, cy: 10, r: 3.1, fill: 'currentColor', stroke: 'none' })
      ]);
    }

    function IconSync(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M4.2 8.2A6 6 0 0 1 15 5.9' }),
        h('path', { key: 'b', d: 'M15.1 3.2v2.9h-2.9' }),
        h('path', { key: 'c', d: 'M15.8 11.8A6 6 0 0 1 5 14.1' }),
        h('path', { key: 'd', d: 'M4.9 16.8v-2.9h2.9' })
      ]);
    }

    function IconDownload(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M10 3.4v8.4' }),
        h('path', { key: 'b', d: 'M6.2 8.2L10 12l3.8-3.8' }),
        h('path', { key: 'c', d: 'M4.2 15.4h11.6' })
      ]);
    }

    /* Upload is the mirror of the download glyph, so the two read as one
       pair of actions rather than two unrelated buttons. */
    function IconUpload(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M10 12.4V4' }),
        h('path', { key: 'b', d: 'M6.2 7.8L10 4l3.8 3.8' }),
        h('path', { key: 'c', d: 'M4.2 15.4h11.6' })
      ]);
    }

    function IconPlus(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M10 4.2v11.6' }),
        h('path', { key: 'b', d: 'M4.2 10h11.6' })
      ]);
    }

    /* Power glyph: the switch-on action, as opposed to the "+" that adds a
       package. */
    function IconPower(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M10 3.4v6.2' }),
        h('path', { key: 'b', d: 'M5.6 5.9a6 6 0 1 0 8.8 0' })
      ]);
    }

    function IconSearch(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('circle', { key: 'a', cx: 8.6, cy: 8.6, r: 4.7 }),
        h('path', { key: 'b', d: 'M12.2 12.2l4.1 4.1' })
      ]);
    }

    function IconCalendar(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('rect', { key: 'a', x: 3.1, y: 4.6, width: 13.8, height: 11.6, rx: 2.4 }),
        h('path', { key: 'b', d: 'M3.4 8h13.2' }),
        h('path', { key: 'c', d: 'M6.8 3.2v3' }),
        h('path', { key: 'd', d: 'M13.2 3.2v3' })
      ]);
    }

    function IconWallet(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('rect', { key: 'a', x: 2.7, y: 5, width: 14.6, height: 10.4, rx: 2.3 }),
        h('path', { key: 'b', d: 'M2.9 8.2h14.2' }),
        h('circle', { key: 'c', cx: 14.2, cy: 12.1, r: 1.1, fill: 'currentColor', stroke: 'none' })
      ]);
    }

    function IconArrowLeft(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M16 10H4' }),
        h('path', { key: 'b', d: 'M8.4 5.4L3.8 10l4.6 4.6' })
      ]);
    }

    function IconSpark(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M10 2.8l1.5 5.1 5.1 1.5-5.1 1.5-1.5 5.1-1.5-5.1-5.1-1.5 5.1-1.5z' })
      ]);
    }

    function IconX(props) {
      return h(Svg, { size: props.size || 16 }, [
        h('path', { key: 'a', d: 'M5.2 5.2l9.6 9.6' }),
        h('path', { key: 'b', d: 'M14.8 5.2l-9.6 9.6' })
      ]);
    }

    function IconChevron(props) {
      return h(Svg, { size: props.size || 12, className: props.className }, [
        h('path', { key: 'a', d: 'M5.6 8.2L10 12.4l4.4-4.2' })
      ]);
    }

    function IconCheck(props) {
      return h(Svg, { size: props.size || 12, strokeWidth: 2 }, [
        h('path', { key: 'a', d: 'M4.4 10.4l3.6 3.4 7.6-7.6' })
      ]);
    }

    function Spinner() {
      return h('span', { className: 'cr-spin', 'aria-hidden': 'true' });
    }

    function RadarIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 16;
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 20 20',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
        style: { display: 'block', opacity: props.active ? 1 : 0.82 }
      }, [
        h('path', { key: 's1', d: 'M5.5 5.5L7.9 7.9', stroke: 'currentColor', strokeWidth: 1.25 }),
        h('path', { key: 's2', d: 'M14.5 5.5L12.1 7.9', stroke: 'currentColor', strokeWidth: 1.25 }),
        h('path', { key: 's3', d: 'M5.5 14.5L7.9 12.1', stroke: 'currentColor', strokeWidth: 1.25 }),
        h('path', { key: 's4', d: 'M14.5 14.5L12.1 12.1', stroke: 'currentColor', strokeWidth: 1.25 }),
        h('circle', { key: 'n1', cx: 4.4, cy: 4.4, r: 1.7, stroke: 'currentColor', strokeWidth: 1.25 }),
        h('circle', { key: 'n2', cx: 15.6, cy: 4.4, r: 1.7, stroke: 'currentColor', strokeWidth: 1.25 }),
        h('circle', { key: 'n3', cx: 4.4, cy: 15.6, r: 1.7, stroke: 'currentColor', strokeWidth: 1.25 }),
        h('circle', { key: 'n4', cx: 15.6, cy: 15.6, r: 1.7, stroke: 'currentColor', strokeWidth: 1.25 }),
        h('circle', { key: 'hub', cx: 10, cy: 10, r: 3.1, fill: 'currentColor', stroke: 'none' })
      ]);
    }

    /* One shared snapshot of the stored subscriptions. The page and the
       composer pill both read it, so a sync started from either one updates
       the other immediately (the `storage` event never fires in this tab). */
    let storeCache = null;
    const storeListeners = new Set();
    const syncState = { running: false };

    function storeSnapshot() {
      if (storeCache === null) storeCache = readStore();
      return storeCache;
    }

    function storeWrite(next) {
      storeCache = next;
      writeStore(next);
      storeListeners.forEach(function (listener) { listener(next); });
    }

    function storeUpdate(updater) {
      const current = storeSnapshot();
      storeWrite(typeof updater === 'function' ? updater(current) : updater);
    }

    function useStore() {
      const state = React.useState(storeSnapshot);
      React.useEffect(function () {
        function onChange(next) {
          state[1](next);
        }
        storeListeners.add(onChange);
        function onStorage(event) {
          if (event.key !== STORAGE_KEY) return;
          storeCache = readStore();
          onChange(storeCache);
        }
        window.addEventListener('storage', onStorage);
        return function () {
          storeListeners.delete(onChange);
          window.removeEventListener('storage', onStorage);
        };
      }, []);
      return [state[0], storeUpdate];
    }

    function Stat(props) {
      return h('div', { className: 'cr-stat cr-tone-' + (props.tone || 'brand') },
        h('div', { className: 'cr-stat-label' },
          h('i', { className: 'cr-stat-dot', 'aria-hidden': 'true' }),
          props.label
        ),
        h('div', { className: 'cr-stat-value' }, props.value),
        h('div', { className: 'cr-stat-note' }, props.note)
      );
    }

    /* Is this connector one the panel cannot talk to right now? A source with
       no Host answer is "unknown", never "off": hiding on an unknown would drop
       a user's accounts, so that case stays usable. */
    function connectorStateOf(states, key) {
      const row = states && states.map ? states.map.get(key) : null;
      return {
        known: !!(states && states.map),
        row: row,
        installed: row ? row.installed === true : false,
        enabled: row ? row.enabled === true : false,
        available: row ? row.available === true : false,
        version: row && typeof row.version === 'string' ? row.version : null
      };
    }

    /* A connector the panel has nothing to show yet.
 
       This is the whole replacement for the old "supported connectors" section:
       a connector that is not installed, or is installed but switched off, gets
       a card of its own in the same grid as the credit cards. One action per
       state, and the action never claims to install something already on disk:
 
         - not installed  → 安装 (adds the package and selects it);
         - installed, off → 启用 (selects the existing bundle, no pnpm run);
         - on but failed  → 重试启动 (re-selects and reloads its rows).
 
       The last two also offer 禁用 once they are running, which is the switch
       the Plugins page has and this panel previously could not reach. */
    function ConnectorCard(props) {
      const t = props.t;
      const key = props.item.key;
      const info = SOURCE_INFO[key] || { service: key, repo: null };
      const state = props.state;
      /* Busy is per card: this connector's own change in flight. Another
         card's install must not disable this one, so there is no shared
         "something is running" flag here. */
      const busy = props.busy === true;
      const outcome = props.outcomeKey === key ? props.outcome : null;
      const installed = state.installed;
      const enabled = state.enabled;
      const available = state.available;
      /* The Host's answer about a newer published version, when there is one.
         A `link:` copy has none, and a Host without the update API reports
         nothing, so the button simply does not appear there. */
      const update = props.update || null;
      const canUpdate = installed === true
        && !!update
        && update.available === true
        && typeof update.latestVersion === 'string';
      /* The inventory row carries the installed version even when there is no
         newer one, so the card keeps naming what is on disk after an update
         instead of dropping the version with the update offer. */
      const installedVersion = installed
        ? (update && typeof update.installedVersion === 'string'
          ? update.installedVersion
          : (typeof state.version === 'string' ? state.version : null))
        : null;

      let badge;
      let tone;
      if (available) {
        badge = t('sourceReady');
        tone = 'ok';
      } else if (installed && enabled) {
        /* Installed and switched on, but its fiber never reached ACTIVE: it
           failed to start, so the honest thing is to say so. */
        badge = t('sourceFailed');
        tone = 'error';
      } else if (installed) {
        badge = t('sourceOff');
        tone = 'idle';
      } else {
        badge = t('sourceAbsent');
        tone = 'idle';
      }

      let action;
      if (!installed) {
        action = h('button', {
          type: 'button',
          className: 'cr-btn cr-btn-primary cr-src-btn',
          onClick: function () { props.onInstall(key); },
          disabled: busy
        }, busy ? h(Spinner) : h(IconPlus, { size: 13 }), t(busy ? 'sourceInstalling' : 'sourceInstall'));
      } else if (available) {
        action = h('button', {
          type: 'button',
          className: 'cr-btn cr-btn-ghost cr-src-btn',
          onClick: function () { props.onEnable(key, false); },
          disabled: busy,
          title: t('sourceDisableHint', { service: info.service })
        }, busy ? h(Spinner) : h(IconPower, { size: 13 }), t('sourceDisable'));
      } else {
        action = h('button', {
          type: 'button',
          /* On but broken is a retry, not a switch: keep it quiet. */
          className: 'cr-btn cr-src-btn ' + (enabled ? 'cr-btn-ghost' : 'cr-btn-primary'),
          onClick: function () { props.onEnable(key, true); },
          disabled: busy
        }, busy ? h(Spinner) : h(IconPower, { size: 13 }),
          t(busy ? 'sourceEnabling' : enabled ? 'sourceRetryStart' : 'sourceEnable'));
      }

      return h('article', { className: 'cr-card cr-card-conn cr-tone-' + (tone === 'ok' ? 'brand' : tone) },
        h('div', { className: 'cr-card-top' },
          h('div', { className: 'cr-ident' },
            h(BrandTile, { service: info.service, sourceKey: key }),
            h('div', { className: 'cr-ident-text' },
              h('div', { className: 'cr-service' }, info.service),
              h('div', { className: 'cr-account' },
                info.repo ? h('a', {
                  className: 'cr-src-repo',
                  href: info.repo,
                  target: '_blank',
                  rel: 'noreferrer noopener',
                  title: info.repo
                }, info.repo.replace(/^https:\/\/github\.com\//, '')) : null)
            )
          ),
          h('span', { className: 'cr-badge' }, badge)
        ),
        h('div', { className: 'cr-conn-body' },
          outcome
            ? h('div', { className: 'cr-src-outcome cr-src-outcome-' + (outcome.ok ? 'ok' : 'error'), role: 'status' },
                t(sourceOutcomeKey(outcome, props.outcomeKind), { package: outcome.package || '', code: outcome.code || '', version: outcome.version || '' }))
            : h('p', { className: 'cr-conn-hint' }, t(
                !installed ? 'connAbsentHint'
                  : available ? 'connIdleHint'
                    : enabled ? 'connFailedHint' : 'connInstalledHint',
                { service: info.service }))
        ),
        h('div', { className: 'cr-card-foot' },
          h('span', { className: 'cr-origin' },
            h('i', { className: 'cr-origin-dot', 'aria-hidden': 'true' }),
            t(!installed ? 'connAbsentOrigin' : available ? 'connIdleOrigin' : 'connInstalledOrigin'),
            installedVersion === null ? null : h('span', { className: 'cr-origin-ver' }, ' · v' + installedVersion)),
          h('div', { className: 'cr-conn-action' },
            canUpdate ? h('button', {
              type: 'button',
              className: 'cr-btn cr-src-btn cr-update-btn',
              onClick: function () { props.onUpdate(key); },
              disabled: busy,
              title: t('updateHint', { version: update.latestVersion })
            },
              h(IconDownload, { size: 12 }),
              t('update'),
              h('span', { className: 'cr-update-ver' }, 'v' + update.latestVersion)
            ) : null,
            action)
        )
      );
    }

    /* Map a connector change outcome to the sentence that explains it.
       `kind` only picks the success wording; every failure sentence is shared. */
    function sourceOutcomeKey(outcome, kind) {
      if (!outcome) return kind === 'enable' ? 'sourceEnabled' : kind === 'disable' ? 'sourceDisabled' : 'sourceInstalled';
      if (outcome.ok) return kind === 'enable' ? 'sourceEnabled' : kind === 'disable' ? 'sourceDisabled' : 'sourceInstalled';
      if (outcome.state === 'restart-required') return 'sourceRestart';
      if (outcome.state === 'unavailable' || outcome.code === 'management-required') return 'sourceNoManager';
      if (outcome.code === 'unknown-connector') return 'sourceUnknown';
      if (outcome.code === 'incompatible-version') return 'sourceIncompatible';
      if (outcome.code === 'timeout' || outcome.code === 'network') return 'sourceNetwork';
      if (outcome.code === 'already-installed') return 'sourceAlreadyOn';
      return 'sourceInstallFailed';
    }

    function EmptyState(props) {
      /* Read-only: the only way in is a connector. Offering "add" here would
         reintroduce a second, hand-maintained source of truth that no sync
         ever refreshes. */
      return h('section', { className: 'cr-empty' },
        h('div', { className: 'cr-empty-icon' }, h(IconRadar, { size: 27 })),
        h('h2', null, props.t('emptyTitle')),
        h('p', null, props.t('emptyDesc')),
        h('div', { className: 'cr-empty-actions' },
          h('button', {
            type: 'button',
            className: 'cr-btn cr-btn-primary',
            onClick: props.onSync,
            disabled: props.syncBusy
          }, props.syncBusy ? h(Spinner) : h(IconSync, { size: 15 }), props.t(props.syncBusy ? 'syncing' : 'sync'))
        )
      );
    }

    function HeroSetup(props) {
      return h('section', { className: 'cr-hero cr-hero-setup' },
        h('div', { className: 'cr-hero-copy' },
          h('div', { className: 'cr-hero-kicker' }, h(IconSpark, { size: 13 }), props.t('nextStep')),
          h('h2', { className: 'cr-hero-name' }, props.title),
          h('p', { className: 'cr-hero-desc' }, props.desc),
          h('div', { className: 'cr-hero-actions' },
            h('button', {
              type: 'button',
              className: 'cr-btn cr-btn-primary',
              onClick: props.onSync,
              disabled: props.syncBusy
            }, props.syncBusy ? h(Spinner) : h(IconSync, { size: 15 }), props.t(props.syncBusy ? 'syncing' : 'sync'))
          )
        ),
        h('div', { className: 'cr-hero-art-wrap' }, h(IconRadar, { size: 118, className: 'cr-hero-art' }))
      );
    }

    function PriorityHero(props) {
      const t = props.t;
      const active = props.active;
      if (active) {
        const due = dueOf(active);
        const days = daysUntil(due);
        const urgent = urgentLotOf(active);
        const tone = days === null ? 'brand' : days <= 1 ? 'error' : days <= 7 ? 'warn' : 'brand';
        const account = [active.account, active.plan].filter(Boolean).join(' · ');
        /* A dated batch is the actionable thing, so it outranks the free-form note:
           Loomy's note is about the SIGN-IN deadline, and putting that sentence
           here while the chips count down to today read as two different
           deadlines in one card. The note still renders on the card below. */
        const description = urgent
          ? t('heroActiveDescLot', { credits: formatNum(urgent.credits), date: formatDate(urgent.expiresAt) })
          : (active.note || t('heroActiveDesc', { credits: formatNum(active.credits), date: formatDate(due) }));
        return h('section', { className: 'cr-hero cr-hero-active cr-tone-' + tone },
          h('div', { className: 'cr-hero-copy' },
            h('div', { className: 'cr-hero-kicker' }, h(IconSpark, { size: 13 }), t('heroUseFirst')),
            h('div', { className: 'cr-hero-name-row' },
              h('h2', { className: 'cr-hero-name' }, active.service),
              account ? h('span', { className: 'cr-hero-account-inline' }, account) : null
            ),
            h('p', { className: 'cr-hero-desc' }, description),
            h('div', { className: 'cr-hero-chips' },
              h('span', { className: 'cr-chip' }, h(IconWallet, { size: 12 }), formatNum(active.credits) + ' ' + t('creditsUnit')),
              h('span', { className: 'cr-chip' }, h(IconCalendar, { size: 12 }), formatDate(due)),
              h('span', { className: 'cr-chip cr-chip-tone' }, daysText(days, t))
            )
          ),
          h('div', { className: 'cr-hero-side' },
            h('div', { className: 'cr-count' }, h('b', null, days === null ? '—' : String(days)), h('span', null, t('daysUnit'))),
            h('div', { className: 'cr-count-note' }, days === 0 ? t('today') : t('untilExpiry'))
          )
        );
      }
      if (props.draft) {
        return h(HeroSetup, {
          t: t,
          title: t('heroDraftTitle'),
          desc: t('heroDraftDesc', { name: props.draft.service }),
          onSync: props.onSync,
          syncBusy: props.syncBusy
        });
      }
      if (props.expired) {
        return h(HeroSetup, {
          t: t,
          title: t('heroExpiredTitle'),
          desc: t('heroExpiredDesc', { name: props.expired.service }),
          onSync: props.onSync,
          syncBusy: props.syncBusy
        });
      }
      if (props.empty) {
        return h(HeroSetup, {
          t: t,
          title: t('heroEmptyCreditTitle'),
          desc: t('heroEmptyCreditDesc', { name: props.empty.service }),
          onSync: props.onSync,
          syncBusy: props.syncBusy
        });
      }
      return null;
    }

    function SubscriptionCard(props) {
      const entry = props.entry;
      const t = props.t;
      const status = statusOf(entry);
      const tone = toneOfStatus(status);
      const due = dueOf(entry);
      const urgent = urgentLotOf(entry);
      const days = daysUntil(due);
      const account = [entry.account, entry.plan].filter(Boolean).join(' · ') || t('noAccount');
      const credits = asNumber(entry.credits);
      const total = asNumber(entry.total);
      const pct = total !== null && total > 0 && credits !== null ? Math.max(0, Math.min(100, (credits / total) * 100)) : null;
      return h('article', {
        className: 'cr-card cr-tone-' + tone,
        style: { animationDelay: Math.min(props.index || 0, 8) * 35 + 'ms' }
      },
        h('div', { className: 'cr-card-top' },
          h('div', { className: 'cr-ident' },
            h(BrandTile, { service: entry.service, sourceKey: sourceKeyOf(entry) }),
            h('div', { className: 'cr-ident-text' },
              h('div', { className: 'cr-service' }, entry.service),
              h('div', { className: 'cr-account', title: account }, account)
            )
          ),
          h('span', { className: 'cr-badge' }, badgeText(entry, t))
        ),
        h('div', { className: 'cr-amount' },
          h('b', null, credits === null ? '—' : formatNum(credits)),
          h('span', null, t('creditsUnit')),
          total !== null && total > 0 ? h('em', null, '/ ' + formatNum(total)) : null
        ),
        pct !== null ? h('div', { className: 'cr-meter', 'aria-hidden': 'true' },
          h('i', { style: { width: pct + '%' } })
        ) : null,
        h('div', { className: 'cr-meta' },
          h(IconCalendar, { size: 13 }),
          h('span', null, due ? formatDate(due) : t('noExpiry')),
          days !== null ? h('i', { className: 'cr-sep' }, '·') : null,
          days !== null ? h('span', { className: 'cr-days' }, daysText(days, t)) : null
        ),
        urgent ? h('p', { className: 'cr-lot-note' }, lotNoteText(urgent, t)) : null,
        entry.note ? h('p', { className: 'cr-note' }, entry.note) : null,
        h('div', { className: 'cr-card-foot' },
          h('span', { className: 'cr-origin' }, h('i', { className: 'cr-origin-dot', 'aria-hidden': 'true' }),
            entry.sourceKey ? t('synced') : t('legacyManual')),
          /* The connector's own actions, on one card per service: update when
             the Host reports a newer published version, and the off switch the
             Plugins page also has. Both belong to the connector, not to this
             account card — the card disappears and comes back with the
             connector, and the stored record is never deleted. */
          props.toggle ? h('div', { className: 'cr-card-actions' },
            props.toggle.update && props.toggle.update.available === true
              && typeof props.toggle.update.latestVersion === 'string' ? h('button', {
                type: 'button',
                className: 'cr-btn cr-src-btn cr-update-btn cr-card-switch',
                onClick: function () { props.toggle.onUpdate(props.toggle.key); },
                disabled: props.toggle.busy,
                title: props.t('updateHint', { version: props.toggle.update.latestVersion })
              },
                h(IconDownload, { size: 12 }),
                props.t('update'),
                h('span', { className: 'cr-update-ver' }, 'v' + props.toggle.update.latestVersion)
              ) : null,
            h('button', {
              type: 'button',
              className: 'cr-btn cr-btn-ghost cr-src-btn cr-card-switch',
              onClick: function () { props.toggle.onToggle(props.toggle.key, false); },
              disabled: props.toggle.busy,
              title: props.t('sourceDisableHint', { service: entry.service })
            }, props.toggle.busy ? h(Spinner) : h(IconPower, { size: 12 }), props.t('sourceDisable'))
          ) : null
        )
      );
    }

    /* ---------------------------------------------------------------
       Composer pill: a compact credit summary that lives next to the
       composer, with a popup for the urgent subscriptions. Both surfaces
       read the shared store, so a sync from either one updates both.
       --------------------------------------------------------------- */
    const POP_ROWS = 40;

    /* Everything usable first, drafts last: the popup scrolls rather than
       hiding subscriptions behind a "more" line. */
    function popupRows(entries) {
      const sorted = sortEntries(entries);
      const real = sorted.filter(function (entry) { return statusOf(entry) !== 'draft'; });
      const drafts = sorted.filter(function (entry) { return statusOf(entry) === 'draft'; });
      return { rows: real.concat(drafts).slice(0, POP_ROWS) };
    }

    function CreditPill(props) {
      const t = props.t;
      const storeState = useStore();
      const store = storeState[0];
      const sourceInfo = useSourceState();
      const autoState = useAutoSettings();
      const auto = autoState[0];
      const setAuto = autoState[1];
      const [open, setOpen] = React.useState(false);
      const [busy, setBusy] = React.useState(false);
      const [place, setPlace] = React.useState(null);
      const [scrolled, setScrolled] = React.useState(false);
      const [autoMenu, setAutoMenu] = React.useState(false);
      const [menuMax, setMenuMax] = React.useState(0);
      const [, tick] = React.useState(0);
      const btnRef = React.useRef(null);
      const popRef = React.useRef(null);

      const entries = visibleEntries(sourceInfo, store.entries);
      const sorted = sortEntries(entries);
      const usable = sorted.filter(function (entry) { return isUsable(statusOf(entry)); });
      const totalCredits = usable.reduce(function (sum, entry) {
        const value = asNumber(entry.credits);
        return sum + (value === null ? 0 : value);
      }, 0);
      const soonEntries = sorted.filter(function (entry) {
        return statusOf(entry) === 'warn';
      });
      const expiredCount = sorted.filter(function (entry) {
        return statusOf(entry) === 'expired';
      }).length;
      const summary = popupRows(entries);

      React.useEffect(function () {
        const id = window.setInterval(function () {
          tick(function (value) { return value + 1; });
        }, 60000);
        return function () { window.clearInterval(id); };
      }, []);

      /* The popup belongs to the pill, not to the composer: its bottom edge
         sits 8px above the pill and it grows upward, so the panel reads as
         something the 连接中心 button opened in place. */
      const position = React.useCallback(function () {
        const btn = btnRef.current;
        const pop = popRef.current;
        if (!btn || !pop) return;
        const anchor = btn.getBoundingClientRect();
        const box = pop.getBoundingClientRect();
        const gap = 8;
        const margin = 12;
        const viewW = window.innerWidth;
        const viewH = window.innerHeight;

        const width = Math.min(box.width, viewW - margin * 2);
        let left = anchor.left + anchor.width / 2 - width / 2;
        left = Math.max(margin, Math.min(left, viewW - width - margin));

        const bottom = anchor.top - gap;
        /* Never grow past the room above the pill, so the 8px gap survives on
           short windows instead of the panel sliding over the button. */
        const room = Math.max(80, bottom - margin);
        const maxHeight = Math.min(Math.round(room), Math.round(viewH * 0.82));
        const height = Math.min(box.height, maxHeight);
        const top = Math.max(margin, bottom - height);

        const next = { top: Math.round(top), left: Math.round(left), maxHeight: maxHeight };
        setPlace(function (prev) {
          if (prev && prev.top === next.top && prev.left === next.left && prev.maxHeight === next.maxHeight) return prev;
          return next;
        });
      }, []);

      /* Track whether the list is clipped, so the fade only appears when the
         popup had to shrink to fit above the composer. */
      React.useEffect(function () {
        if (!open) return undefined;
        const pop = popRef.current;
        const list = pop ? pop.querySelector('.cr-pop-list') : null;
        if (!list) { setScrolled(false); return undefined; }
        function measure() {
          setScrolled(list.scrollHeight > list.clientHeight + 1);
        }
        measure();
        if (typeof ResizeObserver === 'function') {
          const observer = new ResizeObserver(measure);
          observer.observe(list);
          return function () { observer.disconnect(); };
        }
        return undefined;
      }, [open, place]);

      /* Re-anchor when the content height changes: a background sync can add
         rows while the popup is already on screen. */
      React.useEffect(function () {
        if (!open) return undefined;
        const pop = popRef.current;
        if (!pop || typeof ResizeObserver !== 'function') return undefined;
        const observer = new ResizeObserver(function () { position(); });
        observer.observe(pop);
        return function () { observer.disconnect(); };
      }, [open, position]);

      /* The interval menu lives inside the popup, so a pointerdown anywhere
         else has to collapse it without closing the whole dialog. */
      React.useEffect(function () {
        if (!autoMenu) return undefined;
        function onDown(event) {
          const node = popRef.current;
          const menu = node ? node.querySelector('.cr-pop-autowrap') : null;
          if (menu && menu.contains(event.target)) return;
          setAutoMenu(false);
        }
        function onKey(event) {
          if (event.key === 'Escape') setAutoMenu(false);
        }
        /* The dialog is only as tall as the list it holds, so the interval menu
           has to fit whatever room is left under the header instead of running
           over the footer buttons. */
        function measure() {
          const pop = popRef.current;
          const btn = pop ? pop.querySelector('.cr-pop-auto') : null;
          const foot = pop ? pop.querySelector('.cr-pop-foot') : null;
          if (!pop || !btn) return;
          /* Stop above the footer: a dropdown that buries 刷新额度 / 打开面板
             makes the dialog feel broken. */
          const floor = foot ? foot.getBoundingClientRect().top : pop.getBoundingClientRect().bottom;
          const room = floor - btn.getBoundingClientRect().bottom - 10;
          setMenuMax(Math.max(132, Math.round(room)));
        }
        measure();
        document.addEventListener('pointerdown', onDown, true);
        document.addEventListener('keydown', onKey);
        window.addEventListener('resize', measure);
        return function () {
          document.removeEventListener('pointerdown', onDown, true);
          document.removeEventListener('keydown', onKey);
          window.removeEventListener('resize', measure);
        };
      }, [autoMenu]);

      React.useEffect(function () {
        if (!open) { setPlace(null); setAutoMenu(false); return undefined; }
        position();
        const raf = window.requestAnimationFrame(position);
        function onKey(event) {
          if (event.key === 'Escape') setOpen(false);
        }
        function onPointer(event) {
          const pop = popRef.current;
          const btn = btnRef.current;
          if (pop && pop.contains(event.target)) return;
          if (btn && btn.contains(event.target)) return;
          setOpen(false);
        }
        window.addEventListener('resize', position);
        window.addEventListener('scroll', position, true);
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointer, true);
        return function () {
          window.cancelAnimationFrame(raf);
          window.removeEventListener('resize', position);
          window.removeEventListener('scroll', position, true);
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('pointerdown', onPointer, true);
        };
      }, [open, position]);

      async function refresh() {
        if (busy) return;
        setBusy(true);
        try {
          await syncNow(t);
        } finally {
          setBusy(false);
        }
      }

      /* Changing the interval from the popup has to sync right away the first
         time auto refresh is switched on, so the number above the pill is
         never stale while the new timer waits for its first tick. */
      function pickInterval(intervalMs) {
        const wasOn = auto.enabled;
        setAutoMenu(false);
        setAuto({ enabled: true, intervalMs: intervalMs });
        if (!wasOn) {
          autoEngine.lastAttempt = Date.now();
          refresh();
        }
      }

      const tone = soonEntries.length > 0 ? 'warn' : 'brand';
      const dotTone = soonEntries.length > 0 ? 'warn' : expiredCount > 0 ? 'error' : null;
      const stamp = store.lastSyncedAt ? formatSyncTime(store.lastSyncedAt) : t('neverSynced');
      const pillTitle = soonEntries.length > 0
        ? t('popPillTitleSoon', { n: soonEntries.length })
        : t('popPillTitle');

      return h(React.Fragment, null,
        h('button', {
          ref: btnRef,
          type: 'button',
          className: 'cr-pill',
          'data-tone': tone,
          'data-busy': busy ? 'true' : 'false',
          'aria-haspopup': 'dialog',
          'aria-expanded': open ? 'true' : 'false',
          title: pillTitle,
          onClick: function () { setOpen(!open); }
        },
          h(IconRadar, { size: 14, className: 'cr-pill-icon' }),
          h('span', { className: 'cr-pill-label' }, t('popPill')),
          h('span', { className: 'cr-pill-value' }, formatNum(totalCredits)),
          dotTone ? h('i', { className: 'cr-pill-dot', 'data-tone': dotTone, 'aria-hidden': 'true' }) : null
        ),
        open ? ReactDOM.createPortal(
          h('div', {
            ref: popRef,
            className: 'cr-pop' + (scrolled ? ' cr-pop-scroll' : ''),
            role: 'dialog',
            'aria-label': t('panelLabel'),
            style: place
              ? { top: place.top + 'px', left: place.left + 'px', maxHeight: place.maxHeight + 'px' }
              : { top: '0px', left: '0px', visibility: 'hidden' }
          },
            h('div', { className: 'cr-pop-head' },
              h('span', { className: 'cr-pop-logo' }, h(IconRadar, { size: 11 })),
              h('strong', { className: 'cr-pop-title' }, t('panelLabel')),
              h('div', { className: 'cr-pop-autowrap' },
                h('button', {
                  type: 'button',
                  className: 'cr-pop-auto',
                  'data-on': auto.enabled ? 'true' : 'false',
                  'aria-haspopup': 'menu',
                  'aria-expanded': autoMenu ? 'true' : 'false',
                  title: auto.enabled
                    ? t('autoEvery', { n: intervalLabel(auto.intervalMs, t) })
                    : t('autoTitle'),
                  onClick: function () { setAutoMenu(!autoMenu); }
                },
                  h('i', { className: 'cr-pop-auto-dot', 'aria-hidden': 'true' }),
                  h('span', null, auto.enabled
                    ? t('autoOn') + ' · ' + intervalLabel(auto.intervalMs, t)
                    : t('autoOff')),
                  h(IconChevron, { size: 10, className: 'cr-pop-auto-caret' })
                ),
                autoMenu ? h('div', {
                  className: 'cr-pop-auto-menu',
                  role: 'menu',
                  'aria-label': t('autoTitle'),
                  style: menuMax ? { maxHeight: menuMax + 'px' } : null
                },
                  h('div', { className: 'cr-pop-auto-menu-head' }, t('autoInterval')),
                  AUTO_OPTIONS.map(function (ms) {
                    const active = auto.enabled && auto.intervalMs === ms;
                    return h('button', {
                      key: ms,
                      type: 'button',
                      role: 'menuitemradio',
                      'aria-checked': active ? 'true' : 'false',
                      className: 'cr-pop-auto-item',
                      onClick: function () { pickInterval(ms); }
                    },
                      h('span', null, intervalLabel(ms, t)),
                      active ? h(IconCheck, { size: 11 }) : null
                    );
                  }),
                  h('div', { className: 'cr-pop-auto-sep' }),
                  h('button', {
                    type: 'button',
                    role: 'menuitemradio',
                    'aria-checked': auto.enabled ? 'false' : 'true',
                    className: 'cr-pop-auto-item',
                    onClick: function () { setAutoMenu(false); setAuto({ enabled: false, intervalMs: auto.intervalMs }); }
                  },
                    h('span', null, t('autoClose')),
                    !auto.enabled ? h(IconCheck, { size: 11 }) : null
                  )
                ) : null
              )
            ),
            summary.rows.length === 0
              ? h('div', { className: 'cr-pop-empty' }, t('popEmpty'))
              : h('div', { className: 'cr-pop-list' }, summary.rows.map(function (entry) {
                  const status = statusOf(entry);
                  const lot = urgentLotOf(entry);
                  return h('div', {
                    key: entry.id,
                    className: 'cr-pop-row',
                    'data-tone': toneOfStatus(status)
                  },
                    h('i', { className: 'cr-pop-dot', 'aria-hidden': 'true' }),
                    h('div', { className: 'cr-pop-rowtext' },
                      h('span', { className: 'cr-pop-rowtitle' },
                        String(entry.service || t('noAccount')),
                        entry.account ? h('em', null, ' · ' + String(entry.account)) : null
                      ),
                      h('span', { className: 'cr-pop-rowsub' },
                        lot ? lotNoteText(lot, t) : (formatDate(dueOf(entry)) || t('noExpiry'))
                      )
                    ),
                    h('div', { className: 'cr-pop-rowright' },
                      h('strong', null, formatNum(entry.credits)),
                      h('span', { className: 'cr-pop-badge' }, badgeText(entry, t))
                    )
                  );
                })),
            h('div', { className: 'cr-pop-foot' },
              h('button', {
                type: 'button',
                className: 'cr-pop-btn',
                onClick: refresh,
                disabled: busy
              }, busy ? h(Spinner) : h(IconSync, { size: 13 }), t(busy ? 'syncing' : 'popRefresh')),
              h('button', {
                type: 'button',
                className: 'cr-pop-btn cr-pop-btn-primary',
                onClick: function () {
                  setOpen(false);
                  if (props.openPanel) props.openPanel();
                }
              }, t('popOpen'), h(IconChevron, { size: 12, className: 'cr-pop-go' }))
            )
          ),
          document.body
        ) : null
      );
    }

    /* Injected once by the plugin, because the pill lives outside the panel
       page and must style itself even when the panel is not mounted. */
    const PILL_CSS = `
.cr-pill, .cr-pop {
  --cr-bg: var(--dsw-alias-bg-base, #141518);
  --cr-card: var(--dsw-alias-bg-layer-1, #1c1d21);
  --cr-card2: var(--dsw-alias-bg-layer-2, #24252b);
  --cr-border: var(--dsw-alias-border-l1, rgba(127,127,127,.20));
  --cr-border2: var(--dsw-alias-border-l2, rgba(127,127,127,.34));
  --cr-text: var(--dsw-alias-label-primary, #ececf1);
  --cr-sub: var(--dsw-alias-label-secondary, #a7aab3);
  --cr-brand: var(--dsw-alias-brand-primary, #5b6cff);
  --cr-warn: var(--dsw-alias-state-warn-primary, #e5a23a);
  --cr-error: var(--dsw-alias-state-error-primary, #e35d6a);
  --cr-idle: var(--dsw-alias-state-idle-primary, #8a8f9a);
  --cr-tone: var(--cr-brand);
}

/* ---- composer pill + popup ---- */
.cr-pill {
  display: inline-flex; align-items: center; gap: 6px;
  height: 22px; padding: 0 9px 0 7px;
  border: 0; border-radius: 999px;
  background: transparent; color: var(--dsw-alias-label-tertiary, #8b8f99);
  font-family: inherit; font-size: calc(var(--dsh-content-font-size-secondary, 13px) - 1px);
  line-height: 1; white-space: nowrap; cursor: pointer;
  transition: background-color .15s, color .15s;
}
.cr-pill:hover, .cr-pill[aria-expanded='true'] {
  background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.14));
  color: var(--dsw-alias-label-secondary, #a7aab3);
}
.cr-pill-icon { flex: 0 0 auto; opacity: .9; }
.cr-pill[data-tone='warn'] .cr-pill-icon { color: var(--cr-warn); }
.cr-pill[data-tone='error'] .cr-pill-icon { color: var(--cr-error); }
.cr-pill-label { font-weight: 520; opacity: .82; }
.cr-pill-value { font-weight: 620; color: var(--dsw-alias-label-secondary, #a7aab3); font-variant-numeric: tabular-nums; }
.cr-pill[data-tone='warn'] .cr-pill-value { color: var(--cr-warn); }
.cr-pill[data-tone='error'] .cr-pill-value { color: var(--cr-error); }
.cr-pill-dot {
  width: 5px; height: 5px; border-radius: 50%; flex: 0 0 auto;
  background: var(--cr-warn);
}
.cr-pill-dot[data-tone='error'] { background: var(--cr-error); }
.cr-pill[data-busy='true'] .cr-pill-icon { animation: cr-pulse 1s ease-in-out infinite; }
.cr-pill:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: 2px; }

.cr-pop {
  position: fixed; z-index: 1100; box-sizing: border-box;
  display: flex; flex-direction: column; overflow: hidden;
  max-height: calc(100dvh - 24px);
  width: min(378px, calc(100vw - 24px));
  padding: 12px;
  /* Same elevation recipe as the composer's token-usage dialog: no border of
     its own, and the 0.5px hairline that ships inside --dsw-elevation-prominent
     is retinted to border-l1. A 1px border-l2 on top of that stroke read as a
     double edge, a visibly thicker ring than the rest of the product. */
  border: 0;
  --dsw-elevation-stroke-color: var(--dsw-alias-border-l1, rgba(0,0,0,.06));
  border-radius: var(--dsw-radius-lg, 14px);
  background: var(--dsw-specific-menu, var(--cr-card));
  box-shadow: var(--dsw-elevation-prominent, 0 0 0 .5px rgba(0,0,0,.06), 0 3px 8px rgba(0,0,0,.04), 0 0 20px rgba(0,0,0,.05));
  backdrop-filter: var(--dsw-menu-backdrop-filter, blur(14px));
  color: var(--cr-text);
  font-family: inherit; font-size: 12.5px; line-height: 1.45;
  animation: cr-pop .16s cubic-bezier(.2,.8,.2,1) both;
}
.cr-pop *, .cr-pop *::before, .cr-pop *::after { box-sizing: border-box; }
/* One line, title on the left, auto refresh control on the right: the dialog
   is opened from the pill, so it does not need its own close button. */
.cr-pop-head { display: flex; align-items: center; gap: 6px; padding: 0 2px 8px; flex: 0 0 auto; }
.cr-pop-logo {
  width: 18px; height: 18px; border-radius: 6px; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-primary-foreground, #fff);
  background: linear-gradient(135deg, color-mix(in srgb, var(--cr-brand) 88%, #fff), color-mix(in srgb, var(--cr-brand) 70%, #7a5cff));
}
.cr-pop-title { font-size: 12.5px; font-weight: 650; letter-spacing: -.01em; min-width: 0; }
.cr-pop-autowrap { position: relative; margin-left: auto; flex: 0 0 auto; }
.cr-pop-auto {
  display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 6px;
  border: 1px solid transparent; border-radius: 7px; background: transparent;
  color: var(--cr-sub); font-family: inherit; font-size: 10.5px; font-weight: 520;
  cursor: pointer; white-space: nowrap;
  transition: background-color .15s, color .15s, border-color .15s;
}
.cr-pop-auto:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.10)); color: var(--cr-text); }
.cr-pop-auto:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: 1px; }
.cr-pop-auto-dot { width: 5px; height: 5px; border-radius: 50%; flex: 0 0 auto; background: var(--cr-idle); opacity: .6; }
.cr-pop-auto[data-on='true'] { color: var(--cr-text); }
.cr-pop-auto[data-on='true'] .cr-pop-auto-dot { background: var(--cr-ok); opacity: 1; }
.cr-pop-auto-caret { opacity: .5; transition: transform .15s; }
.cr-pop-auto[aria-expanded='true'] .cr-pop-auto-caret { transform: rotate(180deg); }
.cr-pop-auto-menu {
  position: absolute; top: calc(100% + 6px); right: 0; z-index: 2;
  min-width: 132px; padding: 5px;
  border: 1px solid var(--cr-border2); border-radius: 10px;
  /* Built from the opaque --cr-card token: --dsw-specific-menu can carry
     alpha, and a see-through dropdown shows the rows scrolling under it. */
  background: color-mix(in srgb, var(--cr-card) 92%, #fff);
  box-shadow: var(--dsw-elevation-prominent, 0 16px 40px rgba(0,0,0,.34));
  display: flex; flex-direction: column; gap: 1px;
  overflow-y: auto; overscroll-behavior: contain;
  animation: cr-pop .14s cubic-bezier(.2,.8,.2,1) both;
}
.cr-pop-auto-menu-head {
  padding: 3px 7px 5px; color: var(--cr-sub); font-size: 10px; font-weight: 600;
  letter-spacing: .04em; text-transform: uppercase; opacity: .75;
}
.cr-pop-auto-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  height: 26px; padding: 0 7px; border: 0; border-radius: 7px; background: transparent;
  color: var(--cr-text); font-family: inherit; font-size: 11.5px; text-align: left; cursor: pointer;
  transition: background-color .12s;
}
.cr-pop-auto-item:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.10)); }
.cr-pop-auto-item:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: -2px; }
.cr-pop-auto-item[aria-checked='true'] { color: var(--cr-ok); font-weight: 650; }
.cr-pop-auto-sep { height: 1px; margin: 4px 6px; background: var(--cr-border); }
.cr-pop-list { display: flex; flex-direction: column; gap: 1px; margin-top: 2px; min-height: 0; overflow-y: auto; }
.cr-pop-scroll .cr-pop-list {
  -webkit-mask-image: linear-gradient(180deg, #000 calc(100% - 16px), transparent);
  mask-image: linear-gradient(180deg, #000 calc(100% - 16px), transparent);
}
.cr-pop-row {
  display: flex; align-items: center; gap: 8px; min-width: 0;
  padding: 6px 7px; border-radius: 8px;
  transition: background-color .12s;
}
.cr-pop-row:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.10)); }
.cr-pop-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 auto; background: var(--cr-tone); }
.cr-pop-row[data-tone='warn'] { --cr-tone: var(--cr-warn); }
.cr-pop-row[data-tone='error'] { --cr-tone: var(--cr-error); }
.cr-pop-row[data-tone='brand'] { --cr-tone: var(--cr-brand); }
.cr-pop-row[data-tone='idle'] { --cr-tone: var(--cr-idle); }
.cr-pop-row[data-tone='draft'] { --cr-tone: var(--cr-idle); }
.cr-pop-rowtext { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; gap: 1px; }
.cr-pop-rowtitle {
  font-size: 12px; font-weight: 560; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.cr-pop-rowtitle em { font-style: normal; font-weight: 400; color: var(--cr-sub); opacity: .75; }
.cr-pop-rowsub { color: var(--cr-sub); font-size: 10.5px; opacity: .82; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cr-pop-rowright { display: flex; align-items: center; gap: 7px; flex: 0 0 auto; }
.cr-pop-rowright strong { font-size: 12px; font-weight: 620; font-variant-numeric: tabular-nums; }
.cr-pop-badge {
  padding: 1px 6px; border-radius: 999px;
  background: color-mix(in srgb, var(--cr-tone) 16%, transparent);
  color: var(--cr-tone); font-size: 9.5px; font-weight: 600; white-space: nowrap;
}
.cr-pop-empty { padding: 14px 8px 6px; color: var(--cr-sub); font-size: 11.5px; text-align: center; }
.cr-pop-foot { display: flex; align-items: center; gap: 6px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--cr-border); flex: 0 0 auto; }
.cr-pop-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  height: 27px; padding: 0 10px; border-radius: 8px;
  border: 1px solid var(--cr-border); background: transparent; color: var(--cr-sub);
  font-family: inherit; font-size: 11.5px; font-weight: 550; white-space: nowrap; cursor: pointer;
  transition: background-color .15s, color .15s, border-color .15s;
}
.cr-pop-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.14)); color: var(--cr-text); }
.cr-pop-btn:disabled { opacity: .6; cursor: default; }
.cr-pop-btn-primary { margin-left: auto; border-color: transparent; background: var(--cr-brand); color: var(--dsw-alias-label-primary-foreground, #fff); }
.cr-pop-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--cr-brand) 86%, #fff); color: var(--dsw-alias-label-primary-foreground, #fff); }
.cr-pop-go { transform: rotate(-90deg); }
@keyframes cr-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
`;

    /* The update dialog, modelled on the Plugins page's own: a title, the Host's
   steps with a state each, and one action that is disabled while the update
   runs. It opens already running — the click on 更新 is the confirmation, and
   the Host announces `checking` first anyway — so there is no second "are you
   sure" step between the user and the work. */
    function UpdateDialog(props) {
      const t = props.t;
      const target = props.target;
      const [attempt, setAttempt] = React.useState(0);
      const [step, setStep] = React.useState('checking');
      const [phase, setPhase] = React.useState('running');
      const [result, setResult] = React.useState(null);
      const closeRef = React.useRef(null);
      const dialogRef = React.useRef(null);
      const settledRef = React.useRef(props.onSettled);

      React.useEffect(function () {
        settledRef.current = props.onSettled;
      }, [props.onSettled]);

      /* Focus comes back to whatever opened the dialog, so a keyboard user is
         not dropped at the top of the page. While the update runs the close
         button is disabled and cannot take focus, so the card itself does: its
         keydown handler then keeps Tab inside. */
      React.useEffect(function () {
        const previous = document.activeElement;
        if (closeRef.current !== null && !closeRef.current.disabled) closeRef.current.focus();
        else if (dialogRef.current !== null) dialogRef.current.focus();
        return function () {
          if (previous && typeof previous.focus === 'function') previous.focus();
        };
      }, []);

      React.useEffect(function () {
        function onKey(event) {
          if (event.key !== 'Escape') return;
          /* A running update keeps its dialog: closing it would hide the only
             place the outcome appears. */
          if (phase === 'running') return;
          props.onClose();
        }
        document.addEventListener('keydown', onKey);
        return function () {
          document.removeEventListener('keydown', onKey);
        };
      }, [phase]);

      React.useEffect(function () {
        let alive = true;
        setPhase('running');
        setStep('checking');
        setResult(null);
        streamUpdate(target.key, function (event) {
          if (!alive) return;
          if (event.type === 'step' && typeof event.step === 'string') setStep(event.step);
        }).then(function (final) {
          if (!alive) return;
          setResult(final);
          setPhase(final && final.ok ? 'done' : 'error');
          if (settledRef.current) settledRef.current(final);
        });
        return function () {
          alive = false;
        };
      }, [attempt, target.key]);

      const running = phase === 'running';
      const ranks = { checking: 0, removing: 1, installing: 2, restoring: 3 };
      const current = ranks[step] === undefined ? 0 : ranks[step];
      const restoring = step === 'restoring' || !!(result && result.restored);

      /* Each step's state relative to the Host's current one. A step the Host
         passed is done; the current one runs; the rest wait. On a failure the
         current step is the one that failed, and a restore becomes its own
         row because the Host really did reinstall the old version. */
      function stepState(rank) {
        if (phase === 'done') return 'done';
        if (phase !== 'error') {
          if (rank < current) return 'done';
          return rank === current ? 'active' : 'pending';
        }
        if (step === 'restoring') {
          if (rank < 2) return 'done';
          return rank === 2 ? 'error' : 'pending';
        }
        if (rank < current) return 'done';
        return rank === current ? 'error' : 'pending';
      }

      const rows = [
        { id: 'checking', rank: 0, label: t('updateStepChecking', { version: target.to }) },
        { id: 'removing', rank: 1, label: t('updateStepRemoving', { version: target.from }) },
        { id: 'installing', rank: 2, label: t('updateStepInstalling', { source: target.sourceLabel, version: target.to }) }
      ];
      if (restoring) {
        rows.push({ id: 'restoring', rank: 3, label: t('updateStepRestoring', { version: target.from }) });
      }

      /* What the dialog says under the steps once the Host has answered. */
      let note = null;
      let failure = null;
      if (phase === 'done') {
        const installed = result && typeof result.installedVersion === 'string' && result.installedVersion !== ''
          ? result.installedVersion
          : target.to;
        note = result && result.application === 'restart-required'
          ? t('updateRestart', { version: installed }) + ' ' + t('updateRestartDetail')
          : t('updateDone', { version: installed }) + ' ' + t('updateDoneDetail');
      } else if (phase === 'error') {
        failure = updateFailure(result, target, t);
        note = failure.text;
      }

      function stepIcon(state) {
        if (state === 'done') return h('span', { className: 'cr-step-icon' }, h(IconCheck, { size: 10 }));
        if (state === 'active') return h('span', { className: 'cr-step-icon' }, h(Spinner));
        if (state === 'error') return h('span', { className: 'cr-step-icon' }, h(IconX, { size: 10 }));
        return h('span', { className: 'cr-step-icon' });
      }

      let footer;
      if (running) {
        footer = h('button', {
          type: 'button',
          className: 'cr-btn cr-btn-ghost cr-modal-action',
          disabled: true
        }, t('updateRunning'));
      } else if (phase === 'error' && failure && failure.retryable) {
        footer = h(React.Fragment, null,
          h('button', {
            type: 'button',
            className: 'cr-btn cr-btn-ghost cr-modal-action',
            onClick: function () { props.onClose(); }
          }, t('updateClose')),
          h('button', {
            type: 'button',
            className: 'cr-btn cr-btn-primary cr-modal-action',
            onClick: function () { setAttempt(attempt + 1); }
          }, t('updateRetry'))
        );
      } else {
        footer = h('button', {
          type: 'button',
          className: 'cr-btn cr-btn-primary cr-modal-action',
          onClick: function () { props.onClose(); }
        }, phase === 'error' ? t('updateClose') : t('updateFinish'));
      }

      /* Keep Tab inside the dialog: the page behind is dimmed and out of
         reach, so focus must not wander into it (and while the update runs the
         close button is disabled, so the dialog would otherwise have no
         reachable control at all). */
      function keepFocusInside(event) {
        if (event.key !== 'Tab') return;
        const focusables = event.currentTarget.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const atCard = document.activeElement === event.currentTarget;
        if (event.shiftKey && (atCard || document.activeElement === first)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (atCard || document.activeElement === last)) {
          event.preventDefault();
          first.focus();
        }
      }

      return h('div', {
        className: 'cr-modal-scrim',
        onMouseDown: function (event) {
          if (event.target !== event.currentTarget || running) return;
          props.onClose();
        }
      },
        h('div', {
          ref: dialogRef,
          tabIndex: -1,
          className: 'cr-modal',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'cr-update-title',
          'aria-describedby': 'cr-update-note',
          onKeyDown: keepFocusInside
        },
          h('div', { className: 'cr-modal-head' },
            h('h2', { className: 'cr-modal-title', id: 'cr-update-title' }, t('updateTitle', { name: target.service })),
            h('button', {
              ref: closeRef,
              type: 'button',
              className: 'cr-modal-close',
              'aria-label': t('updateClose'),
              disabled: running,
              onClick: function () { props.onClose(); }
            }, h(IconX, { size: 14 }))
          ),
          h('div', { className: 'cr-modal-steps' }, rows.map(function (row) {
            const state = stepState(row.rank);
            return h('div', { key: row.id, className: 'cr-step cr-step-' + state },
              stepIcon(state),
              h('span', { className: 'cr-step-label' }, row.label)
            );
          })),
          h('p', {
            id: 'cr-update-note',
            className: 'cr-modal-note' + (note === null ? ' cr-visually-hidden' : ' cr-modal-note-' + phase),
            role: 'status'
          }, note === null ? '' : note),
          h('div', { className: 'cr-modal-foot' }, footer)
        )
      );
    }

    /**
     * One failed update as a sentence the dialog can show, plus whether a
     * retry could plausibly help (the same version, tried again).
     */
    function updateFailure(result, target, t) {
      const code = result && typeof result.code === 'string' ? result.code : 'operation-error';
      if (result && result.restored) {
        return { text: t('updateRestored', { version: target.from }), retryable: true };
      }
      if (code === 'incompatible-version') {
        return { text: t('updateIncompatible', { version: target.to }), retryable: false };
      }
      if (code === 'up-to-date') return { text: t('updateUpToDate'), retryable: false };
      if (code === 'update-unavailable') return { text: t('sourceNoManager'), retryable: false };
      if (code === 'no-answer') return { text: t('updateLost'), retryable: false };
      if (code === 'check-failed' || code === 'network' || code === 'timeout'
        || code.indexOf('http-') === 0) {
        return { text: t('updateNetwork'), retryable: true };
      }
      return { text: t('updateFailed', { code: code }), retryable: true };
    }

    function Page(props) {
      const t = props.t;
      const storeState = useStore();
      const store = storeState[0];
      const sourceInfo = useSourceState();
      const setStore = storeState[1];
      const [filter, setFilter] = React.useState('all');
      const [query, setQuery] = React.useState('');
      const [sync, setSync] = React.useState({ busy: false, tone: null, text: null });
      /* One install per connector, tracked as a set rather than a single key:
         the Host serializes profile writes on its own file lock, so a second
         connector can be queued behind the first instead of being blocked
         here. A card only goes busy for its own key, so installing Trae no
         longer greys out WorkBuddy's button. */
      const [installing, setInstalling] = React.useState(function () { return new Set(); });
      const [installOutcome, setInstallOutcome] = React.useState(null);
      /* The Host's update inventory, plus the connector whose update dialog is
         open. `map: null` means the Host does not offer updates here (an older
         Host or a non-registry copy), and no update button is drawn. */
      const [updates, setUpdates] = React.useState({ supported: false, map: null, checking: [] });
      const [updateTarget, setUpdateTarget] = React.useState(null);
      const [, tick] = React.useState(0);
      const autoState = useAutoSettings();
      const auto = autoState[0];
      const setAuto = autoState[1];
      const [menuOpen, setMenuOpen] = React.useState(false);
      const autoMenuRef = React.useRef(null);
      /* Import/export feedback is its own line: a finished import is not a
         sync result, and sharing the sync banner would overwrite whichever of
         the two the user is still reading. */
      const [notice, setNotice] = React.useState(null);
      const fileRef = React.useRef(null);

      const syncLock = React.useRef(false);
      /* Keys with a change in flight. The state above drives rendering; this
         ref is what the click handler reads, because a second click can land
         before React has re-rendered with the new state. */
      const busyKeys = React.useRef(new Set());

      React.useEffect(function () {
        const id = window.setInterval(function () {
          tick(function (value) { return value + 1; });
        }, 60000);
        return function () {
          window.clearInterval(id);
        };
      }, []);

      React.useEffect(function () {
        if (!menuOpen) return undefined;
        function onPointer(event) {
          if (autoMenuRef.current && !autoMenuRef.current.contains(event.target)) setMenuOpen(false);
        }
        function onKey(event) {
          if (event.key === 'Escape') setMenuOpen(false);
        }
        document.addEventListener('mousedown', onPointer);
        document.addEventListener('keydown', onKey);
        return function () {
          document.removeEventListener('mousedown', onPointer);
          document.removeEventListener('keydown', onKey);
        };
      }, [menuOpen]);

      React.useEffect(function () {
        if (!sync.text) return undefined;
        const id = window.setTimeout(function () {
          setSync(function (previous) {
            return Object.assign({}, previous, { text: null });
          });
        }, 10000);
        return function () {
          window.clearTimeout(id);
        };
      }, [sync.text]);

      React.useEffect(function () {
        if (!notice) return undefined;
        const id = window.setTimeout(function () {
          setNotice(null);
        }, 10000);
        return function () {
          window.clearTimeout(id);
        };
      }, [notice]);

      /* Ask the Host which connectors have a newer published version, and ask
         again while it is still checking. The first answer lists a checked
         package or marks it `checking`; polling turns the latter into the
         former without holding one request open for every version lookup. */
      React.useEffect(function () {
        let alive = true;
        let timer = null;
        let polls = 0;
        function pull(force) {
          loadUpdates(force).then(function (next) {
            if (!alive) return;
            setUpdates(next);
            if (next.checking.length > 0 && polls < UPDATES_POLLS_MAX) {
              polls += 1;
              timer = window.setTimeout(function () { pull(false); }, UPDATES_POLL_MS);
            }
          });
        }
        pull(false);
        return function () {
          alive = false;
          if (timer !== null) window.clearTimeout(timer);
        };
      }, []);

      /* Open the dialog on the Host's own answer. Nothing is recomputed here:
         if the row no longer offers a version, the click does nothing rather
         than starting an update the Host would refuse. */
      function openUpdate(key) {
        const row = updates.map === null ? null : updates.map.get(key);
        if (!row || row.available !== true || typeof row.latestVersion !== 'string') return;
        const info = SOURCE_INFO[key] || { service: key, repo: null };
        setUpdateTarget({
          key: key,
          service: info.service,
          package: row.package,
          from: typeof row.installedVersion === 'string' ? row.installedVersion : '',
          to: row.latestVersion,
          sourceLabel: registryLabel(row.source, t)
        });
      }

      /* After the dialog's answer the bundle has a new version and may have
         restarted. Re-read both, and drop the cached update answer so the card
         stops offering the version that is now installed. */
      function updateSettled(result) {
        sourceState = { known: false, map: null };
        sourceStateAt = 0;
        loadSourceState().then(function (fresh) {
          publishSourceState(fresh);
        });
        updatesCache = { at: 0, value: null };
        loadUpdates(true).then(function (next) {
          setUpdates(next);
        });
        if (result && result.ok) runSync({ silent: true });
      }

      /* Change one connector, then re-read the Host so the row flips to its
         new state without a page reload. A `restart-required` answer is shown
         as such: the bundle is on disk but its Host code is not running yet. */
      async function applyChange(kind, key, request) {
        /* Re-entry guard per key: clicking the same card twice must not start
           two installs of the same package, while a different card is free to
           proceed. */
        if (busyKeys.current.has(key)) return;
        busyKeys.current.add(key);
        setInstalling(function (previous) {
          const next = new Set(previous);
          next.add(key);
          return next;
        });
        setInstallOutcome(function (previous) {
          return previous && previous.key === key ? null : previous;
        });
        let result;
        try {
          result = await request();
        } catch (error) {
          /* A thrown request still has to release the card, and it has no
             outcome to report; surface it as a failed change. */
          result = { ok: false, state: 'failed', code: 'operation-error' };
        }
        /* Re-read the Host BEFORE clearing the busy flag. Clearing it first
           re-renders the card with its old state, which for a fresh install is
           "not installed" — the user sees the button flash back to "install"
           for as long as the re-read takes. Reading first means the card goes
           from "installing" straight to its new state. */
        sourceState = { known: false, map: null };
        sourceStateAt = 0;
        const fresh = await loadSourceState();
        busyKeys.current.delete(key);
        setInstalling(function (previous) {
          const next = new Set(previous);
          next.delete(key);
          return next;
        });
        /* `kind` is what the success sentence says: an install added a package,
           an enable only flipped a switch, and the two are not the same news. */
        setInstallOutcome({ key: key, kind: kind, result: result });
        publishSourceState(fresh);
        if (result && result.ok) {
          runSync({ silent: true });
        }
      }

      function installConnector(key) {
        return applyChange('install', key, function () { return installSource(key); });
      }

      /* Installed: this only flips a switch, so it neither downloads anything
         nor needs the install progress wording. */
      function enableConnector(key, enabled) {
        const on = enabled !== false;
        return applyChange(on ? 'enable' : 'disable', key, function () {
          return enableSource(key, on);
        });
      }

      async function runSync(options) {
        const silent = !!(options && options.silent);
        if (syncLock.current) return;
        syncLock.current = true;
        setSync({ busy: true, tone: null, text: null });
        try {
          const result = await syncNow(t);
          if (result && result.skipped) return;
          setSync({
            busy: false,
            tone: silent ? null : result.tone,
            text: silent ? null : result.text
          });
        } finally {
          syncLock.current = false;
          setSync(function (previous) {
            return previous.busy ? { busy: false, tone: previous.tone, text: previous.text } : previous;
          });
        }
      }
      function chooseInterval(intervalMs) {
        const wasOn = auto.enabled;
        setAuto({ enabled: true, intervalMs: intervalMs });
        setMenuOpen(false);
        if (!wasOn) {
          /* Turning auto refresh on triggers one visible sync; keep the
             scheduled boot sync from running a second one right behind it. */
          autoEngine.lastAttempt = Date.now();
          runSync();
        }
      }

      function stopAuto() {
        setAuto({ enabled: false, intervalMs: auto.intervalMs });
        setMenuOpen(false);
      }

      function exportSettings() {
        const result = downloadBackup(store, auto);
        setNotice({
          tone: result.entries > 0 ? 'ok' : 'warn',
          text: t(result.entries > 0 ? 'exportDone' : 'exportEmpty', { n: result.entries })
        });
      }

      /* Reading the file is asynchronous, so the outcome is reported through
         the same notice line the export uses. The input is cleared afterwards:
         picking the same file twice must fire a change event both times. */
      async function importSettings(file) {
        if (!file) return;
        let text;
        try {
          text = await file.text();
        } catch (error) {
          setNotice({ tone: 'error', text: t('importReadFailed') });
          return;
        }
        const backup = parseBackup(text);
        if (!backup.ok) {
          setNotice({ tone: 'error', text: t(backupErrorKey(backup.code), { version: backup.version }) });
          return;
        }
        const now = Date.now();
        /* Read the store through its snapshot rather than the render's copy:
           an auto refresh may have written between the last render and this
           click, and merging into a stale list would drop its rows. */
        const current = storeSnapshot();
        const merged = mergeBackup(current.entries, backup.entries, now);
        /* The file's auto-refresh setting is applied before the store write so
           both surfaces see the new interval in the same tick. */
        if (backup.auto) setAuto(backup.auto);
        /* lastSyncedAt stays as it is: an import is not a sync, and moving the
           stamp forward would tell the auto-refresh timer it has fresh data. */
        storeWrite({ entries: merged.entries, lastSyncedAt: current.lastSyncedAt });
        const skipped = backup.dropped > 0 ? ' ' + t('importSkipped', { n: backup.dropped }) : '';
        setNotice({
          tone: 'ok',
          text: t(backup.auto ? 'importDoneAuto' : 'importDone', {
            n: backup.entries.length,
            added: merged.added,
            updated: merged.updated
          }) + skipped
        });
      }

      const shown = visibleEntries(sourceInfo, store.entries);
      const sorted = sortEntries(shown);
      const statuses = shown.map(statusOf);
      const usable = sorted.filter(function (entry) { return isUsable(statusOf(entry)); });
      const soonEntries = shown.filter(function (entry) {
        const days = daysUntil(dueOf(entry));
        return days !== null && days >= 0 && days <= 7 && asNumber(entry.credits) !== null && entry.credits > 0;
      });
      const totalCredits = usable.reduce(function (sum, entry) { return sum + (asNumber(entry.credits) || 0); }, 0);
      const soonCredits = soonEntries.reduce(function (sum, entry) { return sum + soonCreditsOf(entry, 7); }, 0);
      const expiredCount = statuses.filter(function (status) { return status === 'expired'; }).length;
      const draftCount = statuses.filter(function (status) { return status === 'draft'; }).length;

      const counts = {
        all: shown.length,
        soon: soonEntries.length,
        month: shown.filter(function (entry) {
          const days = daysUntil(dueOf(entry));
          return days !== null && days >= 0 && days <= 30 && asNumber(entry.credits) !== null && entry.credits > 0;
        }).length,
        expired: expiredCount,
        draft: draftCount
      };

      const term = query.trim().toLowerCase();
      const filtered = sorted.filter(function (entry) {
        const status = statusOf(entry);
        const days = daysUntil(dueOf(entry));
        let matchesFilter = true;
        if (filter === 'soon') matchesFilter = days !== null && days >= 0 && days <= 7 && asNumber(entry.credits) !== null && entry.credits > 0;
        else if (filter === 'month') matchesFilter = days !== null && days >= 0 && days <= 30 && asNumber(entry.credits) !== null && entry.credits > 0;
        else if (filter === 'expired') matchesFilter = status === 'expired';
        else if (filter === 'draft') matchesFilter = status === 'draft';
        if (!matchesFilter) return false;
        if (term === '') return true;
        return [entry.service, entry.account, entry.plan, entry.note].some(function (value) {
          return String(value || '').toLowerCase().indexOf(term) >= 0;
        });
      });

      /* Connectors that contribute no card of their own.
 
         This is what replaced the standalone "supported connectors" list: a
         connector with nothing to show becomes a card in the same grid, so
         "not installed" and "installed but off" are stated where the missing
         credits would have been instead of in a second section above them. */
      const connectorCards = (function () {
        if (!sourceInfo || !sourceInfo.known) return [];
        const contributing = new Set();
        shown.forEach(function (entry) {
          const key = sourceKeyOf(entry);
          if (key !== null) contributing.add(key);
        });
        return SYNC_SOURCES.filter(function (source) {
          return !contributing.has(source.key);
        }).map(function (source) {
          return { key: source.key, state: connectorStateOf(sourceInfo, source.key) };
        });
      })();

      /* What the grid shows: the filtered account cards, then the connector
         cards that have nothing to show yet. Connector cards belong to "all"
         only — every other filter is about credit state, and a connector with
         no credits cannot match one. A search term still narrows them by
         service name, so typing "qoder" finds the connector card. */
      const gridItems = (function () {
        const items = filtered.map(function (entry) {
          return {
            kind: 'entry',
            entry: entry,
            toggle: false,
            key: sourceKeyOf(entry)
          };
        });
        /* Assign the per-service toggle to the first surviving card of a
           source, so filtering cannot hide the switch entirely. */
        const seen = new Set();
        items.forEach(function (item) {
          const key = item.key;
          if (key === null) return;
          const state = connectorStateOf(sourceInfo, key);
          if (!state.known || !state.available || seen.has(key)) return;
          seen.add(key);
          item.toggle = true;
        });
        if (filter !== 'all') return items;
        connectorCards.forEach(function (card) {
          const info = SOURCE_INFO[card.key] || { service: card.key };
          if (term !== '' && String(info.service).toLowerCase().indexOf(term) < 0 && card.key.indexOf(term) < 0) return;
          items.push({ kind: 'connector', key: card.key, state: card.state });
        });
        return items;
      })();

      const active = usable.length > 0 ? usable[0] : null;
      const firstDraft = sorted.find(function (entry) { return statusOf(entry) === 'draft'; });
      const firstExpired = sorted.find(function (entry) { return statusOf(entry) === 'expired'; });
      const firstEmpty = sorted.find(function (entry) { return statusOf(entry) === 'empty'; });

      const filters = [
        { id: 'all', label: t('filterAll'), count: counts.all },
        { id: 'soon', label: t('filterSoon'), count: counts.soon },
        { id: 'month', label: t('filterMonth'), count: counts.month },
        { id: 'expired', label: t('filterExpired'), count: counts.expired },
        { id: 'draft', label: t('filterDraft'), count: counts.draft }
      ];

      function clearFilters() {
        setFilter('all');
        setQuery('');
      }

      const syncStamp = store.lastSyncedAt
        ? t('lastSynced', { time: formatSyncTime(store.lastSyncedAt) })
        : t('neverSynced');

      return h(React.Fragment, null,
        h('style', { key: 'cr-style' }, CSS),
        h('div', { className: 'cr-page' },
          h('div', { className: 'cr-shell' },
          h('header', { className: 'cr-head' },
            h('div', { className: 'cr-brand' },
              h('div', { className: 'cr-logo' }, h(IconRadar, { size: 23 })),
              h('div', { className: 'cr-head-text' },
                h('div', { className: 'cr-eyebrow' }, t('eyebrow')),
                h('h1', { className: 'cr-title' }, t('title')),
                h('p', { className: 'cr-subtitle' }, t('subtitle'))
              )
            ),
            h('div', { className: 'cr-head-actions' },
              h('div', { className: 'cr-head-buttons' },
                props.backToConversation ? h('button', {
                  type: 'button',
                  className: 'cr-btn cr-btn-ghost',
                  onClick: props.backToConversation
                }, h(IconArrowLeft, { size: 15 }), t('back')) : null,
                h('button', {
                  type: 'button',
                  className: 'cr-btn cr-btn-ghost',
                  onClick: runSync,
                  disabled: sync.busy
                }, sync.busy ? h(Spinner) : h(IconSync, { size: 15 }), t(sync.busy ? 'syncing' : 'sync')),
                /* Export and import sit after the sync button: syncing is the
                   action this page exists for, and the two backup buttons are
                   the occasional errand next to it. */
                h('button', {
                  type: 'button',
                  className: 'cr-btn cr-btn-ghost',
                  onClick: exportSettings,
                  title: t('exportTitle')
                }, h(IconDownload, { size: 15 }), t('exportSettings')),
                h('button', {
                  type: 'button',
                  className: 'cr-btn cr-btn-ghost',
                  onClick: function () {
                    if (fileRef.current) fileRef.current.click();
                  },
                  title: t('importTitle')
                }, h(IconUpload, { size: 15 }), t('importSettings')),
                /* The picker is the native one: a hidden input carries it, and
                   the Import button above is the control the user sees and
                   tabs to. A drop zone would add a second way in for a file
                   that is usually picked from a downloads folder. */
                h('input', {
                  ref: fileRef,
                  type: 'file',
                  accept: 'application/json,.json',
                  className: 'cr-visually-hidden',
                  tabIndex: -1,
                  'aria-hidden': 'true',
                  onChange: function (event) {
                    const input = event.target;
                    const file = input.files && input.files[0];
                    /* Clearing the value after the File reference is captured
                       lets the same file be picked twice in a row: without it
                       the second pick fires no change event. */
                    input.value = '';
                    importSettings(file);
                  }
                }),
              ),
              h('div', { className: 'cr-head-meta' },
                h('div', { className: 'cr-auto-wrap', ref: autoMenuRef },
                  h('button', {
                    type: 'button',
                    className: 'cr-auto',
                    'aria-haspopup': 'menu',
                    'aria-expanded': menuOpen ? 'true' : 'false',
                    'data-on': auto.enabled ? 'true' : 'false',
                    onClick: function () { setMenuOpen(!menuOpen); },
                    title: auto.enabled
                      ? t('autoEvery', { n: intervalLabel(auto.intervalMs, t) })
                      : t('autoTitle')
                  },
                    h('i', { className: 'cr-auto-dot', 'aria-hidden': 'true' }),
                    h('span', null, auto.enabled
                      ? t('autoOn') + ' · ' + intervalLabel(auto.intervalMs, t)
                      : t('autoOff')),
                    h(IconChevron, { size: 11, className: 'cr-auto-caret' })
                  ),
                  menuOpen ? h('div', { className: 'cr-auto-menu', role: 'menu', 'aria-label': t('autoTitle') },
                    h('div', { className: 'cr-auto-menu-head' }, t('autoInterval')),
                    AUTO_OPTIONS.map(function (ms) {
                      const active = auto.enabled && auto.intervalMs === ms;
                      return h('button', {
                        key: ms,
                        type: 'button',
                        role: 'menuitemradio',
                        'aria-checked': active ? 'true' : 'false',
                        className: 'cr-auto-item',
                        onClick: function () { chooseInterval(ms); }
                      },
                        h('span', null, intervalLabel(ms, t)),
                        active ? h(IconCheck, { size: 12 }) : null
                      );
                    }),
                    h('div', { className: 'cr-auto-sep' }),
                    h('button', {
                      type: 'button',
                      role: 'menuitemradio',
                      'aria-checked': auto.enabled ? 'false' : 'true',
                      className: 'cr-auto-item',
                      onClick: stopAuto
                    },
                      h('span', null, t('autoClose')),
                      !auto.enabled ? h(IconCheck, { size: 12 }) : null
                    )
                  ) : null
                ),
                h('span', { className: 'cr-sync-stamp' }, syncStamp)
              )
            )
          ),
          sync.text ? h('div', {
            className: 'cr-sync cr-sync-' + (sync.tone || 'ok'),
            role: 'status'
          }, h('i', { className: 'cr-sync-dot', 'aria-hidden': 'true' }), h('span', null, sync.text)) : null,
          notice ? h('div', {
            className: 'cr-sync cr-sync-' + (notice.tone || 'ok'),
            role: 'status'
          }, h('i', { className: 'cr-sync-dot', 'aria-hidden': 'true' }), h('span', null, notice.text)) : null,
          /* A switched-off connector's cards are hidden, not deleted. No note
             is needed for that any more: the connector's own card in the grid
             says "已关闭" and carries the 启用 button, so the user sees both the
             cause and the fix in one place instead of a separate sentence. */
          /* With no synced entries the page still has something to say: the
             connector cards in the grid below, each with the action that would
             fill it in. The full empty state is only for a panel where even
             that would be blank (no Host answer, nothing stored). */
          shown.length === 0 && connectorCards.length === 0
            ? h(EmptyState, {
                t: t,
                syncBusy: sync.busy,
                onSync: runSync,
                sourceState: sourceInfo
              })
            : h(React.Fragment, null,
                h(PriorityHero, {
                  t: t,
                  active: active,
                  draft: firstDraft,
                  expired: firstExpired,
                  empty: firstEmpty,
                  onSync: runSync,
                  syncBusy: sync.busy
                }),
                shown.length > 0 ? h('section', { className: 'cr-stats' },
                  h(Stat, {
                    label: t('statCredits'),
                    value: formatNum(totalCredits),
                    note: t('statCreditsNote', { n: usable.length }),
                    tone: 'brand'
                  }),
                  h(Stat, {
                    label: t('statSoon'),
                    value: formatNum(soonEntries.length),
                    note: soonCredits > 0 ? t('statSoonNote', { credits: formatNum(soonCredits) }) : t('statSoonEmpty'),
                    tone: 'warn'
                  }),
                  h(Stat, {
                    label: t('statExpired'),
                    value: formatNum(expiredCount),
                    note: expiredCount > 0 ? t('statExpiredNote') : t('statExpiredEmpty'),
                    tone: expiredCount > 0 ? 'error' : 'idle'
                  }),
                  h(Stat, {
                    label: t('statSubs'),
                    value: formatNum(store.entries.length),
                    note: draftCount > 0 ? t('statDrafts', { n: draftCount }) : t('statSubsNote'),
                    tone: 'idle'
                  })
                ) : null,
                shown.length > 0 ? h('div', { className: 'cr-toolbar' },
                  h('div', { className: 'cr-filters', role: 'tablist' }, filters.map(function (item) {
                    return h('button', {
                      key: item.id,
                      type: 'button',
                      role: 'tab',
                      className: 'cr-filter',
                      'aria-selected': filter === item.id ? 'true' : 'false',
                      onClick: function () { setFilter(item.id); }
                    }, item.label, h('span', { className: 'cr-filter-count' }, String(item.count)));
                  })),
                  h('div', { className: 'cr-tools' },
                    h('label', { className: 'cr-search' },
                      h(IconSearch, { size: 14 }),
                      h('input', {
                        type: 'search',
                        value: query,
                        onChange: function (event) { setQuery(event.target.value); },
                        placeholder: t('search'),
                        'aria-label': t('search')
                      })
                    )
                  )
                ) : null,
                gridItems.length > 0
                  ? h('div', { className: 'cr-grid' }, gridItems.map(function (item, index) {
                      if (item.kind === 'connector') {
                        return h(ConnectorCard, {
                          key: 'conn:' + item.key,
                          item: item,
                          state: item.state,
                          t: t,
                          busy: installing.has(item.key),
                          update: updates.map === null ? null : updates.map.get(item.key),
                          outcomeKey: installOutcome ? installOutcome.key : null,
                          outcome: installOutcome ? installOutcome.result : null,
                          outcomeKind: installOutcome ? installOutcome.kind : null,
                          onInstall: installConnector,
                          onUpdate: openUpdate,
                          onEnable: enableConnector
                        });
                      }
                      return h(SubscriptionCard, {
                        key: item.entry.id,
                        entry: item.entry,
                        t: t,
                        index: index,
                        toggle: item.toggle ? {
                          key: item.key,
                          busy: installing.has(item.key),
                          update: updates.map === null ? null : updates.map.get(item.key),
                          onUpdate: openUpdate,
                          onToggle: enableConnector
                        } : null
                      });
                    }))
                  : h('div', { className: 'cr-empty cr-empty-small' },
                      h('h2', null, t('emptyFiltered')),
                      h('p', null, t('emptyFilteredDesc')),
                      h('div', { className: 'cr-empty-actions' },
                        h('button', {
                          type: 'button',
                          className: 'cr-btn cr-btn-ghost',
                          onClick: clearFilters
                        }, t('clearFilters'))
                      )
                    )
              ),
          )
        ),
        updateTarget === null ? null : h(UpdateDialog, {
          key: 'update:' + updateTarget.key,
          target: updateTarget,
          t: t,
          onClose: function () { setUpdateTarget(null); },
          onSettled: updateSettled
        })
      );
    }

    const CSS = `
/* The dialog is a sibling of the page, not inside it, so it must carry the
   token scope itself: var(--cr-card) with no definition in scope computes to
   transparent, which is exactly what an unstyled-looking dialog is. */
.cr-page, .cr-modal-scrim {
  --cr-bg: var(--dsw-alias-bg-base, #141518);
  --cr-card: var(--dsw-alias-bg-layer-1, #1c1d21);
  --cr-card2: var(--dsw-alias-bg-layer-2, #24252b);
  --cr-border: var(--dsw-alias-border-l1, rgba(127,127,127,.20));
  --cr-border2: var(--dsw-alias-border-l2, rgba(127,127,127,.34));
  --cr-text: var(--dsw-alias-label-primary, #ececf1);
  --cr-sub: var(--dsw-alias-label-secondary, #a7aab3);
  --cr-brand: var(--dsw-alias-brand-primary, #5b6cff);
  --cr-warn: var(--dsw-alias-state-warn-primary, #e5a23a);
  --cr-error: var(--dsw-alias-state-error-primary, #e35d6a);
  --cr-ok: var(--dsw-alias-state-success-primary, #3cb371);
  --cr-idle: var(--dsw-alias-state-idle-primary, #8a8f9a);
  --cr-tone: var(--cr-brand);
}
.cr-page {
  box-sizing: border-box;
  width: 100%;
  min-height: 100%;
  overflow: auto;
  padding: 24px clamp(18px, 3vw, 44px) 32px;
  color: var(--cr-text);
  background:
    radial-gradient(1100px 420px at 10% -12%, color-mix(in srgb, var(--cr-brand) 10%, transparent), transparent 65%),
    var(--cr-bg);
  font-size: 13px;
  line-height: 1.5;
  font-family: inherit;
}
.cr-page *,
.cr-page *::before,
.cr-page *::after { box-sizing: border-box; }
.cr-page button,
.cr-page input,
.cr-page textarea { font-family: inherit; }
/* One shell owns the column width. Centering each child separately (the old
   direct-child margin rule) broke as soon as a child set its own margin: the
   header's margin reset has the same specificity and came later, so it stopped
   centering and sat against the padding edge while everything below stayed in
   the middle. A single wrapper cannot drift that way. */
.cr-shell {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.cr-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin: 0; }
.cr-brand { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.cr-logo {
  width: 42px; height: 42px; border-radius: 13px; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-primary-foreground, #fff);
  background: linear-gradient(135deg, color-mix(in srgb, var(--cr-brand) 88%, #fff), color-mix(in srgb, var(--cr-brand) 72%, #7a5cff));
  box-shadow: 0 7px 20px color-mix(in srgb, var(--cr-brand) 26%, transparent);
}
.cr-head-text { min-width: 0; }
.cr-eyebrow { margin-bottom: 4px; color: var(--cr-brand); font-size: 10px; font-weight: 700; letter-spacing: .12em; }
.cr-title { margin: 0; font-size: 22px; line-height: 1.15; font-weight: 680; letter-spacing: -.025em; }
.cr-subtitle { margin: 7px 0 0; max-width: 620px; color: var(--cr-sub); font-size: 12px; line-height: 1.55; }
.cr-head-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.cr-head-buttons { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.cr-head-meta { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.cr-sync-stamp { color: var(--cr-sub); font-size: 10.5px; opacity: .72; white-space: nowrap; }
.cr-auto {
  display: inline-flex; align-items: center; gap: 5px;
  height: 20px; padding: 0 8px 0 7px; border-radius: 999px;
  border: 1px solid var(--cr-border); background: transparent; color: var(--cr-sub);
  font-size: 10.5px; font-weight: 560; white-space: nowrap; cursor: pointer;
  transition: color .15s, border-color .15s, background-color .15s;
}
.cr-auto:hover { color: var(--cr-text); border-color: var(--cr-border2); }
.cr-auto:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: 2px; }
.cr-auto-dot { width: 6px; height: 6px; flex: 0 0 auto; border-radius: 50%; background: var(--cr-idle); opacity: .55; }
.cr-auto[data-on="true"] {
  color: var(--cr-text);
  border-color: color-mix(in srgb, var(--cr-ok) 34%, var(--cr-border));
  background: color-mix(in srgb, var(--cr-ok) 9%, transparent);
}
.cr-auto[data-on="true"] .cr-auto-dot {
  background: var(--cr-ok); opacity: 1;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--cr-ok) 16%, transparent);
}
.cr-auto-wrap { position: relative; display: inline-flex; }
.cr-auto-caret { opacity: .5; margin-left: -1px; transition: transform .15s; }
.cr-auto[aria-expanded="true"] .cr-auto-caret { transform: rotate(180deg); }
.cr-auto-menu {
  position: absolute; top: calc(100% + 6px); right: 0; z-index: 40;
  min-width: 150px; padding: 5px;
  border: 1px solid var(--cr-border2); border-radius: 11px;
  background: var(--cr-card);
  box-shadow: 0 14px 34px color-mix(in srgb, #000 22%, transparent);
  animation: cr-menu-in .12s ease-out;
}
.cr-auto-menu-head {
  padding: 4px 8px 6px; color: var(--cr-sub);
  font-size: 9.5px; font-weight: 680; letter-spacing: .08em;
}
.cr-auto-item {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  width: 100%; height: 28px; padding: 0 8px; border: 0; border-radius: 7px;
  background: transparent; color: var(--cr-text);
  font-size: 11.5px; font-weight: 500; text-align: left; white-space: nowrap; cursor: pointer;
  transition: background-color .12s, color .12s;
}
.cr-auto-item:hover { background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--cr-text) 7%, transparent)); }
.cr-auto-item:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: -2px; }
.cr-auto-item[aria-checked="true"] { color: var(--cr-ok); font-weight: 650; }
.cr-auto-sep { height: 1px; margin: 4px 6px; background: var(--cr-border); }
@keyframes cr-menu-in {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: none; }
}
.cr-btn {
  appearance: none; -webkit-appearance: none;
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 30px; padding: 0 12px; border-radius: 9px;
  border: 1px solid transparent; background: transparent; color: var(--cr-text);
  font-size: 12px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer;
  transition: background-color .15s, border-color .15s, color .15s, box-shadow .15s, transform .15s;
}
.cr-btn:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: 2px; }
.cr-btn:disabled { opacity: .55; cursor: default; }
.cr-btn-primary {
  background: var(--cr-brand); color: var(--dsw-alias-label-primary-foreground, #fff);
  box-shadow: 0 6px 16px color-mix(in srgb, var(--cr-brand) 24%, transparent);
}
.cr-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--cr-brand) 88%, #fff); }
.cr-btn-ghost { border-color: var(--cr-border2); color: var(--cr-sub); }
.cr-btn-ghost:hover:not(:disabled) { color: var(--cr-text); border-color: var(--cr-border2); background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--cr-text) 6%, transparent)); }
.cr-spin {
  display: inline-block; width: 13px; height: 13px; border-radius: 50%;
  border: 1.6px solid currentColor; border-right-color: transparent;
  animation: cr-rotate .7s linear infinite;
}
/* The file picker is opened by the Import button, so the input itself only
   needs to exist and be reachable from the button: it keeps the native picker
   (and its keyboard behaviour) without adding a second visible control. */
.cr-visually-hidden {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0;
  border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
.cr-sync {
  display: flex; align-items: flex-start; gap: 8px; margin-top: 14px;
  border: 1px solid color-mix(in srgb, var(--cr-tone) 28%, var(--cr-border));
  border-radius: 10px; padding: 8px 11px; font-size: 11.5px; line-height: 1.5;
  background: color-mix(in srgb, var(--cr-tone) 8%, transparent);
  color: var(--cr-text);
}
.cr-sync-dot { width: 6px; height: 6px; margin-top: 6px; border-radius: 50%; flex: 0 0 auto; background: var(--cr-tone); }
.cr-sync-ok { --cr-tone: var(--cr-ok); }
.cr-sync-warn { --cr-tone: var(--cr-warn); }
.cr-sync-error { --cr-tone: var(--cr-error); }
.cr-hero {
  --cr-tone: var(--cr-brand);
  position: relative; overflow: hidden; margin-top: 20px;
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 18px;
  padding: 20px 22px; border-radius: 16px;
  border: 1px solid color-mix(in srgb, var(--cr-tone) 25%, var(--cr-border));
  background:
    radial-gradient(620px 190px at 96% 0%, color-mix(in srgb, var(--cr-tone) 14%, transparent), transparent 70%),
    linear-gradient(105deg, color-mix(in srgb, var(--cr-tone) 7%, var(--cr-card)), var(--cr-card));
  box-shadow: 0 10px 30px color-mix(in srgb, var(--cr-tone) 6%, transparent);
}
.cr-hero::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px;
  background: linear-gradient(90deg, var(--cr-tone), transparent 76%); opacity: .62;
}
.cr-hero-copy { min-width: 0; }
.cr-hero-kicker {
  display: inline-flex; align-items: center; gap: 5px;
  color: var(--cr-tone); font-size: 10px; font-weight: 750; letter-spacing: .11em;
}
.cr-hero-name-row { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; min-width: 0; margin-top: 4px; }
.cr-hero-name { margin: 4px 0 0; font-size: 20px; line-height: 1.2; font-weight: 680; letter-spacing: -.02em; }
.cr-hero-name-row .cr-hero-name { margin-top: 0; }
.cr-hero-account-inline { color: var(--cr-sub); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 360px; }
.cr-hero-desc { margin: 6px 0 0; max-width: 620px; color: var(--cr-sub); font-size: 12px; line-height: 1.55; }
.cr-hero-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.cr-chip {
  display: inline-flex; align-items: center; gap: 5px;
  height: 24px; padding: 0 8px; border-radius: 7px;
  border: 1px solid var(--cr-border); background: color-mix(in srgb, var(--cr-card) 72%, transparent);
  color: var(--cr-sub); font-size: 10.5px; font-weight: 550; white-space: nowrap;
}
.cr-chip-tone { color: var(--cr-tone); border-color: color-mix(in srgb, var(--cr-tone) 26%, var(--cr-border)); background: color-mix(in srgb, var(--cr-tone) 8%, transparent); }
.cr-hero-side { display: flex; flex-direction: column; align-items: flex-end; gap: 7px; text-align: right; }
.cr-count { display: flex; align-items: baseline; gap: 4px; color: var(--cr-tone); }
.cr-count b { font-size: 42px; line-height: .95; font-weight: 720; letter-spacing: -.06em; font-variant-numeric: tabular-nums; }
.cr-count span { color: var(--cr-sub); font-size: 11px; font-weight: 650; }
.cr-count-note { color: var(--cr-sub); font-size: 10.5px; margin-bottom: 4px; }
.cr-hero-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 12px; }
.cr-hero-art-wrap { position: relative; width: 130px; height: 112px; display: flex; align-items: center; justify-content: center; }
.cr-hero-art { color: var(--cr-tone); opacity: .13; }
.cr-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin-top: 14px; }
.cr-stat {
  --cr-tone: var(--cr-brand);
  min-width: 0; padding: 12px 14px 11px; border-radius: 12px;
  border: 1px solid var(--cr-border); background: color-mix(in srgb, var(--cr-card) 86%, transparent);
}
.cr-stat-label { display: flex; align-items: center; gap: 5px; color: var(--cr-sub); font-size: 10.5px; white-space: nowrap; }
.cr-stat-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--cr-tone); flex: 0 0 auto; }
.cr-stat-value { margin-top: 3px; font-size: 22px; line-height: 1.16; font-weight: 690; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.cr-stat-note { margin-top: 2px; color: var(--cr-sub); font-size: 10px; opacity: .86; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cr-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 20px; }
.cr-filters {
  display: inline-flex; align-items: center; gap: 2px; padding: 2px;
  border: 1px solid var(--cr-border); border-radius: 999px; background: var(--cr-card2);
  max-width: 100%;
}
.cr-filter {
  display: inline-flex; align-items: center; gap: 5px;
  height: 27px; padding: 0 11px; border: 0; border-radius: 999px;
  background: transparent; color: var(--cr-sub); font-size: 11.5px; font-weight: 550;
  white-space: nowrap; cursor: pointer; transition: background-color .15s, color .15s;
}
.cr-filter:hover { color: var(--cr-text); }
.cr-filter[aria-selected="true"] { background: var(--cr-card); color: var(--cr-text); box-shadow: 0 1px 3px rgba(0,0,0,.12); }
.cr-filter:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: 1px; }
.cr-filter-count { opacity: .5; font-size: 10px; font-variant-numeric: tabular-nums; }
.cr-tools { display: flex; align-items: center; gap: 6px; }
.cr-search { position: relative; display: flex; align-items: center; width: 220px; max-width: 100%; }
.cr-search svg { position: absolute; left: 10px; color: var(--cr-sub); pointer-events: none; }
.cr-search input {
  width: 100%; height: 31px; padding: 0 12px 0 31px;
  border: 1px solid var(--cr-border); border-radius: 999px;
  background: var(--cr-card); color: var(--cr-text);
  font-size: 12px; outline: none;
}
.cr-search input::placeholder { color: var(--cr-sub); opacity: .72; }
.cr-search input:focus { border-color: color-mix(in srgb, var(--cr-brand) 55%, var(--cr-border2)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--cr-brand) 12%, transparent); }
.cr-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
.cr-card {
  --cr-tone: var(--cr-brand);
  position: relative; overflow: hidden;
  display: flex; flex-direction: column; gap: 10px;
  padding: 15px 16px 13px; border: 1px solid var(--cr-border); border-radius: 14px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--cr-tone) 5%, transparent), transparent 58%),
    var(--cr-card);
  animation: cr-rise .3s cubic-bezier(.2,.7,.2,1) both;
  transition: border-color .16s, box-shadow .16s, transform .16s;
}
.cr-card:hover { border-color: color-mix(in srgb, var(--cr-tone) 30%, var(--cr-border2)); box-shadow: 0 10px 26px color-mix(in srgb, var(--cr-tone) 8%, transparent); transform: translateY(-1px); }
.cr-card.cr-tone-draft { border-style: dashed; background: color-mix(in srgb, var(--cr-card) 84%, transparent); }
.cr-tone-brand { --cr-tone: var(--cr-brand); }
.cr-tone-warn { --cr-tone: var(--cr-warn); }
.cr-tone-error { --cr-tone: var(--cr-error); }
.cr-tone-idle { --cr-tone: var(--cr-idle); }
.cr-tone-draft { --cr-tone: var(--cr-sub); }
.cr-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.cr-ident { display: flex; align-items: center; gap: 9px; min-width: 0; }
.cr-tile {
  width: 34px; height: 34px; border-radius: 10px; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center;
  color: var(--cr-brand); font-size: 11px; font-weight: 760; letter-spacing: .02em;
  border: 1px solid color-mix(in srgb, var(--cr-brand) 18%, var(--cr-border));
  background: linear-gradient(145deg, color-mix(in srgb, var(--cr-brand) 16%, var(--cr-card2)), color-mix(in srgb, var(--cr-brand) 6%, var(--cr-card2)));
}
/* A platform mark keeps its own colour, so it must not pick up the tile's
   brand tint (or the muted tint a connector card gives a placeholder tile). */
.cr-tile-brand {
  position: relative;
  padding: 0;
  overflow: hidden;
  border-color: color-mix(in srgb, #fff 12%, transparent);
  background: var(--cr-card2);
}
/* The initials sit under the mark, in the ordinary tile's type. They are what
   is left if the image never paints: a broken image still draws its own glyph,
   so the tile would otherwise show that instead of the platform's letters. */
.cr-tile-fallback {
  color: var(--cr-brand);
  font-size: 11px; font-weight: 760; letter-spacing: .02em;
}
/* The image fills the tile. contain, not cover: the CodeArts mark is not
   square, and cover would crop it. It sits on the fallback rather than
   replacing it, so it must be positioned over it. */
.cr-tile-img {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  display: block;
  object-fit: contain;
}
/* A failed image is hidden, not removed: it has to stay mounted to be what
   retries, but an empty-alt broken image still paints a glyph of its own, and
   that glyph would cover the initials it is meant to fall back to. */
.cr-tile-img-off { visibility: hidden; }
.cr-ident-text { min-width: 0; }
.cr-service { font-size: 13.5px; font-weight: 650; letter-spacing: -.01em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cr-account { margin-top: 1px; color: var(--cr-sub); font-size: 10.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 210px; }
.cr-badge {
  display: inline-flex; align-items: center; flex: 0 0 auto;
  height: 20px; padding: 0 7px; border-radius: 999px;
  color: var(--cr-tone); background: color-mix(in srgb, var(--cr-tone) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--cr-tone) 24%, transparent);
  font-size: 10px; font-weight: 650; white-space: nowrap;
}
.cr-amount { display: flex; align-items: baseline; gap: 5px; flex-wrap: wrap; }
.cr-amount b { font-size: 26px; line-height: 1; font-weight: 700; letter-spacing: -.035em; font-variant-numeric: tabular-nums; }
.cr-amount span { color: var(--cr-sub); font-size: 10.5px; }
.cr-amount em { color: var(--cr-sub); font-size: 10.5px; font-style: normal; opacity: .8; }
.cr-meter { height: 4px; border-radius: 999px; background: color-mix(in srgb, var(--cr-tone) 13%, transparent); overflow: hidden; }
.cr-meter i { display: block; height: 100%; border-radius: inherit; background: var(--cr-tone); opacity: .82; }
.cr-meta { display: flex; align-items: center; gap: 5px; min-width: 0; color: var(--cr-sub); font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cr-meta svg { flex: 0 0 auto; opacity: .8; }
.cr-sep { font-style: normal; opacity: .45; }
.cr-days { color: var(--cr-tone); font-weight: 600; }
.cr-note {
  margin: 0; color: var(--cr-sub); font-size: 11px; line-height: 1.5;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.cr-lot-note {
  margin: -2px 0 0; padding: 3px 8px; align-self: flex-start; max-width: 100%;
  border-radius: 6px;
  border: 1px dashed color-mix(in srgb, var(--cr-warn) 40%, transparent);
  background: color-mix(in srgb, var(--cr-warn) 9%, transparent);
  color: var(--cr-warn);
  font-size: 10.5px; font-weight: 560; letter-spacing: .01em; line-height: 1.35;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.cr-card-foot { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 9px; border-top: 1px solid var(--cr-border); }
.cr-origin { display: inline-flex; align-items: center; gap: 5px; color: var(--cr-sub); font-size: 9.5px; opacity: .82; }
.cr-origin-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--cr-tone); opacity: .8; }
/* Connector cards live in the same grid as the credit cards, so "not
   installed" and "installed but off" are stated where the missing credits
   would be. There is no separate list section any more. */
.cr-card-conn {
  /* A connector with nothing to report reads as a placeholder, not as data:
     dashed edge, no rise animation, no tone glow. */
  border-style: dashed;
  background: color-mix(in srgb, var(--cr-card) 78%, transparent);
  animation: none;
}
.cr-card-conn:hover {
  border-style: dashed;
  border-color: color-mix(in srgb, var(--cr-tone) 34%, var(--cr-border2));
  box-shadow: none;
  transform: none;
}
/* Only the placeholder tile is muted on a connector card; a real platform mark
   keeps its brand colour, because that is what makes the row scannable. */
.cr-card-conn .cr-tile:not(.cr-tile-brand) {
  color: var(--cr-idle);
  border-color: var(--cr-border);
  background: color-mix(in srgb, var(--cr-card2) 90%, transparent);
}
.cr-conn-body { display: flex; align-items: flex-start; min-height: 38px; }
.cr-conn-hint { margin: 0; color: var(--cr-sub); font-size: 11px; line-height: 1.55; }
.cr-conn-action { margin-left: auto; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
/* One row, one height: whatever the row's tallest card needs, every card in it
   takes, so the grid reads as a table instead of a ragged column. The extra
   height lands above the foot, which stays pinned to the bottom edge (the foot
   rule below already carries margin-top: auto). Connector placeholders stretch
   with the credit cards for the same reason: a short dashed box beside a tall
   credit card is exactly the uneven row this rule removes. */
.cr-grid { align-items: stretch; }
.cr-card-actions { margin-left: auto; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.cr-card-switch { height: 23px; padding: 0 9px; font-size: 10.5px; }
.cr-card-switch svg { opacity: .75; }
.cr-src-repo {
  color: var(--cr-sub); font-size: 10px; opacity: .72; text-decoration: none;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 320px;
}
.cr-src-repo:hover { opacity: 1; text-decoration: underline; text-underline-offset: 2px; }
.cr-src-btn { height: 26px; padding: 0 11px; font-size: 11px; flex: 0 0 auto; }
.cr-src-outcome { font-size: 10px; line-height: 1.45; margin-top: 1px; }
.cr-src-outcome-ok { color: var(--cr-ok); }
.cr-src-outcome-error { color: var(--cr-error); }
.cr-origin-ver { font-variant-numeric: tabular-nums; opacity: .78; }
/* The update action sits beside the card's own action and is the only
   brand-tinted control in the foot, so "there is a newer version" reads at a
   glance without a second badge competing with the state badge. */
.cr-update-btn {
  border-color: color-mix(in srgb, var(--cr-brand) 42%, var(--cr-border));
  color: var(--cr-brand);
  background: color-mix(in srgb, var(--cr-brand) 9%, transparent);
}
.cr-update-btn:hover:not(:disabled) {
  color: var(--cr-brand);
  border-color: color-mix(in srgb, var(--cr-brand) 58%, var(--cr-border));
  background: color-mix(in srgb, var(--cr-brand) 15%, transparent);
}
.cr-update-ver { font-variant-numeric: tabular-nums; opacity: .72; }
/* The update dialog: a plain card over a dimmed page, the steps in a recessed
   panel, one action at the bottom. It stays open while the Host works — the
   close control is disabled — because closing it would hide the only place
   the outcome is reported. */
.cr-modal-scrim {
  position: fixed; inset: 0; z-index: 80;
  display: flex; align-items: center; justify-content: center;
  padding: 24px;
  background: color-mix(in srgb, #000 32%, transparent);
  animation: cr-fade-in .14s ease-out;
}
.cr-modal {
  width: min(420px, 100%); outline: none;
  display: flex; flex-direction: column;
  border: 1px solid var(--cr-border); border-radius: 16px;
  background: var(--cr-card);
  box-shadow: 0 24px 64px color-mix(in srgb, #000 34%, transparent), 0 2px 10px color-mix(in srgb, #000 16%, transparent);
  animation: cr-modal-in .16s ease-out;
}
.cr-modal-head {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 14px 14px 0 18px;
}
.cr-modal-title { margin: 0; font-size: 14.5px; font-weight: 650; letter-spacing: -.01em; }
.cr-modal-close {
  width: 28px; height: 28px; flex: 0 0 auto;
  display: flex; align-items: center; justify-content: center;
  border: 0; border-radius: 8px; background: transparent; color: var(--cr-sub);
  cursor: pointer; transition: color .15s, background-color .15s;
}
.cr-modal-close:hover:not(:disabled) {
  color: var(--cr-text);
  background: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--cr-text) 8%, transparent));
}
.cr-modal-close:disabled { opacity: .4; cursor: default; }
.cr-modal-close:focus-visible, .cr-modal-action:focus-visible { outline: 2px solid var(--cr-brand); outline-offset: 2px; }
.cr-modal-steps {
  margin: 12px 18px 0; padding: 4px 12px;
  border: 1px solid var(--cr-border); border-radius: 12px;
  background: var(--cr-card2);
}
.cr-step {
  display: flex; align-items: center; gap: 9px;
  min-height: 36px; color: var(--cr-text);
  font-size: 12px; line-height: 1.4;
}
.cr-step-icon {
  width: 16px; height: 16px; flex: 0 0 auto; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
}
.cr-step-icon .cr-spin { width: 11px; height: 11px; border-width: 1.5px; }
.cr-step-done .cr-step-icon { color: var(--cr-ok); background: color-mix(in srgb, var(--cr-ok) 16%, transparent); }
.cr-step-active .cr-step-icon { color: var(--cr-brand); }
.cr-step-active .cr-step-label { font-weight: 560; }
.cr-step-pending { color: var(--cr-sub); }
.cr-step-pending .cr-step-icon { border: 1.5px solid var(--cr-border2); }
.cr-step-error .cr-step-icon { color: var(--cr-error); background: color-mix(in srgb, var(--cr-error) 15%, transparent); }
.cr-modal-note { margin: 10px 18px 0; color: var(--cr-sub); font-size: 11.5px; line-height: 1.55; }
.cr-modal-note-done { color: var(--cr-ok); }
.cr-modal-note-error { color: var(--cr-error); }
.cr-modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 14px 18px 16px; }
.cr-modal-action { min-width: 84px; height: 30px; }
.cr-empty {
  display: flex; flex-direction: column; align-items: center; gap: 10px;
  margin-top: 18px;
  padding: 38px 24px; border-radius: 18px; text-align: center;
  border: 1px dashed color-mix(in srgb, var(--cr-brand) 30%, var(--cr-border2));
  background:
    radial-gradient(600px 220px at 50% -10%, color-mix(in srgb, var(--cr-brand) 10%, transparent), transparent 70%),
    var(--cr-card);
}
.cr-empty-icon {
  width: 54px; height: 54px; border-radius: 17px; display: flex; align-items: center; justify-content: center;
  color: var(--cr-brand); border: 1px solid color-mix(in srgb, var(--cr-brand) 20%, var(--cr-border));
  background: color-mix(in srgb, var(--cr-brand) 10%, transparent);
}
.cr-empty h2 { margin: 2px 0 0; font-size: 18px; font-weight: 680; letter-spacing: -.02em; }
.cr-empty p { margin: 0; max-width: 540px; color: var(--cr-sub); font-size: 12px; line-height: 1.65; }
.cr-empty-actions { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; margin-top: 5px; }
.cr-empty-small { padding: 28px 18px; gap: 6px; margin-top: 14px; }
.cr-empty-small h2 { font-size: 15px; }
.cr-hint { color: var(--cr-sub); font-size: 9.5px; opacity: .7; margin-top: -1px; }
@keyframes cr-pop { from { opacity: 0; transform: translateY(8px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes cr-rise { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
@keyframes cr-rotate { to { transform: rotate(360deg); } }
@keyframes cr-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes cr-modal-in { from { opacity: 0; transform: translateY(6px) scale(.99); } to { opacity: 1; transform: none; } }

@media (max-width: 880px) {
  .cr-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .cr-grid { grid-template-columns: 1fr; }
  .cr-hero { grid-template-columns: 1fr; }
  .cr-hero-side { flex-direction: row; align-items: center; justify-content: space-between; text-align: left; }
  .cr-count-note { margin-bottom: 0; }
  .cr-hero-art-wrap { display: none; }
}
@media (max-width: 560px) {
  .cr-page { padding: 20px 14px 28px; }
  .cr-head-actions { align-items: flex-start; width: 100%; }
  .cr-head-buttons { justify-content: flex-start; }
  .cr-head-meta { justify-content: flex-start; }
  .cr-title { font-size: 20px; }
  .cr-hero { padding: 16px; margin-top: 14px; }
  .cr-count b { font-size: 34px; }
  .cr-toolbar { align-items: stretch; }
  .cr-filters { overflow-x: auto; }
  .cr-tools { width: 100%; }
  .cr-search { width: 100%; }
  .cr-card { padding: 13px 14px 11px; }
  .cr-account { max-width: 160px; }
}
@media (prefers-reduced-motion: reduce) {
  .cr-card, .cr-auto-menu, .cr-modal, .cr-modal-scrim { animation: none; }
  .cr-card:hover { transform: none; }
  .cr-spin { animation-duration: 1.4s; }
}
`;

    function apply(ctx) {
      ctx.effect(function () {
        return ctx.locale.register(NS, { zh: ZH, en: EN });
      }, 'dsh-connect-hub: locale');

      ctx.effect(function () {
        const style = document.createElement('style');
        style.setAttribute('data-dsh-connect-hub', 'pill');
        style.textContent = PILL_CSS;
        document.head.appendChild(style);
        return function () {
          if (style.parentNode) style.parentNode.removeChild(style);
        };
      }, 'dsh-connect-hub: pill styles');

      const t = ctx.locale.bind(NS);
      localeT = t;

      function backToConversation() {
        const layout = ctx.get('layout');
        if (layout && typeof layout.selectPanel === 'function') layout.selectPanel(null);
      }

      function pageProps() {
        return { t: t, backToConversation: backToConversation };
      }

      ctx.slots.inject('main', function () {
        return ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: pageProps
        }, Page);
      });

      ctx.slots.inject('sidebar.panellist', function () {
        return ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 30,
          label: function () { return t('panelLabel'); },
          locale: NS
        }, RadarIcon);
      });

      /* Compact trigger beside the composer, opening the summary popup. */
      function openPanel() {
        const layout = ctx.get('layout');
        if (layout && typeof layout.selectPanel === 'function') {
          try {
            layout.selectPanel(PANEL_ID);
          } catch (error) {
            /* The panel slot is gone (plugin disabled); stay in the chat. */
          }
        }
      }

      ctx.slots.inject('conversation.composer.dock', function () {
        return ctx.slots.register({
          name: 'conversation.composer.dock',
          id: PANEL_ID,
          order: 20,
          locale: NS
        }, function ComposerPill() {
          return h(CreditPill, { t: ctx.locale.bind(NS), openPanel: openPanel });
        });
      });
    }

    return { name: NS, inject: ['slots', 'locale'], apply: apply };
  }
});