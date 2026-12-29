import { urlDoSite } from "@/lib/config";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${urlDoSite()}/sitemap.xml`,
  };
}
