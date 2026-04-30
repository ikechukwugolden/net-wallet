// Re-export HD primitives from the web app's implementation so all platforms
// stay in sync. Web bundlers resolve "../../../src/lib/hd" relative to this
// file. Mobile/desktop bundlers should alias @netwallet/core/hd to the same
// source until the package is fully detached.
export * from '../../../src/lib/hd';
