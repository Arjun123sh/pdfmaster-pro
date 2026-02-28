import * as LucideIcons from "lucide-react";
import { LucideIcon } from "lucide-react";

// Utility to get icon component by name
export function getIconByName(name: string): LucideIcon {
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;
  return icons[name] || LucideIcons.FileText;
}
