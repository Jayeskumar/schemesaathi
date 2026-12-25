/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SIMPLE_TAMIL_AI?: string;
  /** Inlined from the deployment's environment by vite.config.ts. Empty without a backend. */
  readonly AMPLIFY_BACKEND_URL?: string;
  readonly AMPLIFY_BACKEND_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
