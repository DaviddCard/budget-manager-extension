chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'addSelectedAmount',
    title: 'add selected amount to budget',
    contexts: ['selection']
  });
  chrome.action.setBadgeBackgroundColor({ color: '#16a34a' });
});

async function addAmountFromSelection(selectionText) {
  const amount = parseFloat(selectionText.replace(/[^0-9.]/g, ''));
  if (isNaN(amount)) return;

  const { entries = [], monthlyLimit = 0 } = await chrome.storage.local.get(['entries', 'monthlyLimit']);
  entries.push({ item: 'context menu', amount });
  await chrome.storage.local.set({ entries });

  const total = entries.reduce((acc, e) => acc + e.amount, 0);
  if (monthlyLimit && total >= monthlyLimit) {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icon48.png',
      title: 'budget limit reached',
      message: `total is $${total.toFixed(2)} which meets or exceeds your $${monthlyLimit} limit`
    });
  }
}

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === 'addSelectedAmount' && info.selectionText) {
    addAmountFromSelection(info.selectionText);
  }
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'SHOW_TOTAL') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icon48.png',
      title: 'current total',
      message: `your total is $${msg.total}`
    });
  }
});

async function updateBadge() {
  const { entries = [] } = await chrome.storage.local.get(['entries']);
  const total = entries.reduce((a, e) => a + e.amount, 0);
  const text = total > 0 ? String(Math.floor(total)).slice(0,4) : '';
  chrome.action.setBadgeText({ text });
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.entries)) updateBadge();
});
updateBadge();
