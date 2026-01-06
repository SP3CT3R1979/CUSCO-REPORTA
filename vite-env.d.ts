/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_KEY: string;
  // Agrega aquí más variables de entorno según sea necesario
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}