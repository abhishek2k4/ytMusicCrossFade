// YouTube Music Crossfade Extension - Content Script

// State management
let video = null;
let crossfadduration = 5; // default 5 seconds
let crossfadeEnabled = true;
let previousVolume = 1.0;
let targetVolume = 1.0;
let isTransitioning = false;
let isFading = false;
let currentFadeStartTime = null;
let fadeStartVolume = 0;
let fadeEndVolume = 1;
let fadeType = 'in'; // 'in' or 'out'
let previousVideoSrc = null;
let animationId = null;
let crossfadeTriggered = false;
let lastCheckedTime = 0;

// Initialize extension
function init() {
  chrome.storage.sync.get(['crossfadeDuration', 'enabled'], (result) => {
    crossfadduration = result.crossfadeDuration || 5;
    crossfadeEnabled = result.enabled !== false;
    console.log(`[YT Crossfade] Initialized - Duration: ${crossfadduration}s, Enabled: ${crossfadeEnabled}`);
  });

  // Wait for video element to load
  waitForVideoElement();
}

// Wait for the video element to be available
function waitForVideoElement() {
  const checkInterval = setInterval(() => {
    video = document.querySelector('video');
    if (video) {
      clearInterval(checkInterval);
      console.log('[YT Crossfade] Video element found');
      setupVideoListeners();
    }
  }, 500);
}

// Setup listeners on video element for transition detection
function setupVideoListeners() {
  if (!video) return;

  // Monitor playback time to trigger crossfade before song ends
  video.addEventListener('timeupdate', onTimeUpdate);
  
  // Monitor for song changes to reset state
  video.addEventListener('loadstart', onSongChange);
  video.addEventListener('playing', onSongChange);

  // Monitor for play events during fading
  video.addEventListener('play', onPlay);
  video.addEventListener('pause', onPause);
  
  // Setup mutation observer to detect manual skip button clicks
  setupManualSkipDetection();
}

// Monitor playback time to trigger crossfade before song ends
function onTimeUpdate() {
  if (!crossfadeEnabled || !video || crossfadeTriggered) return;
  
  const currentTime = video.currentTime;
  const duration = video.duration;
  
  // Skip if duration not available or invalid
  if (!duration || isNaN(duration) || duration === Infinity) return;
  
  // Calculate time remaining
  const timeRemaining = duration - currentTime;
  
  // Check if song is too short for crossfade
  if (duration < crossfadduration * 2) {
    // Song too short, skip crossfade
    return;
  }
  
  // Trigger crossfade when time remaining equals crossfade duration (with small buffer)
  if (timeRemaining <= crossfadduration + 0.1 && timeRemaining > 0) {
    // Prevent multiple triggers
    if (currentTime - lastCheckedTime < 0.5) return;
    lastCheckedTime = currentTime;
    
    console.log(`[YT Crossfade] Crossfade trigger point reached - Time remaining: ${timeRemaining.toFixed(2)}s`);
    triggerCrossfade();
  }
}

// Reset state when new song starts
function onSongChange() {
  // Reset crossfade trigger flag for next song
  if (video && video.currentTime < 0.5) {
    // If we're transitioning (we triggered the next song), start the crossfade
    if (isTransitioning && !isFading) {
      console.log('[YT Crossfade] New song started after trigger - beginning crossfade');
      startCrossfade();
    }
    // If we were in the middle of a crossfade and song changed
    // (due to manual skip), clean up state
    else if (isFading && !isTransitioning) {
      console.log('[YT Crossfade] Manual skip detected during crossfade - resetting state');
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
      isFading = false;
      video.volume = 1.0;
      crossfadeTriggered = false;
      lastCheckedTime = 0;
    }
    // Normal new song (not triggered by us)
    else if (!isTransitioning && !isFading) {
      crossfadeTriggered = false;
      lastCheckedTime = 0;
      console.log('[YT Crossfade] New song detected - Ready for next crossfade');
    }
  }
}

// Setup detection for manual skip button clicks
function setupManualSkipDetection() {
  // Add click listeners to next/previous buttons
  const addClickListeners = () => {
    const nextButton = findNextButton();
    const prevButton = findPreviousButton();
    
    if (nextButton && !nextButton.hasAttribute('data-crossfade-listener')) {
      nextButton.setAttribute('data-crossfade-listener', 'true');
      nextButton.addEventListener('click', handleManualSkip);
    }
    
    if (prevButton && !prevButton.hasAttribute('data-crossfade-listener')) {
      prevButton.setAttribute('data-crossfade-listener', 'true');
      prevButton.addEventListener('click', handleManualSkip);
    }
  };
  
  // Initial setup
  addClickListeners();
  
  // Re-check periodically in case buttons are recreated
  setInterval(addClickListeners, 2000);
}

// Find the previous button in YouTube Music UI
function findPreviousButton() {
  const selectors = [
    'ytmusic-player-bar .previous-button',
    '[aria-label="Previous"]',
    '.previous-button',
    'button[title="Previous"]',
    '#left-controls .previous-button'
  ];
  
  for (const selector of selectors) {
    const button = document.querySelector(selector);
    if (button && !button.disabled) {
      return button;
    }
  }
  
  const buttons = document.querySelectorAll('button');
  for (const button of buttons) {
    const ariaLabel = button.getAttribute('aria-label');
    const title = button.getAttribute('title');
    if ((ariaLabel && ariaLabel.toLowerCase().includes('previous')) ||
        (title && title.toLowerCase().includes('previous'))) {
      if (!button.disabled) {
        return button;
      }
    }
  }
  
  return null;
}

