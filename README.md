# YouTube Embed Converter

A lightweight Chrome Extension that detects embedded YouTube videos and replaces them with a clickable thumbnail. When clicked, the video opens in a new tab directly on YouTube. 

This extension is particularly useful if you browse with third-party cookies disabled, as disabled cookies will often break embedded YouTube players and leave them unplayable.

## Features

- Detects both standard (`youtube.com/embed/`) and privacy-enhanced (`youtube-nocookie.com/embed/`) iframes.
- Replaces the iframe with a responsive, high-quality video thumbnail.
- Uses a `MutationObserver` to catch videos that are added dynamically to the page (e.g., in React, Vue, or Next.js applications).
- Zero external dependencies in the core extension.

## Installation

This extension is not currently published on the Chrome Web Store, but you can load it locally:

1. Clone or download this repository.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top right corner.
4. Click the **Load unpacked** button in the top left.
5. Select the `youtube-embed-converter` directory.

The extension will now be active on all websites you visit!

## Development & Testing

While the extension itself requires no dependencies, a `package.json` is provided to run automated unit tests on the extraction logic using Jest and JSDOM.

### Running Tests

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the Jest test suite:
   ```bash
   npm test
   ```

## License

ISC License
