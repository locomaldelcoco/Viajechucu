import { defineConfig, configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // Firestore rules tests need the emulator; run them with `npm run test:rules`.
    exclude: [...configDefaults.exclude, 'tests/rules/**'],
  },
});
