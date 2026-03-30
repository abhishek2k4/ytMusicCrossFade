// YouTube Music Crossfade Extension - Popup Script

const enableSwitch = document.getElementById('enableSwitch');
const durationSlider = document.getElementById('durationSlider');
const durationValue = document.getElementById('durationValue');
const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const statusMessage = document.getElementById('statusMessage');

// Load current settings
function loadSettings() {
  chrome.storage.sync.get(['crossfadeDuration', 'enabled'], (result) => {
    durationSlider.value = result.crossfadeDuration || 5;
    enableSwitch.checked = result.enabled !== false;
    updateDurationDisplay();
  });
}

// Update duration display
function updateDurationDisplay() {
  durationValue.textContent = parseFloat(durationSlider.value).toFixed(1) + 's';
}

// Save settings
function saveSettings() {
  const duration = parseFloat(durationSlider.value);
  const enabled = enableSwitch.checked;

  chrome.storage.sync.set({
    crossfadeDuration: duration,
    enabled: enabled
  }, () => {
    showStatus('Settings saved!', 'success');
    console.log(`[YT Crossfade Popup] Settings saved - Duration: ${duration}s, Enabled: ${enabled}`);
  });
}

// Reset to defaults
function resetSettings() {
  durationSlider.value = 5;
  enableSwitch.checked = true;
  updateDurationDisplay();
  saveSettings();
  showStatus('Reset to defaults', 'info');
}

// Show status message
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = 'status-message show ' + type;
  
  setTimeout(() => {
    statusMessage.classList.remove('show');
  }, 3000);
}

// Event listeners
durationSlider.addEventListener('input', updateDurationDisplay);
saveBtn.addEventListener('click', saveSettings);
resetBtn.addEventListener('click', resetSettings);

// Auto-save on toggle
enableSwitch.addEventListener('change', saveSettings);

// Load settings when popup opens
loadSettings();
