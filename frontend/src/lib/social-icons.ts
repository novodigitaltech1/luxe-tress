import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Linkedin,
  type LucideIcon,
} from "lucide-react";

export const SOCIAL_ICON_MAP: Record<string, LucideIcon> = {
  facebook: Facebook,
  twitter: Twitter,
  instagram: Instagram,
  youtube: Youtube,
  linkedin: Linkedin,
};

export function getSocialIcon(icon: string): LucideIcon {
  return SOCIAL_ICON_MAP[icon] || Facebook;
}
