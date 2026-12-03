const $ = (id) => document.getElementById(id);
const split = $('split');
const fields = { users: $('users'), authorUsers: $('authorUsers'), otherUsers: $('otherUsers') };
const status = $('status');

const toList = (text) => [...new Set(text.split('\n').map((s) => s.trim()).filter(Boolean))];

function showMode() {
  $('single').hidden = split.checked;
  $('splitLists').hidden = !split.checked;
}

chrome.storage.sync.get({ split: false, users: [], authorUsers: [], otherUsers: [] }, (data) => {
  split.checked = data.split;
  for (const key in fields) fields[key].value = data[key].join('\n');
  showMode();
});

// First time splitting: start both lists from the single list.
split.addEventListener('change', () => {
  if (split.checked && !fields.authorUsers.value.trim() && !fields.otherUsers.value.trim()) {
    fields.authorUsers.value = fields.otherUsers.value = fields.users.value;
  }
  showMode();
});

$('save').addEventListener('click', () => {
  const data = { split: split.checked };
  for (const key in fields) data[key] = toList(fields[key].value);
  chrome.storage.sync.set(data, () => {
    for (const key in fields) fields[key].value = data[key].join('\n');
    const n = split.checked
      ? new Set([...data.authorUsers, ...data.otherUsers]).size
      : data.users.length;
    status.textContent = `Saved ${n} user${n === 1 ? '' : 's'}.`;
    setTimeout(() => (status.textContent = ''), 2000);
  });
});
