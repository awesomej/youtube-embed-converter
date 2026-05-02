# YouTube Embed Converter Extension

We've successfully built the YouTube Embed Converter extension! Here is a summary of the work completed.

## Changes Made
- Created `manifest.json` configured for Manifest V3.
- Implemented `content.js` to detect embedded YouTube iframes on page load and dynamically added ones using a `MutationObserver`. It extracts the `videoId` and replaces the iframe with a customized thumbnail overlay.
- Added `content.css` to style the thumbnail and a slick YouTube-style play button that turns red on hover.
- Generated and resized an icon for the extension (16x16, 48x48, 128x128) using an AI-generated asset.
- Set up a Jest test environment and verified the extraction logic with `content.test.js`.

> [!TIP]
> **Performance Note**: The extension uses a lightweight `MutationObserver` to watch for new nodes. It's designed specifically to look for newly inserted elements and `iframe` nodes to keep processing overhead to an absolute minimum on busy pages.

## Verification

### Automated Tests
The URL parsing logic passed all Jest unit tests, confirming it successfully handles standard embeds, nocookie embeds, and embeds with query parameters.

### Manual Verification Steps
You can now install this extension locally in your browser to test it:

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Turn on the **Developer mode** toggle in the top right corner.
3. Click the **Load unpacked** button.
4. Select the directory: `/Users/jacktalbot/development/youtube-embed-converter`.
5. Visit a website with YouTube embeds to see it in action!
