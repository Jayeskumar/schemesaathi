import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const outputsPath = resolve('amplify_outputs.json');

function sendOutputs(
  request: { url?: string },
  response: { statusCode: number; setHeader: (name: string, value: string) => void; end: (body?: string) => void },
  next: () => void,
) {
  if (request.url?.split('?')[0] !== '/amplify_outputs.json') {
    next();
    return;
  }
  if (!existsSync(outputsPath)) {
    response.statusCode = 200;
    response.setHeader('content-type', 'application/json');
    response.end('{"missing":true}');
    return;
  }
  response.setHeader('content-type', 'application/json');
  response.end(readFileSync(outputsPath, 'utf8'));
}

function amplifyOutputs(): Plugin {
  return {
    name: 'amplify-outputs',
    configureServer(server) {
      server.middlewares.use(sendOutputs);
    },
    configurePreviewServer(server) {
      server.middlewares.use(sendOutputs);
    },
    closeBundle() {
      if (existsSync(outputsPath)) {
        copyFileSync(outputsPath, resolve('dist/amplify_outputs.json'));
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), amplifyOutputs()],
  server: { host: '0.0.0.0', port: 5173 },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
});
