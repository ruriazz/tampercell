import { describe, test, expect } from '@jest/globals';

describe('Jest Setup Test', () => {
  test('should run basic test', () => {
    expect(1 + 1).toBe(2);
  });

  test('should have DOM available', () => {
    expect(document).toBeDefined();
    expect(window).toBeDefined();
  });

  test('should have mocked APIs', () => {
    expect(global.IntersectionObserver).toBeDefined();
    expect(global.MutationObserver).toBeDefined();
    expect(window.matchMedia).toBeDefined();
  });
});