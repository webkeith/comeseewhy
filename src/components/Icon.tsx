import { BookOpen, Compass, Footprints, HeartHandshake, Lightbulb, MessageCircleQuestion, type LucideIcon } from "lucide-react";
import type { IconName } from "@/content/site";

const icons: Record<IconName, LucideIcon> = {
  hope: HeartHandshake,
  questions: MessageCircleQuestion,
  lumen: Lightbulb,
  life: Footprints,
  gospel: BookOpen,
  unsure: Compass,
};

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  const Component = icons[name];
  return <Component size={size} strokeWidth={1.6} aria-hidden="true" focusable="false" className={className} />;
}
