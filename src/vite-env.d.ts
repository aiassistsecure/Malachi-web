/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AIAS_API_KEY: string
  readonly VITE_AIAS_ENDPOINT: string
  readonly VITE_AIAS_MODEL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
