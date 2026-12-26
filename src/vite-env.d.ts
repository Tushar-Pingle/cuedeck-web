/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_POLAR_CHECKOUT_URL?: string;
  readonly VITE_POLAR_PORTAL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
