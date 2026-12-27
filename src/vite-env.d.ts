/// <reference types="vite/client" />

/**
 * Build-time configuration.
 *
 * Both values are optional: a build without them is a complete, working local
 * editor with the account features withheld. Only the anon key belongs here —
 * it is meant to be public and is protected by row-level security. A
 * service-role key must never reach the client bundle.
 */
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /**
   * Which brand this build wears: `studio` (default) or `bipko`. Setting it
   * to `bipko` is the merge switch — see BRAND.md.
   */
  readonly VITE_BRAND?: string;
  /**
   * Where to post a copy brief. Absent means the editor composes suggestions
   * in the browser instead, which is a working feature rather than a
   * withheld one — see `application/ai/copyWriter.ts`.
   */
  readonly VITE_AI_COPY_ENDPOINT?: string;
  /**
   * Where to post an image prompt. Absent means image generation is offered
   * as unavailable; there is no in-browser substitute for it.
   */
  readonly VITE_AI_IMAGE_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
