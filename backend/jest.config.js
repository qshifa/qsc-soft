/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\.tsx?$': ['ts-jest', {}],
  },
  testMatch: ['**/__tests__/**/*.ts?(x)', '**/?(*.)+(spec|test).ts?(x)']
  // Automatically clear mock calls and instances between every test
  ,clearMocks: true
  // The directory where Jest should output its coverage files
  ,coverageDirectory: 'coverage'
  // A list of paths to modules that run some code to configure or set up the testing framework before each test
  ,setupFilesAfterEnv: ['./jest.setup.js']
};
