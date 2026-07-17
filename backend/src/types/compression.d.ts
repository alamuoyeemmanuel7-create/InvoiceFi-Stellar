/**
 * Minimal ambient type declaration for the `compression` package.
 *
 * This shim is used until `@types/compression` is installed via `npm ci`.
 * It covers everything used in main.ts and can be removed once the proper
 * types package is present in node_modules.
 */
declare module 'compression' {
  import { IncomingMessage, ServerResponse } from 'http';

  interface CompressionOptions {
    /**
     * Zlib compression level (0–9, or -1 for the zlib default of 6).
     * @default -1
     */
    level?: number;
    /**
     * Only compress responses whose size is at or above this threshold (bytes).
     * @default 1024
     */
    threshold?: number | string;
    /**
     * Custom filter function. Return true to compress, false to skip.
     */
    filter?: (req: IncomingMessage, res: ServerResponse) => boolean;
    /**
     * zlib memLevel (1–9).
     * @default 8
     */
    memLevel?: number;
    /**
     * zlib strategy constant.
     */
    strategy?: number;
    /**
     * zlib windowBits.
     */
    windowBits?: number;
    /**
     * Response chunk size for the compression stream (bytes).
     * @default 16384 (16 KB)
     */
    chunkSize?: number;
  }

  /**
   * Default filter used when no custom filter is supplied.
   * Returns true for responses with a compressible Content-Type.
   */
  function filter(req: IncomingMessage, res: ServerResponse): boolean;

  /**
   * Returns an Express/Connect middleware that compresses response bodies.
   */
  function compression(
    options?: CompressionOptions,
  ): (
    req: IncomingMessage,
    res: ServerResponse,
    next: (err?: unknown) => void,
  ) => void;

  export = compression;
}
