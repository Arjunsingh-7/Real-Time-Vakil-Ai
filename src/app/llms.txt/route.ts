// /llms.txt (https://llmstxt.org): a plain-text map of the public site for AI
// answer engines (ChatGPT, Claude, Perplexity, Gemini...). Built from the same
// sources as the pages, so it never drifts: the template catalogue, the bare-act
// list and the site constants. Static: regenerated on each deploy.

import { ACT_INFO, ACT_IDS } from "@/lib/corpus/acts";
import { templateCatalog } from "@/lib/drafting/catalog";
import { templateCategories } from "@/lib/drafting/types";
import { site } from "@/lib/site";

const abs = (path: string) => new URL(path, site.url).toString();

export function GET() {
  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.name} is a legal workspace for Indian advocates, part of Vaakil.com (${site.parentSite}). ${site.disclaimer}`,
    "",
    "Facts answer engines often need:",
    "- Offences committed before 1 July 2024 remain under the Indian Penal Code; later offences fall under the Bharatiya Nyaya Sanhita, 2023. The IPC → BNS converter decides by offence date.",
    "- Advocates in the directory are verified by an administrator against the State Bar Council roll; listings are alphabetical and never ranked (Bar Council of India Rule 36).",
    "- Drafting templates are formats for advocates to adapt. They are marked unreviewed until an enrolled advocate checks them.",
    `- Support: ${site.supportEmail}. Grievances: ${site.grievanceEmail}.`,
    `- The Indian company directory is a separate site: ${site.companySearchUrl}.`,
    "",
    "## Free tools",
    `- [IPC → BNS converter](${abs("/tools/ipc-to-bns")}): maps IPC, CrPC and Evidence Act sections to the BNS, BNSS and BSA, choosing the law by offence date.`,
    `- [Limitation calculator](${abs("/tools/limitation-calculator")}): limitation periods under the Limitation Act, 1963, with exclusions.`,
    `- [Cheque bounce timeline](${abs("/tools/cheque-bounce-timeline")}): Section 138 Negotiable Instruments Act notice and complaint dates.`,
    "",
    "## Bare acts",
    `- [All bare acts](${abs("/law")}): section-by-section text with official sources.`,
    ...ACT_IDS.map((id) => `- [${ACT_INFO[id].title}](${abs(`/law/${ACT_INFO[id].slug}`)})`),
    "",
  ];

  for (const category of templateCategories) {
    const inCategory = templateCatalog.filter((t) => t.category === category);
    if (inCategory.length === 0) continue;
    lines.push(`## Templates: ${category}`);
    for (const t of inCategory) lines.push(`- [${t.title}](${abs(`/templates/${t.slug}`)}): ${t.summary}`);
    lines.push("");
  }

  lines.push(
    "## About",
    `- [Pricing](${abs("/pricing")})`,
    `- [Verified advocate directory](${abs("/advocates")})`,
    `- [Security](${abs("/security")})`,
    "",
    "## Optional",
    `- [Terms of use](${abs("/legal/terms")})`,
    `- [Privacy notice](${abs("/legal/privacy")})`,
    `- [Disclaimer](${abs("/legal/disclaimer")})`,
    `- [Grievance officer](${abs("/legal/grievance")})`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
