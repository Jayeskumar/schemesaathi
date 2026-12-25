import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Every Amplify Gen 3 deployment of an app with a backend sets
 * AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY for the build; so
 * does `aws amplifygen3 local run` for the dev server. Vite inlines them here
 * (aws-amplify references/backend-page-with-login.md, step 4). Both are
 * client-safe. Without them the app runs on the phone alone.
 */
const backendUrl = process.env.AMPLIFY_BACKEND_URL ?? '';
const publishableKey = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? '';

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.AMPLIFY_BACKEND_URL': JSON.stringify(backendUrl),
    'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': JSON.stringify(publishableKey),
  },
  // No server.port: `local run` passes the first free port with --strictPort.
  server: { host: '0.0.0.0' },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
});
