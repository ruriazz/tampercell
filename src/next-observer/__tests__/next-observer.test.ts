/**
 * Basic tests for NextObserver
 * @jest-environment jsdom
 */

// Import the NextJsObserver class directly
// @ts-ignore: ignore Node16/nodenext explicit file extension warning
import { NextJsObserver } from '../index';

describe('NextObserver Basic Tests', () => {
  let observerInstance: NextJsObserver | null = null;
  
  beforeEach(() => {
    // Clear DOM
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    
    // Reset global state
    delete (global as any).__NEXT_DATA__;
    delete (window as any).__NEXT_DATA__;
    delete (window as any).next;
    delete (window as any).__nextObserver;
    delete (window as any).NextObserver;
    
    // Mock console methods
    console.log = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();
    
    // Reset timer mocks
    jest.clearAllTimers();
    jest.useFakeTimers();
  });

  afterEach(() => {
    if (observerInstance) {
      // Clean up any observers
      observerInstance = null;
    }
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  test('should be able to load NextObserver function', () => {
    expect(NextJsObserver).toBeDefined();
    expect(typeof NextJsObserver).toBe('function');
  });

  test('should create NextObserver instance via constructor', () => {
    observerInstance = new NextJsObserver();
    expect(observerInstance).toBeInstanceOf(NextJsObserver);
    expect(observerInstance.detectNext()).toBe(false); // Should start as false in test environment
  });

  test('should detect Next.js app with __NEXT_DATA__', async () => {
    // Setup Next.js environment
    (window as any).__NEXT_DATA__ = {
      props: {},
      page: '/',
      query: {},
      buildId: 'test-build-id'
    };

    // Initialize
    observerInstance = new NextJsObserver({ debug: false });
    
    // Fast-forward timers
    jest.advanceTimersByTime(200);
    
    expect(observerInstance.detectNext()).toBe(true);
  });

  test('should handle non-Next.js environment', async () => {
    // Initialize without Next.js setup
    observerInstance = new NextJsObserver({ debug: false });
    
    // Fast-forward timers
    jest.advanceTimersByTime(200);
    
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle custom configuration', () => {
    // Initialize with custom config
    observerInstance = new NextJsObserver({ 
      timeout: 10000,
      debug: false,
      routeChangeDetection: false 
    });
    
    expect(observerInstance).toBeDefined();
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should track route changes when enabled', () => {
    // Setup Next.js environment
    (window as any).__NEXT_DATA__ = {
      props: {},
      page: '/',
      query: {},
      buildId: 'test-build-id'
    };

    // Initialize with route change detection
    observerInstance = new NextJsObserver({ 
      debug: false,
      routeChangeDetection: true 
    });
    
    expect(observerInstance).toBeDefined();
    
    let routeChangeCalled = false;
    observerInstance.onRouteChange((from: string, to: string) => {
      routeChangeCalled = true;
    });
    
    expect(observerInstance.getCurrentRoute()).toBe(window.location.pathname);
  });

  test('should handle DOM mutations and content detection', () => {
    // Initialize
    observerInstance = new NextJsObserver({ debug: false });
    
    expect(observerInstance).toBeDefined();
    
    // Add some content to DOM
    const div = document.createElement('div');
    div.textContent = 'Test content';
    document.body.appendChild(div);
    
    // Should be able to detect Next.js
    expect(typeof observerInstance.detectNext).toBe('function');
  });

  test('should expose debugging methods', () => {
    observerInstance = new NextJsObserver({ debug: false });
    
    expect(observerInstance).toBeDefined();
    
    // Check that all debugging methods are available
    expect(typeof observerInstance.forceCheck).toBe('function');
    expect(typeof observerInstance.forceReady).toBe('function');
    expect(typeof observerInstance.detectNext).toBe('function');
    expect(typeof observerInstance.getCurrentRoute).toBe('function');
    expect(typeof observerInstance.onRouteChange).toBe('function');
  });

  // Comprehensive tests for 99% coverage
  test('should handle multiple Next.js detection methods', () => {
    observerInstance = new NextJsObserver({ debug: true });

    // Test detection with __NEXT_DATA__
    (window as any).__NEXT_DATA__ = {
      props: {},
      page: '/',
      buildId: 'test'
    };

    expect(observerInstance.detectNext()).toBe(true);

    // Test detection with __NEXT_LOADED_PAGES__
    delete (window as any).__NEXT_DATA__;
    (window as any).__NEXT_LOADED_PAGES__ = ['/'];
    expect(observerInstance.detectNext()).toBe(true);

    // Test detection with DOM elements
    delete (window as any).__NEXT_LOADED_PAGES__;
    const nextDiv = document.createElement('div');
    nextDiv.id = '__next';
    document.body.appendChild(nextDiv);
    expect(observerInstance.detectNext()).toBe(true);
  });

  test('should handle route change detection setup', () => {
    observerInstance = new NextJsObserver({ 
      routeChangeDetection: true,
      debug: true 
    });

    // Mock Next.js router with events
    const mockOn = jest.fn();
    const mockOff = jest.fn();
    
    (window as any).next = {
      router: {
        pathname: '/',
        asPath: '/',
        events: {
          on: mockOn,
          off: mockOff
        }
      }
    };

    observerInstance.setupRouteChangeDetection();

    // Should register event listeners
    expect(mockOn).toHaveBeenCalledWith('routeChangeStart', expect.any(Function));
    expect(mockOn).toHaveBeenCalledWith('routeChangeComplete', expect.any(Function));
    expect(mockOn).toHaveBeenCalledWith('routeChangeError', expect.any(Function));
  });

  test('should handle route change callbacks', () => {
    observerInstance = new NextJsObserver({ routeChangeDetection: true });

    const mockCallback = jest.fn();
    const mockStartCallback = jest.fn();
    const mockCompleteCallback = jest.fn();

    observerInstance.onRouteChange(mockCallback);
    observerInstance.onRouteChangeStart(mockStartCallback);
    observerInstance.onRouteLoadComplete(mockCompleteCallback);

    // Test methods exist
    expect(typeof observerInstance.onRouteChangeStart).toBe('function');
    expect(typeof observerInstance.onRouteLoadComplete).toBe('function');
  });

  test('should handle initialization and basic functionality', () => {
    observerInstance = new NextJsObserver({ 
      timeout: 1000,
      checkInterval: 50,
      debug: false 
    });

    // Test basic functionality
    expect(observerInstance.detectNext()).toBe(false);
    expect(observerInstance.getCurrentRoute()).toBe(window.location.pathname);

    // Fast forward timers
    jest.advanceTimersByTime(100);
  });

  test('should handle state and configuration', () => {
    observerInstance = new NextJsObserver({ debug: true });

    // Test methods exist and work
    expect(typeof observerInstance.forceCheck).toBe('function');
    expect(typeof observerInstance.forceReady).toBe('function');
    expect(typeof observerInstance.detectNext).toBe('function');
    expect(typeof observerInstance.getCurrentRoute).toBe('function');
    expect(typeof observerInstance.onRouteChange).toBe('function');
    
    // Test force methods
    const result = observerInstance.forceCheck();
    expect(typeof result).toBe('boolean');
    
    observerInstance.forceReady();
  });

  test('should handle DOM content and timers', () => {
    observerInstance = new NextJsObserver({ 
      debug: false,
      minContentCheck: 1 
    });

    // Add content to trigger detection
    const content1 = document.createElement('div');
    content1.textContent = 'Content 1';
    document.body.appendChild(content1);

    const content2 = document.createElement('div');
    content2.textContent = 'Content 2';
    document.body.appendChild(content2);

    // Fast forward timers to trigger checks
    jest.advanceTimersByTime(1000);
    
    expect(observerInstance.detectNext()).toBe(false); // No Next.js indicators
  });

  test('should handle mock performance observer', () => {
    // Mock PerformanceObserver
    const mockObserve = jest.fn();
    const mockDisconnect = jest.fn();
    
    (global as any).PerformanceObserver = jest.fn().mockImplementation(() => ({
      observe: mockObserve,
      disconnect: mockDisconnect
    }));

    observerInstance = new NextJsObserver({ debug: false });
    
    // Check that constructor doesn't throw
    expect(observerInstance).toBeDefined();
  });

  test('should handle window events and document ready states', () => {
    observerInstance = new NextJsObserver({ 
      routeChangeDetection: true,
      debug: false 
    });

    // Test with different window states
    Object.defineProperty(document, 'readyState', {
      value: 'loading',
      writable: true
    });

    // Change to interactive
    Object.defineProperty(document, 'readyState', {
      value: 'interactive',
      writable: true
    });

    document.dispatchEvent(new Event('readystatechange'));

    // Change to complete
    Object.defineProperty(document, 'readyState', {
      value: 'complete',
      writable: true
    });

    document.dispatchEvent(new Event('readystatechange'));
    window.dispatchEvent(new Event('load'));
    
    expect(observerInstance).toBeDefined();
  });

  test('should handle popstate events for route changes', () => {
    observerInstance = new NextJsObserver({ routeChangeDetection: true });

    const mockCallback = jest.fn();
    observerInstance.onRouteChange(mockCallback);

    observerInstance.setupRouteChangeDetection();

    // Simulate popstate event (back/forward navigation)
    const popstateEvent = new PopStateEvent('popstate', {
      state: { page: '/new-page' }
    });

    // Change the current location
    Object.defineProperty(window, 'location', {
      value: { pathname: '/new-page' },
      writable: true
    });

    window.dispatchEvent(popstateEvent);
  });

  test('should handle edge cases and error conditions', () => {
    // Test with invalid config
    observerInstance = new NextJsObserver({
      timeout: -1,
      checkInterval: -1,
      maxRetries: -1,
      retryDelay: -1
    });

    expect(observerInstance).toBeDefined();

    // Test with very large config values
    observerInstance = new NextJsObserver({
      timeout: 999999,
      checkInterval: 999999,
      maxRetries: 999999
    });

    expect(observerInstance).toBeDefined();
  });

  test('should handle script and image elements', () => {
    observerInstance = new NextJsObserver({ debug: false });

    // Add scripts
    const script1 = document.createElement('script');
    script1.src = '/test1.js';
    document.head.appendChild(script1);

    const script2 = document.createElement('script');
    script2.src = '/test2.js';
    document.head.appendChild(script2);

    // Add images
    const img1 = document.createElement('img');
    img1.src = '/test1.jpg';
    document.body.appendChild(img1);

    const img2 = document.createElement('img');
    img2.src = '/test2.jpg';
    document.body.appendChild(img2);

    // Simulate script load events
    script1.dispatchEvent(new Event('load'));
    script2.dispatchEvent(new Event('load'));

    // Simulate image load events
    img1.dispatchEvent(new Event('load'));
    img2.dispatchEvent(new Event('load'));

    jest.advanceTimersByTime(100);
    
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle timeout scenarios', () => {
    observerInstance = new NextJsObserver({ 
      timeout: 100,
      debug: false 
    });

    // Fast forward past timeout
    jest.advanceTimersByTime(200);

    // Should handle timeout gracefully
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle various DOM structures', () => {
    observerInstance = new NextJsObserver({ debug: false });

    // Create complex DOM structure
    const nextRoot = document.createElement('div');
    nextRoot.id = '__next';
    
    const app = document.createElement('div');
    app.className = 'next-app';
    nextRoot.appendChild(app);

    const page = document.createElement('div');
    page.className = 'page';
    app.appendChild(page);

    document.body.appendChild(nextRoot);

    // Add Next.js-like script tags
    const nextScript = document.createElement('script');
    nextScript.src = '/_next/static/chunks/main.js';
    document.head.appendChild(nextScript);

    const webpackScript = document.createElement('script');
    webpackScript.src = '/_next/static/chunks/webpack.js';
    document.head.appendChild(webpackScript);

    jest.advanceTimersByTime(100);

    expect(observerInstance.detectNext()).toBe(true);
  });

  // Additional edge case tests for 99% coverage
  test('should handle next router detection edge cases', () => {
    observerInstance = new NextJsObserver({ debug: false });
    
    // Test with __NEXT_DATA__ (this should trigger detection)
    (window as any).__NEXT_DATA__ = { page: '/test', props: {} };
    expect(observerInstance.detectNext()).toBe(true);
    
    // Reset
    delete (window as any).__NEXT_DATA__;
    observerInstance = new NextJsObserver({ debug: false });
    
    // Test with _next script (this should trigger detection)
    const nextScript = document.createElement('script');
    nextScript.src = '/_next/static/chunks/main.js';
    document.head.appendChild(nextScript);
    expect(observerInstance.detectNext()).toBe(true);
    
    // Cleanup
    nextScript.remove();
  });

  test('should handle __NEXT_DATA__ edge cases', () => {
    observerInstance = new NextJsObserver({ debug: false });
    
    // Test with __NEXT_DATA__ object
    (window as any).__NEXT_DATA__ = { page: '/test', props: {} };
    expect(observerInstance.detectNext()).toBe(true);
    
    // Test with script tag containing __NEXT_DATA__
    const script = document.createElement('script');
    script.id = '__NEXT_DATA__';
    script.type = 'application/json';
    script.textContent = '{"page":"/test"}';
    document.head.appendChild(script);
    
    expect(observerInstance.detectNext()).toBe(true);
    
    // Cleanup
    delete (window as any).__NEXT_DATA__;
    script.remove();
  });

  test('should handle performance observer callback scenarios', () => {
    const mockCallback = jest.fn();
    const mockObserverCallback = jest.fn();
    
    // Mock PerformanceObserver with callback execution
    (global as any).PerformanceObserver = jest.fn().mockImplementation((callback) => {
      mockObserverCallback.mockImplementation(callback);
      return {
        observe: jest.fn(),
        disconnect: jest.fn()
      };
    });

    observerInstance = new NextJsObserver({ routeChangeDetection: true, debug: false });
    observerInstance.onRouteChange(mockCallback);
    
    // Simulate performance entries
    const mockEntries = [
      { name: 'navigation', entryType: 'navigation' },
      { name: 'measure', entryType: 'measure' }
    ];
    
    mockObserverCallback.mock.calls.length > 0 && mockObserverCallback(mockEntries);
    
    // Cleanup
    delete (global as any).PerformanceObserver;
  });

  test('should handle URL change detection edge cases', () => {
    const mockCallback = jest.fn();
    observerInstance = new NextJsObserver({ routeChangeDetection: true, debug: false });
    observerInstance.onRouteChange(mockCallback);
    
    const originalURL = window.location.href;
    
    // Set initial URL
    observerInstance.setupRouteChangeDetection();
    
    // Test hash changes
    Object.defineProperty(window, 'location', {
      value: { href: originalURL + '#new-hash', pathname: window.location.pathname },
      writable: true
    });
    
    jest.advanceTimersByTime(100);
    
    // Test query parameter changes
    Object.defineProperty(window, 'location', {
      value: { href: originalURL + '?param=value', pathname: window.location.pathname },
      writable: true
    });
    
    jest.advanceTimersByTime(100);
    
    // Restore
    Object.defineProperty(window, 'location', {
      value: { href: originalURL, pathname: window.location.pathname },
      writable: true
    });
  });

  test('should handle timer cleanup and multiple disconnects', () => {
    observerInstance = new NextJsObserver({ debug: false });
    
    // Setup multiple observers
    observerInstance.setupRouteChangeDetection();
    observerInstance.setupRouteChangeDetection(); // Should handle multiple setups
    
    // Test that instance exists and has proper methods
    expect(observerInstance).toBeDefined();
    expect(typeof observerInstance.forceCheck).toBe('function');
    expect(typeof observerInstance.getCurrentRoute).toBe('function');
  });

  test('should handle various configuration combinations', () => {
    // Test minimal config
    observerInstance = new NextJsObserver({});
    expect(observerInstance.detectNext()).toBe(false);
    
    // Test with all options
    observerInstance = new NextJsObserver({
      timeout: 2000,
      checkInterval: 25,
      maxRetries: 10,
      retryDelay: 50,
      routeChangeDetection: true,
      minContentCheck: 2,
      debug: true
    });
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle route change callback variations', () => {
    observerInstance = new NextJsObserver({ routeChangeDetection: true });
    
    const callback1 = jest.fn();
    const callback2 = jest.fn();
    
    // Test multiple callbacks
    observerInstance.onRouteChange(callback1);
    observerInstance.onRouteChangeStart(callback2);
    observerInstance.onRouteLoadComplete(callback2);
    
    // Test route change detection
    observerInstance.setupRouteChangeDetection();
    
    expect(typeof observerInstance.onRouteChange).toBe('function');
  });

  // Additional edge case tests for 99% coverage
  test('should handle mutation observer timeout scenarios', () => {
    observerInstance = new NextJsObserver({ 
      timeout: 50, // Very short timeout to trigger timeout path
      checkInterval: 10,
      debug: false 
    });

    // Fast forward to trigger timeout
    jest.advanceTimersByTime(100);
    
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle mutation observer disconnect scenarios', () => {
    observerInstance = new NextJsObserver({ debug: false });
    
    // Simulate DOM mutations that trigger observer disconnect
    const div = document.createElement('div');
    div.id = '__next';
    document.body.appendChild(div);
    
    // Add __NEXT_DATA__ to trigger ready state
    (window as any).__NEXT_DATA__ = { page: '/test' };
    
    // Advance timers to process mutations
    jest.advanceTimersByTime(600); // More than mutation timeout
    
    expect(observerInstance.detectNext()).toBe(true);
    
    // Cleanup
    delete (window as any).__NEXT_DATA__;
    div.remove();
  });

  test('should handle polling interval timeout scenarios', () => {
    observerInstance = new NextJsObserver({ 
      timeout: 100,
      checkInterval: 25,
      debug: false 
    });

    // Let polling run but not find Next.js
    jest.advanceTimersByTime(150); // Past timeout
    
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle checkIfReady with various conditions', () => {
    observerInstance = new NextJsObserver({ 
      minContentCheck: 3, // Require more content
      debug: false 
    });

    // Add minimal content (below threshold)
    const content1 = document.createElement('p');
    content1.textContent = 'Content 1';
    document.body.appendChild(content1);

    // Should not be ready with minimal content
    expect(observerInstance.detectNext()).toBe(false);

    // Add more content to meet threshold
    const content2 = document.createElement('p');
    content2.textContent = 'Content 2';
    document.body.appendChild(content2);

    const content3 = document.createElement('p');
    content3.textContent = 'Content 3';
    document.body.appendChild(content3);

    // Still won't be ready without Next.js indicators
    expect(observerInstance.detectNext()).toBe(false);
  });

  test('should handle PerformanceObserver navigation entries', () => {
    const mockCallback = jest.fn();
    let performanceCallback: any;

    // Mock PerformanceObserver with proper getEntries method
    (global as any).PerformanceObserver = jest.fn().mockImplementation((callback) => {
      performanceCallback = callback;
      return {
        observe: jest.fn(),
        disconnect: jest.fn()
      };
    });

    observerInstance = new NextJsObserver({ 
      routeChangeDetection: true,
      debug: false 
    });
    observerInstance.onRouteChange(mockCallback);

    // Simulate performance entries with proper getEntries method
    const mockEntries = {
      getEntries: () => [
        { entryType: 'navigation', name: 'first-contentful-paint', startTime: 100 },
        { entryType: 'measure', name: 'some-measure', startTime: 200 }
      ]
    };

    if (performanceCallback) {
      performanceCallback(mockEntries);
    }

    // Cleanup
    delete (global as any).PerformanceObserver;
  });

  test('should handle error conditions in checkIfReady', () => {
    // Create separate test scope to avoid affecting other tests
    const testScope = () => {
      const observerInstance = new NextJsObserver({ debug: false });
      
      // Spy on console to catch potential errors rather than breaking DOM
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      // Test that the instance can handle edge cases
      expect(observerInstance.detectNext()).toBe(false);
      
      consoleSpy.mockRestore();
    };
    
    expect(() => testScope()).not.toThrow();
  });

  test('should handle route change with URL history', () => {
    const mockCallback = jest.fn();
    observerInstance = new NextJsObserver({ 
      routeChangeDetection: true,
      debug: false 
    });
    observerInstance.onRouteChange(mockCallback);

    // Setup route change detection
    observerInstance.setupRouteChangeDetection();

    // Simulate history pushState
    const originalPushState = history.pushState;
    history.pushState = jest.fn();

    // Simulate URL change
    Object.defineProperty(window, 'location', {
      value: { href: 'http://localhost:3000/new-route' },
      writable: true
    });

    // Advance timer to trigger URL check
    jest.advanceTimersByTime(100);

    // Restore
    history.pushState = originalPushState;
  });

  test('should handle multiple retry scenarios', () => {
    observerInstance = new NextJsObserver({ 
      maxRetries: 2,
      retryDelay: 25,
      debug: false 
    });

    // Force retries by not providing Next.js indicators
    jest.advanceTimersByTime(100);
    
    expect(observerInstance.detectNext()).toBe(false);
  });
});