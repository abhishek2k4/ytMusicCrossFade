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

  // Monitor readyState to detect when next song is loading
  // ReadyState: 0=HAVE_NOTHING, 1=HAVE_METADATA, 2=HAVE_CURRENT_DATA, 3=HAVE_FUTURE_DATA, 4=HAVE_ENOUGH_DATA
  video.addEventListener('loadstart', onNextSongLoadingDetected);
  
  // Also listen for playing event to catch actual song switch
  video.addEventListener('playing', onSongActuallyPlaying);
  
  // Monitor for src changes (more reliable for YTM)
  const originalSrcSetter = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src').set;
  Object.defineProperty(video, 'src', {
    set(value) {
      if (previousVideoSrc !== value && previousVideoSrc !== null) {
        console.log(`[YT Crossfade] Source changed: ${previousVideoSrc?.substring(0, 50)}... → ${value?.substring(0, 50)}...`);
        // Flag that new song is loading, but don't fade yet
        onNextSongLoadingDetected();
      }
      previousVideoSrc = value;
      originalSrcSetter.call(video, value);
    },
    get() {
      return originalSrcSetter?.call(video);
    }
  });

  // Monitor for play events during fading
  video.addEventListener('play', onPlay);
  video.addEventListener('pause', onPause);
}

// Next song detected as loading (but may not be ready yet)
function onNextSongLoadingDetected() {
  if (!crossfadeEnabled || isTransitioning) return;

  console.log('[YT Crossfade] Next song loading detected');
  
  // Don't start fade yet - wait for song to actually start playing
  // This ensures the next song is buffered and ready
}

// Called when a song actually starts playing (after being loaded)
function onSongActuallyPlaying() {
  if (!crossfadeEnabled) return;

  // Check if current time is near 0 (indicates a new song just started)
  // Also check that we're not already in a transition
  const isNewSongStart = video.currentTime < 0.5;
  const hasBufferedData = video.readyState >= 2; // HAVE_CURRENT_DATA or better
  
  if (isNewSongStart && hasBufferedData && !isTransitioning) {
    isTransitioning = true;
    console.log(`[YT Crossfade] New song detected - Ready state: ${video.readyState}, CurrentTime: ${video.currentTime.toFixed(2)}s`);
    console.log('[YT Crossfade] Starting crossfade sequence');

    // Store current volume before fade
    previousVolume = video.volume || targetVolume;
    
    // Start fade out immediately
    startFadeOut();

    // After fade out completes, start fade in
    const fadeOutDuration = crossfadduration * 1000;
    setTimeout(() => {
      if (isFading && fadeType === 'out') {
        startFadeIn();
      }
    }, fadeOutDuration);
  }
}

// Start volume fade out
function startFadeOut() {
  if (isFading && fadeType === 'out') return; // Already fading out

  if (animationId) cancelAnimationFrame(animationId);

  isFading = true;
  fadeType = 'out';
  currentFadeStartTime = performance.now();
  fadeStartVolume = video.volume || previousVolume;
  fadeEndVolume = 0;

  console.log(`[YT Crossfade] Fading out from ${fadeStartVolume.toFixed(2)} to 0 over ${crossfadduration}s`);
  
  // Safety: if next song hasn't loaded after fade duration + 2 seconds, restore volume
  const safetyTimeout = setTimeout(() => {
    if (video.currentTime < 0.5) {
      console.log('[YT Crossfade] Safety timeout: next song not loaded, restoring volume');
      video.volume = previousVolume;
      isFading = false;
      isTransitioning = false;
    }
  }, (crossfadduration + 2) * 1000);

  performFade();
}

// Start volume fade in
function startFadeIn() {
  if (isFading && fadeType === 'in') return; // Already fading in

  if (animationId) cancelAnimationFrame(animationId);

  isFading = true;
  fadeType = 'in';
  currentFadeStartTime = performance.now();
  fadeStartVolume = 0;
  fadeEndVolume = targetVolume;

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
      console.log(`[YT Crossfade] ${fadeType.toUpperCase()} - Progress: ${logProgress}% | Volume: ${logVolume} | CurrentTime: ${video.currentTime.toFixed(1)}s`);
    }

    // Continue fading or finish
    if (progress < 1) {
      performFade();
    } else {
      // Fade complete
      video.volume = fadeEndVolume;
      isFading = false;

      if (fadeType === 'out') {
        console.log(`[YT Crossfade] Fade out complete - Volume set to 0`);
      } else {
        console.log(`[YT Crossfade] Fade in complete - Volume set to ${fadeEndVolume.toFixed(2)}`);
        isTransitioning = false;
      }
    }
  });
}

// Handle play event
function onPlay() {
  // onSongActuallyPlaying handles the transition detection
  // This just ensures we don't have stuck fades on resume
  if (isFading) {
    console.log('[YT Crossfade] Resume during fade - continuing fade');
  }
}

// Handle pause event - stop fade and restore volume if paused during transition
function onPause() {
  if (isFading && fadeType === 'out') {
    // If paused during fade out, restore to previous volume
    video.volume = previousVolume;
    isFading = false;
    isTransitioning = false;
    console.log('[YT Crossfade] Paused during fade - restored volume');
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
