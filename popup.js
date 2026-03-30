const toggleBtn = document.getElementById('toggleBtn');
const colorizeBtn = document.getElementById('colorizeBtn');

// Get current state
chrome.runtime.sendMessage({ type: 'getState' }, (response) => {
  updateToggleUI(response.enabled);
});

toggleBtn.addEventListener('click', () => {
  const willEnable = toggleBtn.classList.contains('off');
  chrome.runtime.sendMessage({ type: 'toggle', enabled: willEnable }, (response) => {
    updateToggleUI(response.enabled);
  });
});

colorizeBtn.addEventListener('click', () => {
  colorizeBtn.textContent = 'Colorizing...';
  chrome.runtime.sendMessage({ type: 'colorizeAll' }, () => {
    colorizeBtn.textContent = 'Done!';
    setTimeout(() => { colorizeBtn.textContent = 'Colorize All Tabs'; }, 1500);
  });
});

function updateToggleUI(enabled) {
  if (enabled) {
    toggleBtn.textContent = 'Enabled';
    toggleBtn.classList.remove('off');
  } else {
    toggleBtn.textContent = 'Disabled';
    toggleBtn.classList.add('off');
  }
}
