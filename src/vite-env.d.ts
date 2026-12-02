/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "demo" or "real-preview"; see src/data/config.ts. */
  readonly VITE_DATA_MODE?: string
}