// Handle manual skip button clicks
function handleManualSkip(event) {
  // Only handle if we're currently in a crossfade
  if (!isTransitioning && !isFading) return;
  
  console.log('[YT Crossfade] Manual skip detected during crossfade - cancelling fade');
  
  // Cancel any ongoing animation
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  
  // Reset state
  isFading = false;
  isTransitioning = false;
  crossfadeTriggered = false;
  video.volume = 1.0;
}

// Trigger crossfade by clicking next button
function triggerCrossfade() {
  if (crossfadeTriggered || isTransitioning) return;
  
  console.log('[YT Crossfade] Triggering early song transition for crossfade');
  crossfadeTriggered = true;
  isTransitioning = true;
  
  // Store current volume
  previousVolume = video.volume;
  
  // Try to find and click the next button
  const nextButton = findNextButton();
  if (nextButton) {
    console.log('[YT Crossfade] Clicking next button programmatically');
    nextButton.click();
    
    // Don't start crossfade here - wait for onSongChange to detect new song
    // and then start the crossfade. This ensures the new song has loaded.
    
    // Safety timeout: if new song doesn't start within 3 seconds, reset state
    setTimeout(() => {
      if (isTransitioning && !isFading) {
        console.warn('[YT Crossfade] Timeout: Next song did not start, resetting state');
        isTransitioning = false;
        crossfadeTriggered = false;
      }
    }, 3000);
  } else {
    console.warn('[YT Crossfade] Next button not found - crossfade cancelled');
    crossfadeTriggered = false;
    isTransitioning = false;
  }
}

// Find the next button in YouTube Music UI
function findNextButton() {
  // Try multiple selectors
  const selectors = [
    'ytmusic-player-bar .next-button',
    '[aria-label="Next"]',
    '.next-button',
    'button[title="Next"]',
    '#right-controls .next-button'
  ];
  
  for (const selector of selectors) {
    const button = document.querySelector(selector);
    if (button && !button.disabled) {
      return button;
    }
  }
  
  // Fallback: try finding by class patterns
  const buttons = document.querySelectorAll('button');
  for (const button of buttons) {
    const ariaLabel = button.getAttribute('aria-label');
    const title = button.getAttribute('title');
    if ((ariaLabel && ariaLabel.toLowerCase().includes('next')) ||
        (title && title.toLowerCase().includes('next'))) {
      if (!button.disabled) {
        return button;
      }
    }
  }
  
  return null;
}

// Start crossfade (called after triggering next song)
function startCrossfade() {
  if (isFading) return;
  
  console.log('[YT Crossfade] Starting crossfade - Setting volume to 0 and fading to 1.0');
  
  // Immediately set volume to 0 for next song
  video.volume = 0;
  
  // Start fade in animation
  isFading = true;
  fadeType = 'in';
  currentFadeStartTime = performance.now();
  fadeStartVolume = 0;
  fadeEndVolume = 1.0;
  
  console.log(`[YT Crossfade] Fading in from 0 to ${fadeEndVolume.toFixed(2)} over ${crossfadduration}s`);
  performFade();
}

// Smooth fade animation using requestAnimationFrame
function performFade() {
  animationId = requestAnimationFrame((now) => {
    if (!video || !isFading) return;

    const elapsed = (now - currentFadeStartTime) / 1000; // Convert to seconds
    const progress = Math.min(elapsed / crossfadduration, 1); // Clamp to 0-1

    // Linear interpolation
    const newVolume = fadeStartVolume + (fadeEndVolume - fadeStartVolume) * progress;
    video.volume = Math.max(0, Math.min(newVolume, 1)); // Clamp between 0 and 1

    // Debug logging every 500ms
    if (Math.floor(elapsed * 20) % 10 === 0) {
      const logProgress = (progress * 100).toFixed(1);
      const logVolume = video.volume.toFixed(2);
      console.log(`[YT Crossfade] CROSSFADE - Progress: ${logProgress}% | Volume: ${logVolume} | CurrentTime: ${video.currentTime.toFixed(1)}s`);
    }

    // Continue fading or finish
    if (progress < 1) {
      performFade();
    } else {
      // Fade complete
      video.volume = fadeEndVolume;
      isFading = false;
      isTransitioning = false;
      console.log(`[YT Crossfade] Crossfade complete - Volume set to ${fadeEndVolume.toFixed(2)}`);
    }
  });
}

// Handle play event
function onPlay() {
  // Resume fade if we were fading when paused
  if (isFading) {
    console.log('[YT Crossfade] Resume during fade - continuing fade');
  }
}

// Handle pause event - stop fade and restore volume if paused during transition
function onPause() {
  if (isFading) {
    // Cancel animation
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    
    // Restore volume to 1.0 to avoid stuck low volume
    video.volume = 1.0;
    isFading = false;
    isTransitioning = false;
    crossfadeTriggered = false;
    
    console.log('[YT Crossfade] Paused during crossfade - restored volume and reset state');
  }
}

// Listen for settings changes from popup
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync') {
    if (changes.crossfadeDuration) {
      crossfadduration = changes.crossfadeDuration.newValue;
      console.log(`[YT Crossfade] Duration updated to ${crossfadduration}s`);
    }
    if (changes.enabled) {
      crossfadeEnabled = changes.enabled.newValue;
      console.log(`[YT Crossfade] Enabled: ${crossfadeEnabled}`);
    }
  }
});

// Start the extension
init();
