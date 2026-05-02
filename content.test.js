/**
 * @jest-environment jsdom
 */

const { extractVideoId, createThumbnailElement, processIframe } = require('./content');

describe('extractVideoId', () => {
  it('should extract video ID from standard youtube embed URL', () => {
    expect(extractVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('should extract video ID from nocookie youtube embed URL', () => {
    expect(extractVideoId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  });

  it('should extract video ID from url with query params', () => {
    expect(extractVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1')).toBe('dQw4w9WgXcQ');
  });

  it('should return null for non-embed youtube URLs', () => {
    expect(extractVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull();
  });

  it('should return null for non-youtube URLs', () => {
    expect(extractVideoId('https://www.vimeo.com/embed/12345')).toBeNull();
  });

  it('should return null for an empty string', () => {
    expect(extractVideoId('')).toBeNull();
  });

  it('should return null for an ID shorter than 11 characters', () => {
    expect(extractVideoId('https://www.youtube.com/embed/short')).toBeNull();
  });

  it('should return null for an ID longer than 11 characters', () => {
    expect(extractVideoId('https://www.youtube.com/embed/toolongvideoid123')).toBeNull();
  });
});

describe('createThumbnailElement', () => {
  function makeIframe({ width = '560', height = '315', rectWidth = 0, rectHeight = 0 } = {}) {
    const iframe = document.createElement('iframe');
    iframe.width = width;
    iframe.height = height;
    iframe.getBoundingClientRect = jest.fn(() => ({
      width: rectWidth, height: rectHeight,
      top: 0, left: 0, right: 0, bottom: 0,
    }));
    return iframe;
  }

  it('should create a wrapper div with the correct class and background image', () => {
    const wrapper = createThumbnailElement('dQw4w9WgXcQ', makeIframe());
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper.className).toBe('yt-embed-converter-wrapper');
    expect(wrapper.style.backgroundImage).toContain('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
  });

  it('should use attribute dimensions when getBoundingClientRect returns zero', () => {
    const wrapper = createThumbnailElement('dQw4w9WgXcQ', makeIframe({ width: '560', height: '315' }));
    expect(wrapper.style.width).toBe('560px');
    expect(wrapper.style.height).toBe('315px');
  });

  it('should use getBoundingClientRect dimensions when non-zero', () => {
    const wrapper = createThumbnailElement('dQw4w9WgXcQ', makeIframe({ rectWidth: 800, rectHeight: 450 }));
    expect(wrapper.style.width).toBe('800px');
    expect(wrapper.style.height).toBe('450px');
  });

  it('should contain a play button element', () => {
    const wrapper = createThumbnailElement('dQw4w9WgXcQ', makeIframe());
    expect(wrapper.querySelector('.yt-embed-converter-play-btn')).not.toBeNull();
  });

  it('should open the correct YouTube URL in a new tab when clicked', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    const wrapper = createThumbnailElement('dQw4w9WgXcQ', makeIframe());
    wrapper.click();
    expect(openSpy).toHaveBeenCalledWith(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      '_blank',
      'noopener,noreferrer'
    );
    openSpy.mockRestore();
  });
});

describe('processIframe', () => {
  it('should replace a YouTube iframe with a thumbnail wrapper', () => {
    const container = document.createElement('div');
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
    iframe.getBoundingClientRect = jest.fn(() => ({ width: 0, height: 0 }));
    container.appendChild(iframe);

    processIframe(iframe);

    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('.yt-embed-converter-wrapper')).not.toBeNull();
  });

  it('should do nothing when the iframe has no parent', () => {
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
    // No parent — should not throw
    expect(() => processIframe(iframe)).not.toThrow();
  });

  it('should do nothing for non-YouTube iframes', () => {
    const container = document.createElement('div');
    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.vimeo.com/embed/12345';
    container.appendChild(iframe);

    processIframe(iframe);

    expect(container.querySelector('iframe')).not.toBeNull();
    expect(container.querySelector('.yt-embed-converter-wrapper')).toBeNull();
  });
});
