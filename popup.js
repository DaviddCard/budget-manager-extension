const itemEl = document.getElementById('item');
const amountEl = document.getElementById('amount');
const addBtn = document.getElementById('add');
const listEl = document.getElementById('list');
const totalEl = document.getElementById('total');
const clearBtn = document.getElementById('clear');
const notifyBtn = document.getElementById('notify');

async function getData() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ entries: [] }, (data) => resolve(data.entries));
  });
}

async function setData(entries) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ entries }, () => resolve());
  });
}

function render(entries) {
  listEl.innerHTML = '';
  let sum = 0;
  for (const { item, amount } of entries) {
    sum += amount;
    const li = document.createElement('li');
    li.textContent = `${item}: $${amount.toFixed(2)}`;
    listEl.appendChild(li);
  }
  totalEl.textContent = sum.toFixed(2);
}

async function init() {
  const entries = await getData();
  render(entries);
}

addBtn.addEventListener('click', async () => {
  const item = (itemEl.value || '').trim();
  const amount = parseFloat(amountEl.value);
  if (!item || isNaN(amount)) return;

  const entries = await getData();
  entries.push({ item, amount });
  await setData(entries);
  itemEl.value = '';
  amountEl.value = '';
  render(entries);
});

clearBtn.addEventListener('click', async () => {
  await setData([]);
  render([]);
});

notifyBtn.addEventListener('click', async () => {
  const entries = await getData();
  const total = entries.reduce((acc, e) => acc + e.amount, 0).toFixed(2);
  chrome.runtime.sendMessage({ type: 'SHOW_TOTAL', total });
});

init();
