/// <reference types="astro/client" />
/// <reference types="@astrojs/cloudflare/types.d.ts" />

declare namespace App {
  interface Locals {
    publicationTime: Date;
  }
}

declare module 'cloudflare:workers' {
  export const env: { CF_VERSION_METADATA?: { id: string } };
}
