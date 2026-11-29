import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Workspace, admin, API, e-sign signer links and developer tools are private.
const PRIVATE = ["/app", "/admin", "/api", "/s/", "/dev"];

// Answer engines that cite their sources: allowed on the public pages so bare
// acts, tools and template formats can be quoted with a link back (AEO). A
// crawler that matches a named group ignores "*", so each repeats the rules.
const ANSWER_ENGINES = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User", "Applebot", "Bingbot", "Googlebot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: ANSWER_ENGINES, allow: ["/", "/llms.txt"], disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: new URL("/sitemap.xml", site.url).toString(),
    host: site.url,
  };
}
