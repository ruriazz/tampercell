/** @type {import('jest').Config} */
export default {
  // Use TypeScript preset
  preset: 'ts-jest/presets/default-esm',
  
  // Test environment
  testEnvironment: 'jsdom',
  
  // Enable ESM support
  extensionsToTreatAsEsm: ['.ts'],
  
  // File extensions to consider
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  
  // Transform files
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      useESM: true,
      tsconfig: {
        module: 'ES2022',
        moduleResolution: 'Node',
        target: 'ES2022',
        isolatedModules: true,
        allowImportingTsExtensions: false,
        noEmit: true
      }
    }]
  },
  
  // Module name mapping for path resolution
  moduleNameMapper: {
    '^@types$': '<rootDir>/src/@types/index.ts',
    '^@types/(.*)$': '<rootDir>/src/@types/$1.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
    // Handle CSS imports
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy'
  },
  
  // Test file patterns
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.test.(ts|tsx|js)',
    '<rootDir>/src/**/*.test.(ts|tsx|js)',
    '<rootDir>/tests/**/*.test.(ts|tsx|js)'
  ],
  
  // Files to ignore
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/dist/',
    '<rootDir>/docs/'
  ],
  
  // Coverage settings
  collectCoverage: false,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/@types/**/*',
    '!src/**/__tests__/**/*',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/*.spec.{ts,tsx}'
  ],
  
  coverageReporters: ['text', 'lcov', 'html'],
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  
  // Setup files
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Extend Node.js timeout for async tests
  testTimeout: 10000,
  
  // Resolve modules
  resolver: undefined,
  
  // Handle Node.js modules in ESM
  transformIgnorePatterns: [
    'node_modules/(?!(.*\\.mjs$))'
  ]
};