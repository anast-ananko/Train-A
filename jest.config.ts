import type { Config } from 'jest';

const config: Config = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],

  rootDir: '',

  testPathIgnorePatterns: ['/node_modules/', '/dist/'],

  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/src/environments/',
  ],

  testMatch: ['**/__tests__/**/*.spec.ts', '**/*.spec.ts'],

  moduleFileExtensions: ['ts', 'html', 'js', 'json'],

  collectCoverage: true,

  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.module.ts', '!src/main.ts'],

  coverageDirectory: '<rootDir>/coverage',

  watchman: true,

  moduleNameMapper: {
    '^@styles$': '<rootDir>/src/styles.scss',
    '^@core/(.*)$': '<rootDir>/src/app/core/$1',
    '^@auth/(.*)$': '<rootDir>/src/app/auth/$1',
    '^@youtube/(.*)$': '<rootDir>/src/app/youtube/$1',
    '^@shared/(.*)$': '<rootDir>/src/app/shared/$1',
    '^@store/(.*)$': '<rootDir>/src/app/redux/$1',
  },

  reporters: [
    'default',
    [
      'jest-html-reporter',
      {
        pageTitle: 'Test Report',
        outputPath: '<rootDir>/reports/test-report.html',
        includeFailureMsg: true,
        includeConsoleLog: true,
      },
    ],
  ],
};

export default config;
