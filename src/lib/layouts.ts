export type LayoutId = "hope-topic" | "learn-article" | "gospel" | "hope-hub" | "resources" | "mission" | "document";

const representatives: Record<string, LayoutId> = {
  "/hope/anxiety": "hope-topic",
  "/learn/empty-tomb": "learn-article",
  "/gospel": "gospel",
  "/hope": "hope-hub",
  "/resources": "resources",
  "/one-more-light": "mission",
  "/how-lumen-works": "document",
};

export const layoutFor = (path: string): LayoutId | null => representatives[path] ?? null;
