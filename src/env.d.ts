/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly NEXT_PUBLIC_NOTIFICACIONES_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
