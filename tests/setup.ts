// Global test setup for TamperCell
import '@testing-library/jest-dom';

// Mock browser APIs not provided by jsdom
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

Object.defineProperty(window, 'performance', {
  writable: true,
  value: {
    now: () => Date.now(),
    mark: () => {},
    measure: () => {},
    getEntriesByType: () => [],
    getEntriesByName: () => []
  }
});

// Mock requestAnimationFrame
global.requestAnimationFrame = (callback: FrameRequestCallback) => {
  return setTimeout(callback, 16) as any;
};

global.cancelAnimationFrame = (id: number) => {
  clearTimeout(id);
};

// Mock MutationObserver
(global as any).MutationObserver = class MutationObserver {
  constructor(public callback: MutationCallback) {}
  
  observe() {}
  disconnect() {}
  takeRecords(): MutationRecord[] { return []; }
};

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] { return []; }
  root = null;
  rootMargin = '0px';
  thresholds = [0];
};
global.IntersectionObserver = class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] { return []; }
  root = null;
  rootMargin = '0px';
  thresholds = [0];
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock PerformanceObserver
(global as any).PerformanceObserver = class PerformanceObserver {
  static supportedEntryTypes: readonly string[] = ['paint', 'navigation'];
  
  constructor(public callback: PerformanceObserverCallback) {}
  
  observe() {}
  disconnect() {}
  takeRecords(): PerformanceEntryList { return []; }
};

// Mock common browser APIs
Object.defineProperty(window, 'location', {
  writable: true,
  value: {
    href: 'http://localhost/',
    pathname: '/',
    search: '',
    hash: '',
    hostname: 'localhost',
    port: '',
    protocol: 'http:',
    origin: 'http://localhost',
    assign: () => {},
    replace: () => {},
    reload: () => {}
  }
});

// Helper to create mock history (no Jest dependency)
export const createMockHistory = () => ({
  pushState: () => {},
  replaceState: () => {},
  go: () => {},
  back: () => {},
  forward: () => {},
  length: 1,
  state: null
});

// Initialize mock history
Object.defineProperty(window, 'history', {
  writable: true,
  value: createMockHistory()
});

// Helper to reset all mocks and DOM
export const resetTestEnvironment = () => {
  document.head.innerHTML = '';
  document.body.innerHTML = '';
  
  // Clean up any global variables that might be set by our libraries
  delete (window as any).__nextObserver;
  delete (window as any).__NEXT_DATA__;
  delete (window as any).next;
  delete (window as any).NextObserver;
  delete (window as any).CustomConsole;
  
  // Reset location
  Object.defineProperty(window, 'location', {
    writable: true,
    value: {
      href: 'http://localhost/',
      pathname: '/',
      search: '',
      hash: '',
      hostname: 'localhost',
      port: '',
      protocol: 'http:',
      origin: 'http://localhost',
      assign: () => {},
      replace: () => {},
      reload: () => {}
    }
  });
  
  // Reset history
  Object.defineProperty(window, 'history', {
    writable: true,
    value: createMockHistory()
  });
};

// Helper to mock Next.js environment (no Jest dependency)
export const mockNextJsEnvironment = (options: {
  hasNextData?: boolean;
  hasNextRouter?: boolean;
  hasNextScripts?: boolean;
} = {}) => {
  const { hasNextData = true, hasNextRouter = true, hasNextScripts = true } = options;
  
  if (hasNextData) {
    (window as any).__NEXT_DATA__ = {
      props: { pageProps: {} },
      page: '/test',
      query: {},
      buildId: 'test-build-id'
    };
  }
  
  if (hasNextRouter) {
    (window as any).next = {
      router: {
        events: {
          on: () => {},
          off: () => {},
          emit: () => {}
        },
        push: () => {},
        replace: () => {},
        pathname: '/test',
        query: {}
      }
    };
  }
  
  if (hasNextScripts) {
    const script = document.createElement('script');
    script.src = '/_next/static/test/test.js';
    document.head.appendChild(script);
  }
};

// Helper to create DOM content
export const createMockContent = (options: {
  hasMainContent?: boolean;
  hasImages?: boolean;
  textLength?: number;
} = {}) => {
  const { hasMainContent = true, hasImages = false, textLength = 100 } = options;
  
  if (hasMainContent) {
    const main = document.createElement('main');
    main.textContent = 'Test content '.repeat(Math.ceil(textLength / 13));
    document.body.appendChild(main);
    
    // Add some nested content
    const section = document.createElement('section');
    section.textContent = 'Section content';
    main.appendChild(section);
  }
  
  if (hasImages) {
    const img = document.createElement('img');
    img.src = 'test.jpg';
    img.alt = 'Test image';
    Object.defineProperty(img, 'complete', { value: true });
    Object.defineProperty(img, 'naturalHeight', { value: 100 });
    document.body.appendChild(img);
  }
};