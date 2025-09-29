// This file is used for global test setup.

// Mock the 'pg' Pool to prevent actual database connections during tests.
jest.mock('./src/db', () => {
  const mockClient = {
    query: jest.fn(),
    release: jest.fn(),
  };
  return {
    __esModule: true,
    default: {
      connect: jest.fn(() => Promise.resolve(mockClient)),
      query: jest.fn(), // Also mock the direct query method if used
    },
  };
});
