const limitEl = document.getElementById('limit');
const saveBtn = document.getElementById('save');

function load() {
  chrome.storage.local.get({ monthlyLimit: 0 }, ({ monthlyLimit }) => {
    limitEl.value = monthlyLimit || '';
  });
}

saveBtn.addEventListener('click', () => {
  const val = parseFloat(limitEl.value);
  const monthlyLimit = isNaN(val) ? 0 : Math.round(val);
  chrome.storage.local.set({ monthlyLimit }, () => {
    alert('saved');
  });
});

load();
