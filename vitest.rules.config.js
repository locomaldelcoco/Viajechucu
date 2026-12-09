import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/rules/**/*.spec.js'],
    environment: 'node',
    fileParallelism: false,
    testTimeout: 20000,
  },
});
