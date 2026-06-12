/**
 * TypeScript 4.5 lib.dom does not declare these; some dependencies' .d.ts files reference them.
 */
export {};

declare global {
  interface OffscreenCanvas extends EventTarget {
    readonly width: number;
    readonly height: number;
  }

  interface MediaStreamError extends DOMException {}
}
