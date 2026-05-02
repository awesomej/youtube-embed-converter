function extractVideoId(url) {
  // Matches youtube.com/embed/ID and youtube-nocookie.com/embed/ID
  // The ID is exactly 11 characters long
  const match = url.match(/(?:youtube(?:-nocookie)?\.com\/embed\/)([a-zA-Z0-9_-]{11})(?![a-zA-Z0-9_-])/);
  return match ? match[1] : null;
}

function createThumbnailElement(videoId, originalIframe) {
  const wrapper = document.createElement('div');
  wrapper.className = 'yt-embed-converter-wrapper';

  // Try to match the original iframe dimensions
  const rect = originalIframe.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    wrapper.style.width = `${rect.width}px`;
    wrapper.style.height = `${rect.height}px`;
  } else if (originalIframe.width || originalIframe.height) {
    // Fallback to attribute dimensions; aspectRatio handles the other axis via CSS
    if (originalIframe.width) wrapper.style.width = `${originalIframe.width}px`;
    if (originalIframe.height) wrapper.style.height = `${originalIframe.height}px`;
  }

  // Preserve computed margin from the original iframe
  const computedMargin = window.getComputedStyle(originalIframe).margin;
  if (computedMargin) {
    wrapper.style.margin = computedMargin;
  }

  // Background image
  wrapper.style.backgroundImage = `url('https://i.ytimg.com/vi/${videoId}/hqdefault.jpg')`;

  // Play button overlay
  const playButton = document.createElement('div');
  playButton.className = 'yt-embed-converter-play-btn';
  playButton.innerHTML = `<svg viewBox="0 0 68 48"><path class="yt-embed-converter-play-btn-bg" d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z"></path><path d="M 45,24 27,14 27,34" fill="#fff"></path></svg>`;

  wrapper.appendChild(playButton);

  wrapper.addEventListener('click', () => {
    window.open(`https://www.youtube.com/watch?v=${videoId}`, '_blank', 'noopener,noreferrer');
  });

  return wrapper;
}

function processIframe(iframe) {
  if (!iframe.parentNode) return;

  const src = iframe.src || '';
  const videoId = extractVideoId(src);

  if (videoId) {
    const thumbnail = createThumbnailElement(videoId, iframe);
    iframe.parentNode.replaceChild(thumbnail, iframe);
  }
}

function init() {
  // Find all existing iframes
  const iframes = document.querySelectorAll('iframe[src*="youtube.com/embed/"], iframe[src*="youtube-nocookie.com/embed/"]');
  iframes.forEach(processIframe);

  // Set up MutationObserver to catch dynamically added iframes
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.tagName === 'IFRAME') {
            const src = node.src || '';
            if (src.includes('youtube.com/embed/') || src.includes('youtube-nocookie.com/embed/')) {
              processIframe(node);
            }
          } else if (node.querySelectorAll) {
            // If a larger chunk of HTML was inserted, search inside it
            const innerIframes = node.querySelectorAll('iframe[src*="youtube.com/embed/"], iframe[src*="youtube-nocookie.com/embed/"]');
            innerIframes.forEach(processIframe);
          }
        }
      });
    });
  });

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  } else {
    // If body doesn't exist yet, observe document element
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
}

// Export for testing if in a Node environment
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { extractVideoId, processIframe, createThumbnailElement, init };
} else {
  // Run on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
