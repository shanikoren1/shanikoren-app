import type { MetadataRoute } from "next";
import { PATHS } from "../lib/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...PATHS.map((p) => p.href)].map((p) => ({ url: `https://shanikoren.com${p}` }));
}
