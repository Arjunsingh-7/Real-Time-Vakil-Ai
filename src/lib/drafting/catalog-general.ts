// General-purpose drafting templates: business and startup documents, everyday
// contracts, property, employment, personal and affidavit templates. Spread at
// the end of `templateCatalog` in ./catalog.ts.
//
// The same rules apply as in ./catalog.ts: every template is UNREVIEWED
// (reviewedBy: null) until an enrolled advocate checks it; no case law is cited;
// and where a statutory section, rate or threshold could vary (stamp duty,
// income-tax limits, State rules), the draft or its checks leave it to the
// advocate instead of guessing.
// Markup reference: src/lib/drafting/markup.ts. Placeholders: src/lib/drafting/fill.ts.

import type { DraftTemplate, FieldOption, TemplateField } from "./types";

/* ----------------------------- shared helpers ---------------------------- */

const BLANK = "____________________";

const execution = (group: string): TemplateField[] => [
  { name: "place", label: "Place of execution", type: "text", required: true, group, placeholder: "e.g. Lucknow" },
  { name: "date", label: "Date of execution", type: "date", required: true, group, defaultToday: true },
];

/** An individual party: name, parentage and address. */
const individual = (key: string, who: string, group: string): TemplateField[] => [
  { name: `${key}_name`, label: `${who}'s name`, type: "text", required: true, group },
  { name: `${key}_parentage`, label: `${who}'s parentage`, type: "text", required: true, group, placeholder: "e.g. S/o Ramesh Kumar" },
  { name: `${key}_address`, label: `${who}'s address`, type: "text", required: true, group },
];

/** A party that may be a company, firm or individual: name plus a one-line description. */
const organisation = (key: string, who: string, group: string): TemplateField[] => [
  { name: `${key}_name`, label: `${who}'s name`, type: "text", required: true, group },
  {
    name: `${key}_description`,
    label: `${who}'s description and address`,
    type: "text",
    required: true,
    group,
    placeholder: "e.g. a company incorporated under the Companies Act, 2013, having its registered office at ...",
    help: "For an individual: S/o or D/o ..., residing at ... For a firm: a partnership firm having its office at ...",
  },
];

const signatory = (key: string, who: string, group: string): TemplateField => ({
  name: `${key}_signatory`,
  label: `${who} signatory and designation (optional)`,
  type: "text",
  group,
  fallback: BLANK,
});

const arbitrationSeat = (group: string): TemplateField => ({
  name: "arbitration_seat",
  label: "Seat of arbitration (city)",
  type: "text",
  required: true,
  group,
  placeholder: "e.g. Bengaluru",
  help: "The city whose courts supervise the arbitration and hear related applications.",
});

/** Arbitration clause text (Arbitration and Conciliation Act, 1996). Uses {{arbitration_seat}}. */
const arbitration = (doc: string) =>
  `Any dispute, difference or claim arising out of or in connection with this ${doc}, including its validity, interpretation, performance or termination, shall first be attempted to be settled amicably by discussion. If it is not settled within thirty days of a written notice of the dispute, it shall be referred to and finally resolved by arbitration by a sole arbitrator appointed by mutual agreement of the parties to the dispute, failing which the arbitrator shall be appointed in accordance with the Arbitration and Conciliation Act, 1996. The seat and venue of arbitration shall be {{arbitration_seat}}, and the proceedings shall be conducted in English. The award shall be final and binding. Subject to this clause, the courts at {{arbitration_seat}} shall have exclusive jurisdiction.`;

const witnesses = `### WITNESSES

1. Name and address: ____________________
Signature: ____________________

2. Name and address: ____________________
Signature: ____________________`;

const paymentModes: FieldOption[] = [
  { value: "bank_transfer", label: "bank transfer (NEFT / RTGS / IMPS)" },
  { value: "upi", label: "UPI" },
  { value: "cheque", label: "account payee cheque" },
];

/* ------------------------------- templates ------------------------------- */

const foundersAgreement: DraftTemplate = {
  slug: "founders-agreement",
  title: "Founders' agreement (co-founders)",
  titleHi: "संस्थापक अनुबंध (सह-संस्थापकों के बीच)",
  category: "Business & startups",
  summary:
    "Agreement between the co-founders of an Indian startup on roles, equity split, vesting with a cliff, good-leaver and bad-leaver transfers, IP assignment, reserved matters, deadlock, share transfers and arbitration.",
  useWhen:
    "Signed by co-founders at or before incorporation, and in any case before outside investment, so that roles, equity and exits are agreed while everyone is still aligned.",
  fields: [
    {
      name: "company_name",
      label: "Company name (or proposed name)",
      type: "text",
      required: true,
      group: "Company",
      placeholder: "e.g. Brightpath Technologies Private Limited",
    },
    {
      name: "company_status",
      label: "Is the company incorporated?",
      type: "select",
      required: true,
      group: "Company",
      options: [
        { value: "incorporated", label: "a company incorporated under the Companies Act, 2013" },
        { value: "proposed", label: "a company proposed to be incorporated under the Companies Act, 2013" },
      ],
    },
    { name: "company_address", label: "Registered office (or proposed office)", type: "text", required: true, group: "Company" },
    {
      name: "business_description",
      label: "What the startup does",
      type: "text",
      required: true,
      group: "Company",
      placeholder: "e.g. developing and selling a cloud-based clinic management platform",
    },
    {
      name: "founders_details",
      label: "Founders: name, parentage and address",
      type: "textarea",
      required: true,
      group: "Founders",
      help: "One founder per line, e.g. Asha Verma, D/o Ramesh Verma, residing at 12 Civil Lines, Lucknow.",
    },
    {
      name: "founder_roles",
      label: "Each founder's role and responsibilities",
      type: "textarea",
      required: true,
      group: "Founders",
      help: "One founder per line, with time commitment if not full time, e.g. Asha Verma: Chief Executive Officer; fundraising, sales and overall management; full time.",
    },
    {
      name: "time_commitment",
      label: "Time commitment",
      type: "select",
      required: true,
      group: "Founders",
      options: [
        {
          value: "full_time",
          label:
            "work full time on the Business and not take up any other employment, business or professional engagement without the prior written consent of the other Founders",
        },
        {
          value: "as_stated",
          label:
            "devote to the Business the time stated against the Founder's name in clause 1, and disclose every other employment, business or professional engagement to the other Founders in writing",
        },
      ],
    },
    {
      name: "equity_split",
      label: "Equity split",
      type: "textarea",
      required: true,
      group: "Equity and vesting",
      help: "One founder per line with number of shares and percentage, e.g. Asha Verma: 5,000 equity shares (50%). Check that the total is 100%.",
    },
    { name: "share_face_value", label: "Face value per share (₹)", type: "number", required: true, group: "Equity and vesting", defaultValue: "10", min: 1 },
    { name: "vesting_years", label: "Vesting period (years)", type: "number", required: true, group: "Equity and vesting", defaultValue: "4", min: 1, max: 10 },
    {
      name: "cliff_months",
      label: "Cliff (months)",
      type: "number",
      required: true,
      group: "Equity and vesting",
      defaultValue: "12",
      min: 0,
      max: 48,
      help: "Nothing vests before the cliff ends. Enter 0 for no cliff.",
    },
    {
      name: "vesting_start",
      label: "Vesting starts on",
      type: "date",
      required: true,
      group: "Equity and vesting",
      help: "Often the date of incorporation or the date the founders started working on the business.",
    },
    {
      name: "vesting_frequency",
      label: "After the cliff, shares vest",
      type: "select",
      required: true,
      group: "Equity and vesting",
      options: [
        { value: "monthly", label: "monthly" },
        { value: "quarterly", label: "quarterly" },
      ],
    },
    {
      name: "acceleration",
      label: "Acceleration on a sale of the company",
      type: "select",
      required: true,
      group: "Equity and vesting",
      options: [
        { value: "none", label: "there shall be no acceleration of vesting on a sale of the Company." },
        {
          value: "single",
          label: "all Unvested Shares of every Founder shall vest immediately on completion of a sale of all or substantially all of the shares or business of the Company.",
        },
        {
          value: "double",
          label:
            "if, within twelve months after completion of a sale of all or substantially all of the shares or business of the Company, a Founder's engagement is ended otherwise than as a Bad Leaver, all of that Founder's Unvested Shares shall vest immediately.",
        },
      ],
    },
    {
      name: "bad_leaver_price",
      label: "Price for a bad leaver's vested shares",
      type: "select",
      required: true,
      group: "Leavers and IP",
      options: [
        { value: "face_value", label: "their face value" },
        { value: "lower", label: "the lower of their face value and their fair market value" },
      ],
    },
    {
      name: "good_leaver_vested",
      label: "A good leaver's vested shares",
      type: "select",
      required: true,
      group: "Leavers and IP",
      options: [
        { value: "retain", label: "shall be retained by the Good Leaver and are not subject to compulsory transfer" },
        {
          value: "fair_value",
          label: "may, by notice under clause 6, be required to be transferred to the Buyer at their fair market value",
        },
      ],
    },
    {
      name: "excluded_ip",
      label: "Pre-existing IP each founder keeps (optional)",
      type: "textarea",
      group: "Leavers and IP",
      fallback: "none",
      help: "Anything a founder created before and is not assigning, e.g. Rohan Mehta: open-source library 'xyz' published in 2023.",
    },
    {
      name: "non_solicit_months",
      label: "Non-solicitation after leaving (months)",
      type: "number",
      required: true,
      group: "Leavers and IP",
      defaultValue: "12",
      min: 0,
      max: 24,
      help: "Keep this short. No post-exit non-compete is included because of Section 27 of the Indian Contract Act, 1872.",
    },
    {
      name: "reserved_consent",
      label: "Reserved matters need the consent of",
      type: "select",
      required: true,
      group: "Decisions",
      options: [
        { value: "all", label: "all the Founders" },
        {
          value: "supermajority",
          label: "Founders holding not less than seventy-five per cent of the Founder Shares held by all the Founders at the time",
        },
      ],
    },
    {
      name: "spend_limit",
      label: "Spending above this needs founder consent (₹)",
      type: "number",
      required: true,
      group: "Decisions",
      min: 0,
      help: "Applies to a single expenditure, borrowing or commitment outside an approved budget.",
    },
    arbitrationSeat("Decisions"),
    {
      name: "company_signatory",
      label: "Company signatory and designation (optional)",
      type: "text",
      group: "Execution",
      fallback: BLANK,
      help: "Only if the company is already incorporated; usually a director authorised by a board resolution.",
    },
    ...execution("Execution"),
  ],
  bodyEn: `# FOUNDERS' AGREEMENT

This Founders' Agreement ("Agreement") is made and executed at {{place}} on {{date|long}}

## BETWEEN

The persons named below (each a "Founder" and together the "Founders"):

{{founders_details|numbered}}

## AND

{{company_name}}, {{company_status}}, having its registered office or proposed registered office at {{company_address}} (the "Company"), as a confirming party.

WHEREAS the Founders have together conceived and are developing the business of {{business_description}} (the "Business"), which they carry on, or shall carry on, through the Company;

AND WHEREAS the Founders wish to record their agreement on their roles, their shareholding in the Company, vesting, the consequences of a Founder leaving, the ownership of intellectual property, decision making and related matters.

## NOW THE PARTIES AGREE AS FOLLOWS:

1. **Roles.** Each Founder shall perform the role and responsibilities set out below, and such other responsibilities as the Founders may agree in writing from time to time:
{{founder_roles}}

2. **Time commitment.** Each Founder shall {{time_commitment}}. Each Founder shall act in good faith and in the best interests of the Company, and shall promptly disclose to the other Founders any personal interest in a transaction with the Company.

3. **Shareholding.** The shareholding of the Founders in the Company is, or on incorporation shall be, as follows (the shares held by a Founder from time to time, including any bonus or rights shares issued on them, being that Founder's "Founder Shares"):
{{equity_split}}
Each Founder shall subscribe for the Founder Shares at their face value of ₹{{share_face_value|inr}}/- per share, or at such other price as the law requires, and the shares shall be issued in compliance with the Companies Act, 2013 and the articles of association of the Company.

4. **Vesting.** The Founder Shares are held by each Founder outright, but are subject to vesting as follows:
(a) the vesting period is {{vesting_years}} years starting on {{vesting_start|long}} (the "Vesting Start Date");
(b) no Founder Shares shall vest before the end of {{cliff_months}} months from the Vesting Start Date (the "Cliff"); on completion of the Cliff, the proportion of each Founder's Founder Shares corresponding to the Cliff shall vest;
(c) the remaining Founder Shares shall vest in equal {{vesting_frequency}} instalments over the rest of the vesting period, so that all of a Founder's Founder Shares are vested at the end of the vesting period;
(d) vesting continues only while the Founder remains engaged with the Company as a director, employee or consultant, and stops on the date the Founder ceases to be so engaged (the "Leaving Date"); and
(e) {{acceleration}}
Founder Shares that have not vested are "Unvested Shares", and the rest are "Vested Shares". Vesting affects only the obligation to transfer shares under clause 6; until a transfer under that clause, a Founder keeps all voting, dividend and other rights attached to all the Founder's Founder Shares.

5. **Good Leaver and Bad Leaver.** A Founder who ceases to be engaged with the Company for any reason is a "Leaver". A Leaver is a "Bad Leaver" if the Founder ceases to be engaged because of (a) fraud, misappropriation or dishonesty in relation to the Company; (b) conviction for an offence involving moral turpitude; (c) a material breach of this Agreement, including clauses 7 to 9, which is not remedied within thirty days of written notice from the other Founders; or (d) removal for gross misconduct after a fair inquiry. Every other Leaver, including a Founder who leaves because of death or permanent incapacity, is a "Good Leaver".

6. **Transfer of a Leaver's shares.** Within ninety days after a Leaving Date, the continuing Founders (in proportion to their shareholding), a person nominated by the board of directors of the Company, or the Company itself where a buy-back is permitted by law (the "Buyer"), may by written notice require the Leaver to transfer:
(a) all the Leaver's Unvested Shares, at their face value; and
(b) if the Leaver is a Bad Leaver, all the Leaver's Vested Shares also, at {{bad_leaver_price}}.
A Good Leaver's Vested Shares {{good_leaver_vested}}. The Leaver, or the Leaver's legal representatives, shall sign all transfer forms and other documents, and do all acts needed, to complete the transfer within thirty days of the notice, against payment of the price. "Fair market value" means the value determined by a registered valuer appointed by the board of directors of the Company, whose determination shall be final except for manifest error.

7. **Intellectual property.** In consideration of the Founder Shares and the mutual promises in this Agreement, each Founder assigns to the Company, absolutely, throughout the world and for the full term of protection, all rights, title and interest (including copyright, patent rights, design rights, trade marks, domain names and know-how) in all works, inventions, software, designs, brands and other materials that the Founder has created or creates, alone or with others, in connection with the Business, whether before or after the date of this Agreement (the "Business IP"), other than the following pre-existing materials, which remain with the Founder concerned: {{excluded_ip}}. To the extent any such excluded material is used in the Business, the Founder grants the Company a perpetual, irrevocable, royalty-free licence to use it for the Business. Where the Company is not yet incorporated, each Founder shall hold the Business IP for the benefit of the Company and shall execute a deed of assignment in its favour promptly after incorporation. The assignment shall not lapse for non-exercise of any right within any period, and each Founder shall sign all documents needed to record or register the Company's rights.

8. **Confidentiality.** Each Founder shall, both during and after the Founder's engagement with the Company, keep confidential all non-public information relating to the Company, the Business, its customers, investors and finances, and use it only for the purposes of the Company, except where disclosure is required by law or authorised by the board of directors.

9. **Non-compete during engagement and non-solicitation.** While engaged with the Company, no Founder shall, directly or indirectly, carry on or be engaged in any business that competes with the Business, without the prior written consent of the other Founders. For {{non_solicit_months}} months after the Leaving Date, the Leaver shall not solicit or entice away any employee, consultant or customer of the Company with whom the Leaver dealt in the last twelve months of the Leaver's engagement. Having regard to Section 27 of the Indian Contract Act, 1872, nothing in this Agreement restrains a Founder from carrying on any lawful profession, trade or business after the Leaving Date, other than as provided in clause 8 and this clause.

10. **Directors.** So long as a Founder remains engaged with the Company, the Founders shall exercise their votes to appoint and keep that Founder as a director of the Company, unless the Founder chooses otherwise.

11. **Reserved matters.** The following matters require the prior written consent of {{reserved_consent}}, and the Founders shall exercise their votes as shareholders and directors accordingly:
(a) the issue of any shares, convertible instruments or options, or the creation of an employee stock option pool;
(b) any change to the memorandum or articles of association of the Company;
(c) any expenditure, borrowing, guarantee or commitment exceeding ₹{{spend_limit|inr}}/- in a single transaction, outside an approved budget;
(d) approval of the annual budget and business plan;
(e) the appointment or removal of a director or of any key managerial personnel;
(f) fixing or changing the remuneration of any Founder;
(g) any transaction between the Company and a Founder, a Founder's relative or an entity in which a Founder is interested;
(h) the sale, transfer or licence of the whole or a substantial part of the Business or the Business IP, any merger, amalgamation or restructuring, and any winding up of the Company; and
(i) bringing in an investor, or signing a term sheet for investment.

12. **Deadlock.** If the Founders cannot agree on a reserved matter after discussing it in good faith at two meetings held at least seven days apart, any Founder may refer it to a mediator, or to a mentor acceptable to all the Founders, for assisted resolution. If it is not resolved within thirty days of that referral, the matter shall not be proceeded with and the existing position shall continue. This clause does not prevent any party from referring a dispute about the interpretation or breach of this Agreement to arbitration under clause 16.

13. **Transfer restrictions.** No Founder shall sell, transfer, pledge or otherwise deal with any Founder Shares, or any interest in them, except (a) under clause 6; or (b) with the prior written consent of the other Founders, after first offering the shares to the other Founders, in proportion to their shareholding, at the same price and on the same terms as offered by a genuine third-party purchaser, with the other Founders having thirty days to accept. The Founders shall procure that the Company does not register any transfer made in breach of this clause.

14. **Articles and shareholders' agreement.** The Founders shall procure that the articles of association of the Company are adopted or amended, where needed, to reflect the provisions of this Agreement on vesting, leavers, transfers and reserved matters. If the Company enters into a shareholders' agreement with investors, the Founders shall in good faith reflect the substance of this Agreement in it, and in case of conflict, that later agreement shall prevail.

15. **Adherence by the Company.** If the Company is not yet incorporated, the Founders shall procure that, promptly after its incorporation, the Company ratifies this Agreement and executes a deed of adherence agreeing to be bound by it as a confirming party.

16. **Dispute resolution.** ${arbitration("Agreement")}

17. **Governing law.** This Agreement shall be governed by and construed in accordance with the laws of India.

18. **General.** This Agreement is the entire agreement between the parties on its subject matter. It may be amended only in writing signed by all the Founders. No Founder may assign it. If any provision is held invalid, the rest shall remain in force. It may be executed in counterparts and by electronic signature, each of which shall be deemed an original. Notices shall be given in writing to the addresses stated above or to an email address a party has notified in writing.

IN WITNESS WHEREOF the parties have signed this Agreement on the date and at the place first written above.

**FOUNDERS**

1. Name: ____________________
Signature: ____________________

2. Name: ____________________
Signature: ____________________

3. Name: ____________________
Signature: ____________________

**For {{company_name}}** (confirming party, if incorporated)
Name and designation: {{company_signatory}}
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: [
    "Companies Act, 2013",
    "Indian Contract Act, 1872, s.27 (restraint of trade)",
    "Copyright Act, 1957, s.18 and s.19 (assignment)",
    "Arbitration and Conciliation Act, 1996",
  ],
  esignAllowed: true,
  checks: [
    "Pay stamp duty on the agreement under your State's stamp law before or at signing; an unstamped agreement can face admissibility objections.",
    "Shares must be issued and transferred only in compliance with the Companies Act, 2013 and the company's articles (board and shareholder approvals, filings and valuation where required). A buy-back by the company itself is restricted by the Act, so the draft routes leaver shares to the continuing founders or a nominee first.",
    "Mirror the vesting, leaver, transfer and reserved-matter terms in the articles of association and in any shareholders' agreement; terms that appear only in this agreement may not bind the company or later shareholders.",
    "If the company is not yet incorporated, have it sign a deed of adherence and take a deed of assignment of the founders' IP soon after incorporation.",
    "Transfers at face value below fair market value can have income-tax consequences for both sides, and founders who are non-residents must follow FEMA pricing rules; take tax advice before fixing leaver prices.",
    "The signature section has three founder lines; add or remove lines so there is one for each founder.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const partnershipDeed: DraftTemplate = {
  slug: "partnership-deed",
  title: "Partnership deed",
  titleHi: "साझेदारी विलेख",
  category: "Business & startups",
  summary:
    "Deed of partnership under the Indian Partnership Act, 1932 covering the firm name, business, capital, profit-sharing, interest on capital, partners' remuneration, banking, books, changes in partners, dissolution and arbitration.",
  useWhen:
    "Executed by two or more persons starting a business together as a partnership firm, before registering the firm, applying for its PAN and opening its bank account.",
  fields: [
    {
      name: "partners_details",
      label: "Partners: name, parentage, age and address",
      type: "textarea",
      required: true,
      group: "Partners",
      help: "One partner per line, e.g. Rohit Jain, S/o Anil Jain, aged 34 years, residing at 22 MG Road, Indore.",
    },
    { name: "firm_name", label: "Firm name", type: "text", required: true, group: "Firm", placeholder: "e.g. M/s Jain & Sharma Traders" },
    {
      name: "business_nature",
      label: "Business of the firm",
      type: "text",
      required: true,
      group: "Firm",
      placeholder: "e.g. wholesale trading in electrical goods",
    },
    { name: "principal_place", label: "Principal place of business", type: "text", required: true, group: "Firm" },
    { name: "commencement_date", label: "Partnership starts on", type: "date", required: true, group: "Firm" },
    {
      name: "duration",
      label: "Duration",
      type: "select",
      required: true,
      group: "Firm",
      options: [
        { value: "at_will", label: "The partnership shall be a partnership at will." },
        {
          value: "continuing",
          label:
            "The partnership shall continue until it is dissolved by the mutual consent of all the Partners in writing or otherwise in accordance with law.",
        },
      ],
    },
    {
      name: "capital_contributions",
      label: "Capital contributed by each partner",
      type: "textarea",
      required: true,
      group: "Capital and profits",
      help: "One partner per line, e.g. Rohit Jain: ₹5,00,000.",
    },
    {
      name: "profit_ratio",
      label: "Profit and loss sharing ratio",
      type: "textarea",
      required: true,
      group: "Capital and profits",
      help: "One partner per line, e.g. Rohit Jain: 60%. The shares should total 100%.",
    },
    {
      name: "capital_interest_rate",
      label: "Interest on capital (% per year)",
      type: "number",
      required: true,
      group: "Capital and profits",
      defaultValue: "0",
      min: 0,
      max: 24,
      help: "Enter 0 for no interest. Income-tax law limits the rate the firm can deduct; check the current limit before choosing.",
    },
    {
      name: "working_partners",
      label: "Working partners",
      type: "text",
      required: true,
      group: "Capital and profits",
      placeholder: "e.g. Rohit Jain and Neha Sharma",
      help: "Partners who will actively run the business. Write 'None' if no partner will draw remuneration.",
    },
    {
      name: "remuneration_terms",
      label: "Remuneration of working partners (optional)",
      type: "textarea",
      group: "Capital and profits",
      fallback:
        "The working Partners shall be paid, in equal shares, total remuneration for each accounting year equal to the maximum amount allowable as a deduction to the Firm for that year under the income-tax law in force, computed on the book profit of the Firm as defined in that law.",
      help: "Leave empty to use the usual formula (the maximum the income-tax law allows, shared equally). If you write your own, state the amount or the method of calculating it; 'as agreed from time to time' is not enough for tax purposes.",
    },
    {
      name: "bank_operation",
      label: "Bank account operated",
      type: "select",
      required: true,
      group: "Management",
      options: [
        { value: "jointly", label: "jointly by all the Partners" },
        { value: "any_two", label: "jointly by any two Partners" },
        { value: "singly", label: "by any one Partner singly" },
      ],
    },
    {
      name: "retirement_notice_months",
      label: "Notice to retire (months)",
      type: "number",
      required: true,
      group: "Management",
      defaultValue: "3",
      min: 1,
      max: 12,
    },
    arbitrationSeat("Management"),
    ...execution("Execution"),
  ],
  bodyEn: `# DEED OF PARTNERSHIP

This Deed of Partnership is made and executed at {{place}} on {{date|long}}

## BETWEEN

The persons named below (each a "Partner" and together the "Partners"):

{{partners_details|numbered}}

WHEREAS the Partners have agreed to carry on business in partnership with effect from {{commencement_date|long}}, and wish to record the terms of the partnership in writing.

## NOW THIS DEED WITNESSETH AS FOLLOWS:

1. **Name.** The business of the partnership shall be carried on under the name and style of {{firm_name}} (the "Firm"), or under such other name as the Partners may agree in writing.

2. **Business.** The business of the Firm shall be {{business_nature}}, and such other lawful business as the Partners may agree in writing from time to time.

3. **Place of business.** The principal place of business of the Firm shall be at {{principal_place}}. The Firm may open branches at such other places as the Partners may agree.

4. **Commencement and duration.** The partnership has commenced, or shall commence, on {{commencement_date|long}}. {{duration}}

5. **Capital.** The capital of the Firm shall be contributed by the Partners as follows:
{{capital_contributions}}
Further capital shall be contributed as the Partners may agree in writing. The capital contributed by each Partner shall be credited to that Partner's capital account.

6. **Profit and loss.** The net profits of the Firm, after providing for interest on capital and the remuneration of the working Partners under this Deed, shall be divided among the Partners, and the losses (including any loss of capital) shall be borne by them, in the following proportions:
{{profit_ratio}}

7. **Interest on capital.** Each Partner shall be credited with simple interest at {{capital_interest_rate}}% per annum on the credit balance of the Partner's capital account (no interest being payable where this rate is zero), provided that the interest shall not exceed the rate allowable as a deduction to the Firm under the income-tax law in force for the relevant year. No interest shall be payable on a Partner's current or drawings account unless the Partners agree in writing.

8. **Working Partners and remuneration.** The following Partner(s) shall be working Partners, who shall actively conduct and manage the business of the Firm: {{working_partners}}. {{remuneration_terms}}

9. **Drawings.** Each Partner may draw such amounts, on account of the Partner's share of profit, as the Partners may agree from time to time. Drawings shall be debited to the Partner's current account and adjusted at the end of the accounting year.

10. **Bank accounts.** The Firm's bank account(s) shall be opened in the name of the Firm with such bank(s) as the Partners decide, and shall be operated {{bank_operation}}.

11. **Books of account.** Proper books of account shall be kept at the principal place of business of the Firm, and every Partner shall have the right to access, inspect and copy them. The accounting year of the Firm shall be the financial year ending on 31 March. The accounts shall be closed, and audited where required by law, at the end of each accounting year, and the accounts so settled and signed by all the Partners shall be binding on them, except for any manifest error discovered within three months.

12. **Duties of Partners.** Each Partner shall be just and faithful to the other Partners, render true accounts and full information of all things affecting the Firm, and attend diligently to its business. No Partner shall, without the prior written consent of the other Partners: (a) carry on any business that competes with the business of the Firm; (b) lend the money of the Firm, give credit, or give any guarantee or stand surety on behalf of the Firm, except in the ordinary course of business; (c) borrow money on behalf of the Firm beyond the ordinary course of business; (d) assign, mortgage or charge the Partner's share in the Firm; or (e) compromise or release any debt or claim of the Firm, except in the ordinary course of business.

13. **Admission of new Partners.** A new Partner may be admitted only with the consent of all the existing Partners, on terms agreed in writing, and the new Partner shall sign a deed agreeing to be bound by this Deed.

14. **Retirement.** A Partner may retire from the Firm by giving not less than {{retirement_notice_months}} months' notice in writing to the other Partners. The retiring Partner shall be paid the amount standing to the credit of the Partner's capital and current accounts, together with the Partner's share of profit up to the date of retirement and of the goodwill of the Firm, if any, valued as the Partners agree or, failing agreement, by a chartered accountant appointed by them, within six months of the date of retirement. Public notice of the retirement shall be given as required by the Indian Partnership Act, 1932.

15. **Death or insolvency.** Where at least two Partners remain, the death or insolvency of a Partner shall not dissolve the Firm, which shall continue among the remaining Partners. The legal heirs or representatives of a deceased Partner shall be entitled to the amounts referred to in clause 14, calculated up to the date of death, and may, with the consent of all the remaining Partners, be admitted as Partners.

16. **Dissolution.** The Firm may be dissolved by the mutual consent of all the Partners in writing, or as otherwise provided by the Indian Partnership Act, 1932. On dissolution, the accounts shall be settled, and the assets of the Firm applied, in accordance with that Act.

17. **Registration.** The Partners shall apply for registration of the Firm with the Registrar of Firms of the State concerned, and shall intimate every change in the name, place of business or constitution of the Firm to the Registrar as required by law.

18. **Arbitration.** ${arbitration("Deed")} This clause binds the Partners and their legal representatives.

19. **Matters not provided for.** Any matter not provided for in this Deed shall be governed by the Indian Partnership Act, 1932. The terms of this Deed may be changed only by a supplementary deed signed by all the Partners.

IN WITNESS WHEREOF the Partners have signed this Deed on the date and at the place first written above.

**PARTNERS**

1. Name: ____________________
Signature: ____________________

2. Name: ____________________
Signature: ____________________

3. Name: ____________________
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: [
    "Indian Partnership Act, 1932",
    "Indian Partnership Act, 1932, s.58 and s.69 (registration and its effect)",
    "Arbitration and Conciliation Act, 1996",
    "State stamp law (instrument of partnership)",
  ],
  esignAllowed: true,
  checks: [
    "Register the firm with the Registrar of Firms of your State (Section 58). Under Section 69, an unregistered firm cannot sue third parties to enforce a contract, and a partner cannot sue the firm or other partners on rights under the contract or the Act, except in a suit for dissolution or accounts; the firm can still be sued.",
    "Execute on non-judicial stamp paper (or e-stamp) of the value your State's stamp law prescribes for an instrument of partnership; it often depends on the capital contributed. Some Registrars want a wet-signed original.",
    "Apply for a PAN in the firm's name using the deed, then open the bank account; banks usually ask for the deed, the PAN and the registration certificate.",
    "Interest on capital and partners' remuneration are deductible to the firm only if the deed authorises them and stays within the income-tax limits; check the current limits (the Income-tax Act, 2025 replaced the 1961 Act from 1 April 2026).",
    "Partners are jointly and severally liable for the firm's debts without limit; consider a limited liability partnership under the Limited Liability Partnership Act, 2008 if that matters.",
    "The signature section has three partner lines; add or remove lines so there is one for each partner.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const mou: DraftTemplate = {
  slug: "memorandum-of-understanding",
  title: "Memorandum of understanding (MoU)",
  titleHi: "समझौता ज्ञापन (एमओयू)",
  category: "Business & startups",
  summary:
    "Memorandum of understanding recording two parties' intent to collaborate and the proposed roles and next steps, expressly non-binding except for confidentiality, exclusivity (if chosen), costs, term and governing law.",
  useWhen:
    "Signed by two organisations or individuals at the start of a collaboration, before they negotiate and sign a detailed binding agreement.",
  fields: [
    ...organisation("party_a", "First party", "Parties"),
    ...organisation("party_b", "Second party", "Parties"),
    {
      name: "collaboration_purpose",
      label: "Purpose of the collaboration",
      type: "text",
      required: true,
      group: "Collaboration",
      placeholder: "e.g. jointly offering a skill-development programme for nursing students",
    },
    {
      name: "background",
      label: "Background",
      type: "textarea",
      required: true,
      group: "Collaboration",
      help: "Who each party is and why they want to work together, in a few lines.",
    },
    {
      name: "proposed_terms",
      label: "Proposed roles and contributions",
      type: "textarea",
      required: true,
      group: "Collaboration",
      help: "One point per line, written as intentions, e.g. Party A intends to provide the training content and faculty.",
    },
    {
      name: "next_steps",
      label: "Next steps (optional)",
      type: "textarea",
      group: "Collaboration",
      fallback: "The Parties shall negotiate in good faith with a view to signing definitive agreement(s) on the Proposed Collaboration.",
    },
    {
      name: "exclusivity",
      label: "Exclusivity",
      type: "select",
      required: true,
      group: "Binding terms",
      options: [
        {
          value: "none",
          label: "No exclusivity has been agreed. Each Party remains free to discuss or enter into similar arrangements with any other person.",
        },
        {
          value: "exclusive",
          label:
            "During the term of this MoU, neither Party shall, directly or indirectly, solicit, negotiate or enter into any arrangement with a third party for a collaboration substantially similar to the Proposed Collaboration, without the prior written consent of the other Party.",
        },
      ],
    },
    { name: "validity_months", label: "MoU valid for (months)", type: "number", required: true, group: "Binding terms", defaultValue: "6", min: 1, max: 36 },
    { name: "jurisdiction", label: "Courts with jurisdiction (city)", type: "text", required: true, group: "Binding terms" },
    signatory("party_a", "First party", "Signatures"),
    signatory("party_b", "Second party", "Signatures"),
    ...execution("Signatures"),
  ],
  bodyEn: `# MEMORANDUM OF UNDERSTANDING

This Memorandum of Understanding ("MoU") is made at {{place}} on {{date|long}}

## BETWEEN

{{party_a_name}}, {{party_a_description}} (hereinafter "Party A");

## AND

{{party_b_name}}, {{party_b_description}} (hereinafter "Party B").

Party A and Party B are each a "Party" and together the "Parties".

### BACKGROUND

{{background}}

The Parties wish to record their present understanding of a possible collaboration for {{collaboration_purpose}} (the "Proposed Collaboration"), on the basis set out below.

## NOW THE PARTIES RECORD AS FOLLOWS:

1. **Purpose.** The purpose of this MoU is to record the Parties' common understanding of the Proposed Collaboration and the principles on which they intend to negotiate definitive agreement(s).

2. **Proposed arrangement.** Subject to the definitive agreement(s), the Parties presently intend as follows:
{{proposed_terms}}

3. **Next steps.** {{next_steps}}

4. **Non-binding nature.** Except for clauses 5 to 10 (the "Binding Clauses"), this MoU is a statement of the Parties' present intentions only. It does not create any legally binding or enforceable obligation, does not oblige either Party to enter into any definitive agreement or to continue negotiations, and neither Party shall be liable to the other for not doing so. Legally binding obligations in respect of the Proposed Collaboration shall arise only under definitive agreement(s) duly signed by both Parties. Nothing in this MoU creates a partnership, joint venture, agency or employment between the Parties.

5. **Confidentiality.** Each Party shall keep confidential the terms of this MoU, the discussions between the Parties and all non-public information received from the other Party in connection with the Proposed Collaboration, and shall use that information only to evaluate and negotiate the Proposed Collaboration, except for disclosure (a) to its directors, employees and professional advisers who need to know it and are bound by duties of confidentiality, or (b) required by law or by a court or authority. Neither Party shall make any public announcement about the Proposed Collaboration without the other Party's prior written consent. This clause shall continue for two years after this MoU ends.

6. **Exclusivity.** {{exclusivity}}

7. **Costs.** Each Party shall bear its own costs and expenses in connection with this MoU and the negotiation of the Proposed Collaboration, unless otherwise agreed in writing.

8. **Term and termination.** This MoU shall remain in force for {{validity_months}} months from the date first written above, or until definitive agreement(s) are signed, whichever is earlier. Either Party may terminate it earlier by giving the other Party fifteen days' written notice. Clauses 5, 7, 9 and 10 shall survive the expiry or termination of this MoU.

9. **Governing law and jurisdiction.** This MoU shall be governed by the laws of India, and the courts at {{jurisdiction}} shall have exclusive jurisdiction over any dispute arising out of the Binding Clauses.

10. **General.** This MoU may be amended only in writing signed by both Parties. It may be signed in counterparts and by electronic signature, each of which shall be deemed an original. If any provision is held invalid, the rest shall remain in force.

IN WITNESS WHEREOF the Parties have signed this MoU through their authorised signatories on the date and at the place first written above.

**For {{party_a_name}}**
Name and designation: {{party_a_signatory}}
Signature: ____________________

**For {{party_b_name}}**
Name and designation: {{party_b_signatory}}
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: ["Indian Contract Act, 1872", "Information Technology Act, 2000 (electronic signatures)", "State stamp law"],
  esignAllowed: true,
  checks: [
    "Keep clauses 1 to 3 in the language of intention. If they read like firm promises, a court may treat the MoU as binding despite clause 4.",
    "Some States charge stamp duty on an agreement or memorandum of agreement even if it is largely non-binding; check your State's schedule.",
    "If you choose exclusivity, keep it limited to the MoU term and the specific collaboration; a wider restraint risks being void under Section 27 of the Indian Contract Act, 1872.",
    "For government departments, universities or PSUs, use their prescribed MoU format where one exists, and confirm the signatory's delegated authority.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const consultancy: DraftTemplate = {
  slug: "consultancy-services-agreement",
  title: "Consultancy / freelancer services agreement",
  titleHi: "परामर्श / फ्रीलांस सेवा अनुबंध",
  category: "Business & startups",
  summary:
    "Agreement for a consultant or freelancer to provide defined services as an independent contractor: scope, fees and GST, invoicing, TDS, IP assignment on payment, confidentiality, warranties, liability cap, termination, non-solicitation and arbitration.",
  useWhen: "Signed between a business and an independent consultant or freelancer before work starts, for a project or an ongoing retainer.",
  fields: [
    ...organisation("client", "Client", "Parties"),
    ...organisation("consultant", "Consultant", "Parties"),
    {
      name: "services_scope",
      label: "Scope of services",
      type: "textarea",
      required: true,
      group: "Services",
      help: "One service or deliverable per line. Each becomes a numbered item in the Schedule.",
    },
    {
      name: "timeline",
      label: "Timelines and milestones (optional)",
      type: "textarea",
      group: "Services",
      fallback: "As agreed between the parties in writing from time to time.",
    },
    { name: "start_date", label: "Start date", type: "date", required: true, group: "Services" },
    {
      name: "term_description",
      label: "Term (optional)",
      type: "text",
      group: "Services",
      placeholder: "e.g. for a period of six months",
      fallback: "until the Services are completed, unless terminated earlier under clause 14",
    },
    { name: "fee_amount", label: "Fee (₹)", type: "number", required: true, group: "Fees", min: 1 },
    {
      name: "fee_basis",
      label: "Fee is",
      type: "select",
      required: true,
      group: "Fees",
      options: [
        { value: "fixed", label: "as a fixed fee for the Services" },
        { value: "monthly", label: "per month" },
        { value: "daily", label: "per day of work" },
        { value: "hourly", label: "per hour of work actually performed and recorded in time sheets shared with the Client" },
      ],
    },
    {
      name: "gst_status",
      label: "Consultant's GST status",
      type: "select",
      required: true,
      group: "Fees",
      options: [
        {
          value: "registered",
          label:
            "The Fees are exclusive of Goods and Services Tax (GST). The Consultant is registered under the GST laws and shall charge GST at the applicable rate in addition to the Fees, on a valid tax invoice showing the Consultant's GSTIN, and shall report the invoices correctly so that the Client can claim any input tax credit available to it.",
        },
        {
          value: "unregistered",
          label:
            "The Consultant is not registered under the GST laws on the date of this Agreement and shall not charge GST. If the Consultant becomes registered, the Consultant shall inform the Client in writing, and the parties shall agree in writing whether the Fees are to be treated as inclusive or exclusive of GST from then on.",
        },
      ],
    },
    {
      name: "invoice_frequency",
      label: "Invoices raised",
      type: "select",
      required: true,
      group: "Fees",
      options: [
        { value: "monthly", label: "at the end of each calendar month for the Services performed in that month" },
        { value: "milestone", label: "on completion of each milestone" },
        { value: "completion", label: "on completion of the Services" },
      ],
    },
    { name: "payment_days", label: "Client pays within (days of invoice)", type: "number", required: true, group: "Fees", defaultValue: "15", min: 1, max: 90 },
    {
      name: "expenses",
      label: "Expenses",
      type: "select",
      required: true,
      group: "Fees",
      options: [
        { value: "included", label: "The Fees include all expenses, and the Consultant shall not be reimbursed for any expense." },
        {
          value: "approved",
          label:
            "The Client shall reimburse reasonable out-of-pocket expenses incurred by the Consultant for the Services that the Client has approved in writing in advance, against supporting bills.",
        },
      ],
    },
    {
      name: "liability_cap",
      label: "Liability capped at",
      type: "select",
      required: true,
      group: "Legal terms",
      options: [
        { value: "twelve_months", label: "the Fees paid or payable under this Agreement in the twelve months before the event giving rise to the claim" },
        { value: "total", label: "the total Fees paid or payable under this Agreement" },
      ],
    },
    { name: "notice_days", label: "Notice to end the agreement (days)", type: "number", required: true, group: "Legal terms", defaultValue: "30", min: 1, max: 180 },
    {
      name: "non_solicit_months",
      label: "No poaching of staff after the end (months)",
      type: "number",
      required: true,
      group: "Legal terms",
      defaultValue: "12",
      min: 0,
      max: 24,
      help: "Enter 0 to apply it only during the agreement.",
    },
    arbitrationSeat("Legal terms"),
    signatory("client", "Client", "Signatures"),
    signatory("consultant", "Consultant", "Signatures"),
    ...execution("Signatures"),
  ],
  bodyEn: `# CONSULTANCY SERVICES AGREEMENT

This Consultancy Services Agreement ("Agreement") is made and executed at {{place}} on {{date|long}}

## BETWEEN

{{client_name}}, {{client_description}} (hereinafter the "Client");

## AND

{{consultant_name}}, {{consultant_description}} (hereinafter the "Consultant").

The Client and the Consultant are each a "party" and together the "parties".

WHEREAS the Client wishes to engage the Consultant, and the Consultant has agreed to provide services to the Client as an independent contractor, on the following terms.

## NOW THE PARTIES AGREE AS FOLLOWS:

1. **Engagement.** The Client engages the Consultant to provide the services described in the Schedule to this Agreement (the "Services"). The Consultant shall provide the Services with reasonable skill, care and diligence, in a professional manner and in accordance with good industry practice.
Timelines and milestones: {{timeline}}

2. **Term.** This Agreement starts on {{start_date|long}} and continues {{term_description}}.

3. **Fees.** The Client shall pay the Consultant a fee of ₹{{fee_amount|inr}}/- (Rupees {{fee_amount|words}} only) {{fee_basis}} (the "Fees"). The Fees are the entire consideration for the Services, including the assignment of rights under clause 8.

4. **GST.** {{gst_status}}

5. **Invoicing and payment.** The Consultant shall raise invoices {{invoice_frequency}}. The Client shall pay each undisputed invoice within {{payment_days}} days of receiving it, by bank transfer to the account notified in writing by the Consultant. If the Client disputes any part of an invoice in good faith, it shall notify the Consultant in writing within seven days of receipt, with reasons, and pay the undisputed part; the parties shall try to resolve the dispute promptly.

6. **Tax deduction at source.** The Client shall deduct tax at source from the Fees where required by the income-tax law in force, deposit it with the Government within the prescribed time and furnish the Consultant with the TDS certificate. Amounts so deducted and deposited shall be treated as paid to the Consultant. The Consultant shall provide a valid PAN and is responsible for the Consultant's own income tax.

7. **Expenses.** {{expenses}}

8. **Intellectual property.** All deliverables, reports, software, designs, documents and other materials created by the Consultant for the Client in the course of the Services (the "Work Product") are created for the Client. With effect from the Client's payment of the Fees for the relevant Services, the Consultant hereby assigns to the Client, absolutely, throughout the world and for the full term of protection, all rights, title and interest in that Work Product, including copyright and all other intellectual property rights; the assignment shall not lapse for non-exercise of any right within any period. Until such payment, the Client may use the Work Product delivered to it for the purposes of this Agreement. The Consultant retains ownership of the Consultant's pre-existing tools, materials and know-how (the "Background Materials"), and grants the Client a perpetual, irrevocable, royalty-free, non-exclusive licence to use any Background Materials incorporated in the Work Product as part of it. The Consultant shall not include third-party or open-source material in the Work Product without first disclosing it and its licence terms to the Client in writing. To the extent permitted by law, the Consultant shall not assert any author's special rights in the Work Product against the Client, and shall sign all documents reasonably required to record or register the Client's rights.

9. **Confidentiality.** The Consultant shall keep confidential all non-public information of the Client, its business, customers and affairs received in connection with this Agreement, together with the Work Product ("Confidential Information"), use it only to perform the Services, and not disclose it to any person without the Client's prior written consent, except as required by law. This obligation shall continue for three years after this Agreement ends, and for trade secrets for as long as they remain trade secrets. On the end of this Agreement or on the Client's request, the Consultant shall return or destroy all Confidential Information in the Consultant's possession.

10. **Personal data.** Where the Services involve personal data, the Consultant shall process it only for the Services and on the Client's instructions, keep it secure, inform the Client without delay of any personal data breach, and comply with applicable data protection law, including the Digital Personal Data Protection Act, 2023 and the rules under it to the extent in force.

11. **Independent contractor.** The Consultant is an independent contractor and not an employee, agent or partner of the Client, and has no authority to bind the Client. The Consultant shall decide the manner and means of performing the Services, use the Consultant's own equipment unless agreed otherwise, and is free to work for others so long as this does not conflict with the Consultant's obligations under this Agreement. The Consultant is not entitled to salary, leave, provident fund, gratuity, bonus or any other employee benefit, and is solely responsible for the Consultant's own taxes and statutory compliances. The Consultant shall not engage any sub-contractor or assistant for the Services without the Client's prior written consent, and remains responsible for anyone so engaged, who shall be bound by obligations equivalent to clauses 8 to 10.

12. **Warranties and indemnity.** The Consultant warrants that (a) the Consultant is free to enter into this Agreement; (b) the Services will be performed with reasonable skill and care; and (c) the Work Product will be the Consultant's original work and its use by the Client as contemplated by this Agreement will not infringe any third party's rights. The Consultant shall indemnify the Client against any third-party claim that the Work Product infringes that third party's intellectual property rights, except to the extent caused by materials or instructions supplied by the Client.

13. **Limitation of liability.** Except for liability for breach of clause 9 or 10, under the indemnity in clause 12, or for fraud or wilful misconduct: (a) neither party shall be liable to the other for any indirect or consequential loss, or for loss of profit, revenue or goodwill; and (b) each party's total liability arising out of or in connection with this Agreement shall not exceed {{liability_cap}}. Nothing in this clause limits the Client's obligation to pay the Fees.

14. **Termination.** Either party may terminate this Agreement by giving {{notice_days}} days' written notice to the other. Either party may terminate it immediately by written notice if the other party commits a material breach and does not remedy it within fifteen days of written notice. On termination: (a) the Client shall pay the Fees for the Services properly performed up to the date of termination (for a fixed fee, a fair proportion based on the work completed); (b) the Consultant shall deliver to the Client all Work Product, including work in progress, which shall vest in the Client under clause 8 on payment; and (c) each party shall return or destroy the other's confidential material. Clauses 6, 8 to 10, 12, 13 and 15 to 17 shall survive termination.

15. **Non-solicitation.** During the term of this Agreement and for {{non_solicit_months}} months after it ends, neither party shall solicit for employment or engagement any employee of the other party with whom it dealt in connection with the Services, without the other party's prior written consent. General advertisements not targeted at such persons are not prohibited.

16. **Dispute resolution.** ${arbitration("Agreement")}

17. **General.** This Agreement, with its Schedule, is the entire agreement between the parties on its subject matter and supersedes all prior understandings. It may be amended only in writing signed by both parties. The Consultant may not assign or sub-contract it without the Client's prior written consent. Notices shall be given in writing to the addresses stated above or to an email address a party has notified in writing. If any provision is held invalid, the rest shall remain in force. This Agreement shall be governed by the laws of India, and may be executed in counterparts and by electronic signature, each of which shall be deemed an original.

IN WITNESS WHEREOF the parties have signed this Agreement on the date and at the place first written above.

**For {{client_name}}** (Client)
Name and designation: {{client_signatory}}
Signature: ____________________

**{{consultant_name}}** (Consultant)
Name and designation (if signing for a firm or company): {{consultant_signatory}}
Signature: ____________________

${witnesses}

## SCHEDULE: SCOPE OF SERVICES

{{services_scope|numbered}}`,
  bodyHi: null,
  lawRefs: [
    "Indian Contract Act, 1872",
    "Copyright Act, 1957, s.18 and s.19 (assignment)",
    "Central Goods and Services Tax Act, 2017",
    "Digital Personal Data Protection Act, 2023",
    "Arbitration and Conciliation Act, 1996",
  ],
  esignAllowed: true,
  checks: [
    "Pay stamp duty as an agreement under your State's stamp law.",
    "Confirm whether GST applies to the consultant's services and that invoices show the GSTIN and correct tax; some services are taxed under reverse charge, where the client pays the GST.",
    "Deduct TDS at the rate and threshold that apply to the nature of the payment (professional or technical fees, or contract work) under the current income-tax law.",
    "Keep the relationship genuinely independent: if the consultant works fixed hours under the client's control like an employee, labour law, provident fund and ESI obligations may follow.",
    "Post-term non-solicitation clauses can be challenged under Section 27 of the Indian Contract Act, 1872; keep them narrow and short.",
    "If the consultant is outside India, check FEMA, withholding tax and GST on import of services before signing.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const oneWayNda: DraftTemplate = {
  slug: "one-way-non-disclosure-agreement",
  title: "One-way non-disclosure agreement (unilateral NDA)",
  titleHi: "एकपक्षीय गोपनीयता अनुबंध (एनडीए)",
  category: "Contracts",
  summary:
    "Unilateral confidentiality agreement under which only the disclosing party shares information and the recipient (an employee, freelancer, vendor or prospective investor) agrees to protect it, with exclusions, permitted use, return of material and remedies.",
  useWhen:
    "Signed before a business shares confidential information with someone who will not be sharing theirs, such as a vendor, consultant, new hire or prospective investor.",
  fields: [
    ...organisation("discloser", "Disclosing party", "Parties"),
    ...organisation("recipient", "Recipient", "Parties"),
    {
      name: "recipient_type",
      label: "The recipient is",
      type: "select",
      required: true,
      group: "Parties",
      options: [
        { value: "employee", label: "an employee or prospective employee of the Disclosing Party" },
        { value: "consultant", label: "a consultant or freelancer engaged, or proposed to be engaged, by the Disclosing Party" },
        { value: "vendor", label: "a vendor or service provider, or a prospective vendor or service provider, to the Disclosing Party" },
        { value: "investor", label: "a prospective investor in the Disclosing Party" },
      ],
    },
    {
      name: "purpose",
      label: "Purpose of sharing information",
      type: "text",
      required: true,
      group: "Terms",
      placeholder: "e.g. evaluating a possible investment in the Disclosing Party",
    },
    { name: "effective_date", label: "Effective date", type: "date", required: true, group: "Terms", defaultToday: true },
    { name: "term_years", label: "Agreement term (years)", type: "number", required: true, group: "Terms", defaultValue: "2", min: 1, max: 10 },
    {
      name: "survival_years",
      label: "Confidentiality continues for (years after the term)",
      type: "number",
      required: true,
      group: "Terms",
      defaultValue: "3",
      min: 1,
      max: 10,
    },
    { name: "jurisdiction", label: "Courts with jurisdiction (city)", type: "text", required: true, group: "Terms" },
    signatory("discloser", "Disclosing party", "Signatures"),
    signatory("recipient", "Recipient", "Signatures"),
    { name: "place", label: "Place of execution", type: "text", required: true, group: "Signatures" },
  ],
  bodyEn: `# NON-DISCLOSURE AGREEMENT

^^ (One-way)

This Non-Disclosure Agreement ("Agreement") is made at {{place}} and is effective from {{effective_date|long}} ("Effective Date")

## BETWEEN

{{discloser_name}}, {{discloser_description}} (hereinafter the "Disclosing Party");

## AND

{{recipient_name}}, {{recipient_description}} (hereinafter the "Recipient").

WHEREAS the Recipient is {{recipient_type}}, and the Disclosing Party proposes to disclose certain confidential information to the Recipient for the purpose of {{purpose}} (the "Purpose"); and the Recipient has agreed to receive and protect that information on the following terms. Only the Disclosing Party will disclose confidential information under this Agreement.

## NOW THE PARTIES AGREE AS FOLLOWS:

1. **Confidential Information.** "Confidential Information" means all non-public information, in any form or medium, disclosed by or on behalf of the Disclosing Party to the Recipient, or otherwise obtained by the Recipient from the Disclosing Party, whether before or after the Effective Date, in connection with the Purpose, including business plans, financial information, customer and supplier details, pricing, technical data, software, source code, designs, know-how and trade secrets, whether or not marked as confidential, which a reasonable person would understand to be confidential. It includes all notes, analyses and other material prepared by the Recipient that contain or reflect such information.

2. **Exclusions.** Confidential Information does not include information that the Recipient can show (a) is or becomes publicly available other than through a breach of this Agreement; (b) was lawfully known to the Recipient before disclosure, without an obligation of confidence; (c) is lawfully received from a third party without restriction; or (d) is independently developed by the Recipient without use of the Confidential Information.

3. **Obligations of the Recipient.** The Recipient shall (a) use the Confidential Information only for the Purpose; (b) not disclose it to any person other than those of the Recipient's directors, employees and professional advisers who need to know it for the Purpose, have been told of its confidential nature and are bound by obligations of confidentiality no less protective than this Agreement (the "Representatives"), and, if the Recipient is an individual, not disclose it to anyone without the Disclosing Party's prior written consent; (c) protect it with at least the degree of care the Recipient uses for the Recipient's own confidential information, and in no event less than reasonable care; (d) not copy or reproduce it except as reasonably needed for the Purpose; (e) not reverse engineer, decompile or analyse the composition of any software, sample or prototype provided; and (f) promptly notify the Disclosing Party in writing on becoming aware of any unauthorised use or disclosure, and help it to limit the consequences.

4. **Representatives.** The Recipient is responsible for any act or omission of its Representatives that would be a breach of this Agreement if done by the Recipient.

5. **Compelled and protected disclosure.** If the Recipient is required by law, regulation or order of a court or authority to disclose any Confidential Information, the Recipient may do so to the extent required, after giving the Disclosing Party prompt written notice where lawful, so that the Disclosing Party may seek a protective order. Nothing in this Agreement prevents the Recipient from reporting a possible violation of law to a government, regulatory or law enforcement authority, or from making any other disclosure that the law protects.

6. **Return or destruction.** On the Disclosing Party's written request, or on the expiry or termination of this Agreement, the Recipient shall promptly return or destroy all Confidential Information and copies in the Recipient's possession or control, and confirm this in writing, except copies the Recipient must retain by law, which shall remain subject to this Agreement.

7. **No licence, warranty or obligation.** All Confidential Information remains the property of the Disclosing Party. Nothing in this Agreement grants the Recipient any licence or right in it, other than to use it for the Purpose. Confidential Information is provided "as is", without any warranty. This Agreement does not oblige either party to enter into any further agreement or transaction, and does not create any employment, agency or partnership.

8. **Term.** This Agreement shall remain in force for {{term_years}} year(s) from the Effective Date, unless the Disclosing Party terminates it earlier by written notice. The Recipient's obligations shall survive for {{survival_years}} year(s) after the expiry or termination of this Agreement, and in respect of trade secrets for as long as they remain trade secrets.

9. **Remedies.** The Recipient acknowledges that unauthorised use or disclosure of Confidential Information may cause the Disclosing Party irreparable harm for which damages may not be an adequate remedy, and that the Disclosing Party shall be entitled to seek specific performance and injunctive relief, in addition to compensation for any loss caused by a breach of this Agreement by the Recipient or its Representatives and any other remedy available in law.

10. **Governing law and jurisdiction.** This Agreement shall be governed by the laws of India. The courts at {{jurisdiction}} shall have exclusive jurisdiction over any dispute arising out of or in connection with it.

11. **General.** This Agreement is the entire agreement between the parties on its subject matter and supersedes all prior understandings. It may be amended only in writing signed by both parties. The Recipient may not assign it. If any provision is held invalid, the rest shall remain in force. It may be executed in counterparts and by electronic signature, each of which shall be deemed an original.

IN WITNESS WHEREOF the parties have executed this Agreement on the date first written above.

**For {{discloser_name}}** (Disclosing Party)
Name and designation: {{discloser_signatory}}
Signature: ____________________

**{{recipient_name}}** (Recipient)
Name and designation (if signing for an organisation): {{recipient_signatory}}
Signature: ____________________`,
  bodyHi: null,
  lawRefs: ["Indian Contract Act, 1872", "Specific Relief Act, 1963", "Information Technology Act, 2000 (electronic signatures)"],
  esignAllowed: true,
  checks: [
    "Pay stamp duty as an agreement under your State's Stamp Act; an unstamped agreement can face admissibility objections.",
    "Do not add a non-compete restraint that operates after the relationship ends; Section 27 of the Indian Contract Act, 1872 makes agreements in restraint of trade void, subject to limited exceptions.",
    "For employees, make sure this NDA is consistent with the confidentiality and IP clauses of the appointment letter.",
    "If the Disclosing Party is a listed company, information shared with a prospective investor may be unpublished price sensitive information under the SEBI (Prohibition of Insider Trading) Regulations, 2015; follow those rules before sharing.",
    "Confirm the signatories' authority (board resolution or authorisation letter for companies).",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const commercialRent: DraftTemplate = {
  slug: "commercial-rent-agreement",
  title: "Commercial rent agreement (shop or office)",
  titleHi: "व्यावसायिक किराया अनुबंध (दुकान या कार्यालय)",
  category: "Property",
  summary:
    "Agreement for a shop, office or other commercial premises, as an 11-month leave and licence or a lease for a longer term, with rent escalation, security deposit, maintenance, fit-outs, lock-in, GST and TDS, termination and handing back possession.",
  useWhen: "Signed by the owner and a business occupant before the occupant takes possession of a shop, office or other commercial premises.",
  fields: [
    { name: "owner_name", label: "Owner's name", type: "text", required: true, group: "Owner" },
    {
      name: "owner_description",
      label: "Owner's parentage or company details",
      type: "text",
      required: true,
      group: "Owner",
      placeholder: "e.g. S/o Suresh Gupta",
    },
    { name: "owner_address", label: "Owner's address", type: "text", required: true, group: "Owner" },
    { name: "occupant_name", label: "Occupant's name (business)", type: "text", required: true, group: "Occupant" },
    {
      name: "occupant_description",
      label: "Occupant's description",
      type: "text",
      required: true,
      group: "Occupant",
      placeholder: "e.g. a company incorporated under the Companies Act, 2013 / a sole proprietorship of Ramesh Kumar",
    },
    { name: "occupant_address", label: "Occupant's registered or permanent address", type: "text", required: true, group: "Occupant" },
    {
      name: "premises_description",
      label: "Premises: full address and description",
      type: "textarea",
      required: true,
      group: "Premises",
      placeholder: "e.g. Shop No. 12, ground floor, City Centre, Hazratganj, Lucknow, carpet area about 400 sq. ft., with one covered parking slot",
    },
    {
      name: "permitted_use",
      label: "Permitted business use",
      type: "text",
      required: true,
      group: "Premises",
      placeholder: "e.g. a retail pharmacy / a software development office",
    },
    {
      name: "arrangement",
      label: "Type of arrangement",
      type: "select",
      required: true,
      group: "Term",
      help: "Leave and licence: usually up to 11 months, no tenancy. Lease: creates a tenancy for the term; a lease for more than a year must be registered.",
      options: [
        {
          value: "licence",
          label:
            "a leave and licence. It is a licence within the meaning of the Indian Easements Act, 1882, and does not create any tenancy, lease or other interest in the Premises in favour of the Occupant; legal possession of the Premises remains with the Owner at all times, and the Monthly Fee is a licence fee",
        },
        {
          value: "lease",
          label:
            "a lease of the Premises by the Owner to the Occupant for the term stated in clause 3, governed by the Transfer of Property Act, 1882, and the Monthly Fee is rent",
        },
      ],
    },
    { name: "start_date", label: "Starts on", type: "date", required: true, group: "Term" },
    { name: "term_months", label: "Term (months)", type: "number", required: true, group: "Term", defaultValue: "11", min: 1, max: 360 },
    {
      name: "lock_in_months",
      label: "Lock-in period (months)",
      type: "number",
      required: true,
      group: "Term",
      defaultValue: "6",
      min: 0,
      max: 120,
      help: "Neither side may end the agreement early during the lock-in, except for breach. Enter 0 for none; keep it within the term.",
    },
    { name: "notice_months", label: "Notice to end after the lock-in (months)", type: "number", required: true, group: "Term", defaultValue: "3", min: 1, max: 12 },
    { name: "monthly_rent", label: "Monthly rent / licence fee (₹)", type: "number", required: true, group: "Money", min: 1 },
    { name: "rent_due_day", label: "Due by day of month", type: "number", required: true, group: "Money", defaultValue: "7", min: 1, max: 28 },
    { name: "escalation_percent", label: "Increase every 12 months (%)", type: "number", required: true, group: "Money", defaultValue: "5", min: 0, max: 25 },
    {
      name: "fit_out_days",
      label: "Rent-free fit-out period (days)",
      type: "number",
      required: true,
      group: "Money",
      defaultValue: "0",
      min: 0,
      max: 180,
      help: "Enter 0 if there is no rent-free period.",
    },
    { name: "security_deposit", label: "Refundable security deposit (₹)", type: "number", required: true, group: "Money", min: 0 },
    {
      name: "maintenance_by",
      label: "Building / society maintenance paid by",
      type: "select",
      required: true,
      group: "Money",
      options: [
        { value: "occupant", label: "the Occupant" },
        { value: "owner", label: "the Owner" },
      ],
    },
    {
      name: "stamp_duty_by",
      label: "Stamp duty and registration paid by",
      type: "select",
      required: true,
      group: "Execution",
      options: [
        { value: "occupant", label: "the Occupant" },
        { value: "owner", label: "the Owner" },
        { value: "shared", label: "the Owner and the Occupant in equal shares" },
      ],
    },
    { name: "jurisdiction", label: "Courts with jurisdiction (city)", type: "text", required: true, group: "Execution" },
    signatory("occupant", "Occupant", "Execution"),
    ...execution("Execution"),
  ],
  bodyEn: `# COMMERCIAL RENT AGREEMENT

This Agreement for the use of commercial premises ("Agreement") is made and executed at {{place}} on {{date|long}}

## BETWEEN

{{owner_name}}, {{owner_description}}, residing at / having its office at {{owner_address}}, hereinafter called the "OWNER" (which expression shall, unless repugnant to the context or meaning thereof, include the Owner's heirs, executors, administrators, successors and assigns) of the ONE PART;

## AND

{{occupant_name}}, {{occupant_description}}, having its address at {{occupant_address}}, hereinafter called the "OCCUPANT" (which expression shall, unless repugnant to the context or meaning thereof, include the Occupant's successors and permitted assigns) of the OTHER PART.

WHEREAS the Owner is the lawful owner of, and is otherwise well and sufficiently entitled to, the commercial premises described below (the "Premises"):
{{premises_description}}

AND WHEREAS the Occupant wishes to use the Premises for its business, and the Owner has agreed to permit such use on the following terms and conditions.

## NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:

1. **Nature of the arrangement.** This Agreement is {{arrangement}}.

2. **Permitted use.** The Occupant shall use the Premises only for {{permitted_use}}, and for no other purpose, in compliance with all applicable laws and the rules and bye-laws of the building, market or society. The Occupant shall not use the Premises for residence or for any unlawful, hazardous or offensive purpose, and shall not cause nuisance or annoyance to neighbours.

3. **Term.** The term of this Agreement is {{term_months}} months commencing from {{start_date|long}} (the "Start Date"). Any renewal shall be by a fresh written agreement on such terms as the parties may agree, subject to the escalation in clause 5.

4. **Monthly Fee.** The Occupant shall pay the Owner a monthly rent or licence fee, as the case may be (the "Monthly Fee"), of ₹{{monthly_rent|inr}}/- (Rupees {{monthly_rent|words}} only), in advance, on or before the {{rent_due_day|ordinal}} day of each English calendar month, by bank transfer to the account notified in writing by the Owner.

5. **Escalation.** The Monthly Fee shall increase by {{escalation_percent}}% over the Monthly Fee last payable on the expiry of every twelve months from the Start Date, including on any renewal.

6. **Fit-out period.** No Monthly Fee shall be payable for the first {{fit_out_days}} day(s) from the Start Date, to enable the Occupant to carry out its fit-out works. Charges for utilities consumed during that period shall be payable by the Occupant.

7. **Security deposit.** The Occupant has paid, or shall pay on or before the Start Date, an interest-free refundable security deposit of ₹{{security_deposit|inr}}/- (Rupees {{security_deposit|words}} only). The Occupant shall not adjust the deposit against the Monthly Fee. The Owner shall refund the deposit on the expiry or earlier termination of this Agreement, at the same time as the Occupant hands over vacant and peaceful possession of the Premises, after deducting any unpaid Monthly Fee, charges and taxes, and the cost of repairing damage beyond normal wear and tear.

8. **Maintenance, utilities and taxes.** Maintenance charges payable to the building, market association or society for the Premises shall be borne by {{maintenance_by}}. The Occupant shall pay all electricity, water, telephone, internet and other utility charges for the Premises as per actual bills from the Start Date, and any increase in the sanctioned electricity load shall be obtained at the Occupant's cost with the Owner's consent. Property tax and other taxes levied on the Premises as property shall be paid by the Owner.

9. **GST and TDS.** The Monthly Fee is exclusive of Goods and Services Tax (GST). Where GST is payable on the Monthly Fee, the Occupant shall pay it in addition to the Monthly Fee against a valid tax invoice issued by the Owner, or shall pay it directly to the Government where the law places that liability on the Occupant. The Occupant shall deduct tax at source from the Monthly Fee where required by the income-tax law in force, and shall furnish TDS certificates to the Owner within the prescribed time.

10. **Fit-outs and alterations.** The Occupant may, at its own cost, carry out non-structural interior works, partitions, fixtures, signage and installations needed for the permitted use, after giving the Owner prior written details of them. The Occupant shall not make any structural change, or alter the façade, common areas or services of the building, without the Owner's prior written consent and the approvals required by law. On the expiry or termination of this Agreement, the Occupant shall remove its fit-outs and restore the Premises to the condition in which they were received, subject to normal wear and tear, or, if the Owner so chooses in writing, leave the fit-outs in place without any claim to compensation.

11. **Licences and compliance.** The Occupant shall obtain and maintain, at its own cost, all registrations, licences and permissions required for its business at the Premises (such as shop and establishment registration, trade licence and fire safety approvals, where applicable), and the Owner shall provide the documents reasonably required for them, such as proof of ownership and a no-objection letter. The Occupant shall comply with all laws applicable to its business, and shall indemnify the Owner against any penalty or claim arising from the Occupant's business.

12. **Repairs.** The Owner shall carry out structural repairs and repairs to the main water and electricity lines. The Occupant shall carry out day-to-day and minor repairs at its own cost, and keep the Premises in good condition.

13. **Insurance.** The Owner shall insure the building structure of the Premises. The Occupant shall insure its own stock, fit-outs, equipment and other belongings in the Premises, and its liability to third parties, at its own cost.

14. **No transfer.** The Occupant shall not sub-let, sub-license, assign or part with possession of the Premises or any part of them, or permit any other person to use them, without the Owner's prior written consent.

15. **Inspection.** The Owner or the Owner's authorised representative may inspect the Premises at reasonable hours after giving the Occupant at least twenty-four hours' notice.

16. **Lock-in period.** Neither party shall terminate this Agreement during the first {{lock_in_months}} months from the Start Date (the "Lock-in Period"), except under clause 17 for breach. If the Occupant vacates the Premises during the Lock-in Period other than because of the Owner's breach, the Occupant shall pay the Monthly Fee for the unexpired part of the Lock-in Period as agreed compensation.

17. **Termination.** After the Lock-in Period, either party may terminate this Agreement by giving {{notice_months}} months' written notice to the other. The Owner may terminate this Agreement by fifteen days' written notice if the Occupant fails to pay the Monthly Fee for two consecutive months, or commits a breach of any other term and does not remedy it within thirty days of written notice. The Occupant may terminate this Agreement by written notice if the Premises become unfit for use for reasons not attributable to the Occupant and the Owner does not restore them within thirty days.

18. **Handing back possession.** On the expiry or earlier termination of this Agreement, the Occupant shall hand over vacant and peaceful possession of the Premises to the Owner in the condition required by clause 10, along with all keys and access cards. If the Occupant fails to do so, the Occupant shall pay the Owner compensation for use and occupation at twice the last Monthly Fee, calculated on a daily basis, for the period of delay, without prejudice to the Owner's other remedies.

19. **Stamp duty and registration.** The stamp duty and registration charges on this Agreement, as applicable under the law of the State in which the Premises are situated, shall be borne by {{stamp_duty_by}}. Where this Agreement must be registered, both parties shall appear before the registering authority, in person or through the online process, for that purpose.

20. **Governing law and jurisdiction.** This Agreement shall be governed by the laws of India, and the courts at {{jurisdiction}} shall have jurisdiction over any dispute arising out of it.

IN WITNESS WHEREOF the parties have signed this Agreement on the date and at the place first written above.

**OWNER**
Name: {{owner_name}}
Signature: ____________________

**For {{occupant_name}}** (Occupant)
Name and designation: {{occupant_signatory}}
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: [
    "Indian Easements Act, 1882, s.52 (licence)",
    "Transfer of Property Act, 1882, s.105 and s.107 (lease)",
    "Registration Act, 1908, s.17",
    "Central Goods and Services Tax Act, 2017",
    "State stamp and rent control laws",
  ],
  esignAllowed: false,
  esignNote:
    "If this is a lease, it transfers an interest in immovable property, which the First Schedule of the Information Technology Act, 2000 excludes from electronic signature, and a registrable lease is signed before the Sub-Registrar. Print it on stamp paper and sign in ink before witnesses.",
  checks: [
    "Stamp duty depends on the State, the term, the rent and the deposit; pay it before or at execution (e-stamping is available in many States).",
    "A lease from year to year or for a term exceeding one year must be registered under the Registration Act, 1908. In Maharashtra, leave and licence agreements must be registered whatever their term. Check your State's rules.",
    "GST is generally payable on commercial rent. If the owner is GST-registered, GST is charged on the invoice; in some cases the occupant pays it under reverse charge instead. Confirm the current position and the owner's GSTIN.",
    "Deduct TDS on rent if the income-tax law requires it, and collect the owner's PAN.",
    "Police verification of tenants and occupants is required in some cities; check local orders.",
    "A lock-in clause requiring rent for the unexpired lock-in may be tested as a penalty under Section 74 of the Indian Contract Act, 1872; keep it a genuine pre-estimate of loss.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const rentReceipt: DraftTemplate = {
  slug: "rent-receipt",
  title: "Rent receipt (for HRA)",
  titleHi: "किराया रसीद (एचआरए हेतु)",
  category: "Property",
  summary:
    "Rent receipt signed by the landlord showing the tenant, premises, period, amount in figures and words, mode and date of payment and the landlord's PAN, for house rent allowance claims.",
  useWhen: "Issued by a landlord to a tenant each month or for a period, usually so the tenant can claim house rent allowance (HRA) from the employer.",
  fields: [
    { name: "receipt_number", label: "Receipt number (optional)", type: "text", group: "Rent", fallback: "______" },
    { name: "tenant_name", label: "Tenant's name", type: "text", required: true, group: "Rent" },
    {
      name: "premises_address",
      label: "Address of the rented premises",
      type: "textarea",
      required: true,
      group: "Rent",
      placeholder: "e.g. Flat No. 402, Sunrise Apartments, Gomti Nagar, Lucknow",
    },
    { name: "period_from", label: "Rent period from", type: "date", required: true, group: "Rent" },
    { name: "period_to", label: "Rent period to", type: "date", required: true, group: "Rent" },
    { name: "rent_amount", label: "Rent received (₹)", type: "number", required: true, group: "Rent", min: 1 },
    {
      name: "payment_mode",
      label: "Paid by",
      type: "select",
      required: true,
      group: "Payment",
      options: [...paymentModes, { value: "cash", label: "cash" }],
    },
    { name: "payment_date", label: "Date of payment", type: "date", required: true, group: "Payment" },
    {
      name: "payment_reference",
      label: "Transaction ID or cheque number (optional)",
      type: "text",
      group: "Payment",
      fallback: "Not applicable",
    },
    { name: "landlord_name", label: "Landlord's name", type: "text", required: true, group: "Landlord" },
    { name: "landlord_address", label: "Landlord's address", type: "text", required: true, group: "Landlord" },
    {
      name: "landlord_pan",
      label: "Landlord's PAN (optional)",
      type: "text",
      group: "Landlord",
      fallback: "Not provided",
      placeholder: "e.g. ABCDE1234F",
      help: "Employers usually need the landlord's PAN for an HRA claim once the rent paid in the year is above the limit set under the income-tax rules; check the current limit.",
    },
    { name: "place", label: "Place", type: "text", required: true, group: "Landlord" },
    { name: "date", label: "Receipt date", type: "date", required: true, group: "Landlord", defaultToday: true },
  ],
  bodyEn: `# RENT RECEIPT

^^ Receipt No. {{receipt_number}}

Received with thanks from {{tenant_name}} the sum of ₹{{rent_amount|inr}}/- (Rupees {{rent_amount|words}} only) by {{payment_mode}} on {{payment_date}} (reference: {{payment_reference}}), being the rent for the period from {{period_from}} to {{period_to}} for the premises at:
{{premises_address}}

Landlord's name: {{landlord_name}}
Landlord's address: {{landlord_address}}
Landlord's PAN: {{landlord_pan}}

Place: {{place}}
Date: {{date}}

>> [Revenue stamp, if paid in cash]

>> ____________________
>> Signature of Landlord
>> {{landlord_name}}`,
  bodyHi: null,
  lawRefs: ["Indian Stamp Act, 1899 (stamp duty on receipts)", "Income-tax law on house rent allowance"],
  esignAllowed: true,
  checks: [
    "If the rent is paid in cash and the amount is above the limit in the Indian Stamp Act, 1899, issue a signed paper receipt with a revenue stamp and sign across the stamp.",
    "Pay rent by bank transfer, UPI or cheque where possible; employers and the tax department can then verify it easily.",
    "Employers usually ask for the landlord's PAN once the annual rent crosses the limit in the income-tax rules; if the landlord has no PAN, a signed declaration from the landlord is usually needed instead.",
    "Rent paid to a relative should be genuine, paid through the bank and shown by the relative as income; claims that are not are commonly questioned.",
    "Keep the rent agreement with the receipts; the employer or the tax department may ask for it.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const experienceRelieving: DraftTemplate = {
  slug: "experience-and-relieving-letter",
  title: "Experience and relieving letter",
  titleHi: "अनुभव एवं कार्यमुक्ति पत्र",
  category: "Employment",
  summary:
    "Combined letter from an employer certifying an employee's period of service and designation and relieving them from duty, with an optional conduct statement and the status of dues and handover.",
  useWhen: "Issued by the employer on or after the employee's last working day, once the notice period, handover and exit clearance are complete.",
  fields: [
    { name: "company_name", label: "Employer name", type: "text", required: true, group: "Employer" },
    { name: "company_address", label: "Employer address", type: "textarea", required: true, group: "Employer" },
    { name: "signatory_name", label: "Signatory's name", type: "text", required: true, group: "Employer" },
    {
      name: "signatory_designation",
      label: "Signatory's designation",
      type: "text",
      required: true,
      group: "Employer",
      placeholder: "e.g. Head, Human Resources",
    },
    { name: "reference_number", label: "Letter reference number (optional)", type: "text", group: "Employer", fallback: "______" },
    { name: "employee_name", label: "Employee's name", type: "text", required: true, group: "Employee" },
    { name: "employee_id", label: "Employee code (optional)", type: "text", group: "Employee", fallback: "______" },
    { name: "designation", label: "Last designation", type: "text", required: true, group: "Employee" },
    { name: "department", label: "Department", type: "text", required: true, group: "Employee", placeholder: "e.g. Finance" },
    { name: "joining_date", label: "Date of joining", type: "date", required: true, group: "Service" },
    { name: "relieving_date", label: "Last working day", type: "date", required: true, group: "Service" },
    {
      name: "separation_reason",
      label: "How the employment ended",
      type: "select",
      required: true,
      group: "Service",
      options: [
        { value: "resigned", label: "resigned from the services of the Company, and the resignation was accepted" },
        { value: "contract_end", label: "completed the agreed term of employment with the Company" },
        { value: "mutual", label: "separated from the Company by mutual agreement" },
        { value: "retired", label: "retired from the services of the Company on superannuation" },
      ],
    },
    {
      name: "responsibilities",
      label: "Key responsibilities (optional sentence)",
      type: "textarea",
      group: "Service",
      fallback: "",
      help: "Optional, e.g. During this period, the employee's responsibilities included preparing monthly management accounts and handling GST filings.",
    },
    {
      name: "conduct",
      label: "Conduct statement",
      type: "select",
      required: true,
      group: "Service",
      options: [
        {
          value: "good",
          label: "During the period of service, the employee's conduct was found to be good, and the employee discharged the duties assigned diligently.",
        },
        { value: "satisfactory", label: "During the period of service, the employee's conduct was found to be satisfactory." },
        {
          value: "neutral",
          label: "This letter is issued at the employee's request to confirm the period of service and designation only.",
        },
      ],
    },
    {
      name: "dues_status",
      label: "Dues and handover",
      type: "select",
      required: true,
      group: "Service",
      options: [
        {
          value: "settled",
          label:
            "The employee has handed over charge and all Company property and documents, and the full and final settlement of dues between the employee and the Company has been completed.",
        },
        {
          value: "in_process",
          label:
            "The employee has handed over charge and all Company property and documents. The employee's full and final settlement is being processed and will be paid in accordance with the Company's policy and applicable law.",
        },
      ],
    },
    { name: "date", label: "Letter date", type: "date", required: true, group: "Service", defaultToday: true },
  ],
  bodyEn: `**{{company_name}}**
{{company_address}}

Ref. No.: {{reference_number}}
Date: {{date}}

## EXPERIENCE AND RELIEVING LETTER

^^ TO WHOM IT MAY CONCERN

This is to certify that {{employee_name}} (Employee Code: {{employee_id}}) was employed with {{company_name}} (the "Company") from {{joining_date|long}} to {{relieving_date|long}}. At the time of leaving, the employee held the designation of {{designation}} in the {{department}} department.

{{responsibilities}}

{{conduct}}

**Relieving.** {{employee_name}} {{separation_reason}}. The employee is relieved from the services of the Company with effect from the close of working hours on {{relieving_date|long}}.

{{dues_status}}

The employee's obligations regarding the confidentiality of the Company's information under the terms of employment continue after relieving.

We wish {{employee_name}} every success in the future.

For {{company_name}}

____________________
{{signatory_name}}
{{signatory_designation}}`,
  bodyHi: null,
  lawRefs: ["Indian Contract Act, 1872", "Code on Wages, 2019", "Applicable State Shops and Establishments legislation"],
  esignAllowed: true,
  checks: [
    "Issue the letter only after the notice period, handover and exit clearance are complete, and keep the employee's acknowledgment of receipt.",
    "State only facts you can verify. If you comment on conduct, it must be accurate; choose the neutral option where company policy is not to comment.",
    "Pay the full and final settlement within the time required by the wage law that applies to the employee; the Code on Wages, 2019 requires prompt payment after resignation or termination.",
    "Do not withhold the relieving letter to recover a disputed amount from the employee without legal advice.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const personalLoan: DraftTemplate = {
  slug: "personal-loan-agreement",
  title: "Personal loan agreement (between individuals)",
  titleHi: "व्यक्तिगत ऋण अनुबंध (व्यक्तियों के बीच)",
  category: "Personal",
  summary:
    "Loan agreement between friends or relatives recording the principal, interest (or none), repayment by instalments or on a fixed date, payment through banking channels, default and acceleration, optional security cheques and jurisdiction.",
  useWhen: "Signed when one individual lends money to another, so that the amount, repayment terms and consequences of default are recorded in writing.",
  fields: [
    ...individual("lender", "Lender", "Lender"),
    ...individual("borrower", "Borrower", "Borrower"),
    { name: "principal_amount", label: "Loan amount (₹)", type: "number", required: true, group: "Loan", min: 1 },
    { name: "disbursement_date", label: "Date the loan is or was paid", type: "date", required: true, group: "Loan" },
    { name: "disbursement_mode", label: "Paid to the borrower by", type: "select", required: true, group: "Loan", options: paymentModes },
    { name: "disbursement_reference", label: "Transaction ID or cheque number (optional)", type: "text", group: "Loan", fallback: "______" },
    { name: "loan_purpose", label: "Purpose (optional)", type: "text", group: "Loan", fallback: "the Borrower's personal needs" },
    {
      name: "interest_rate",
      label: "Interest (% per year)",
      type: "number",
      required: true,
      group: "Loan",
      defaultValue: "0",
      min: 0,
      max: 36,
      help: "Enter 0 for an interest-free loan.",
    },
    {
      name: "repayment_mode",
      label: "Repayment",
      type: "select",
      required: true,
      group: "Repayment",
      options: [
        { value: "instalments", label: "in instalments as set out below" },
        { value: "lump_sum", label: "in one lump sum" },
      ],
    },
    {
      name: "final_repayment_date",
      label: "Everything repaid by",
      type: "date",
      required: true,
      group: "Repayment",
      help: "For a lump sum, the repayment date. For instalments, the date of the last instalment.",
    },
    {
      name: "instalment_details",
      label: "Instalment schedule (optional)",
      type: "textarea",
      group: "Repayment",
      fallback: "Not applicable; the Loan is repayable in one lump sum on or before the Final Repayment Date.",
      help: "e.g. 12 monthly instalments of ₹25,000 each, due on the 5th of every month starting 05.01.2027.",
    },
    {
      name: "grace_days",
      label: "Grace period for a missed payment (days)",
      type: "number",
      required: true,
      group: "Repayment",
      defaultValue: "15",
      min: 0,
      max: 90,
    },
    {
      name: "security_cheques",
      label: "Security cheques",
      type: "select",
      required: true,
      group: "Security",
      options: [
        { value: "none", label: "The Borrower has not given any cheque as security for the Loan." },
        {
          value: "given",
          label:
            "The Borrower has handed over to the Lender the cheque(s) described below as security for repayment of the Loan. The Lender may present a security cheque only after an event of default, only for an amount not exceeding the amount then legally due under this Agreement, and only after giving the Borrower at least seven days' written notice. On full repayment, the Lender shall return all unused security cheques to the Borrower.",
        },
      ],
    },
    {
      name: "cheque_details",
      label: "Cheque details (optional)",
      type: "textarea",
      group: "Security",
      fallback: "Not applicable.",
      help: "Cheque numbers, bank and branch, and whether the amount and date are left blank.",
    },
    { name: "jurisdiction", label: "Courts with jurisdiction (city)", type: "text", required: true, group: "Execution" },
    ...execution("Execution"),
  ],
  bodyEn: `# LOAN AGREEMENT

This Loan Agreement ("Agreement") is made and executed at {{place}} on {{date|long}}

## BETWEEN

{{lender_name}}, {{lender_parentage}}, residing at {{lender_address}}, hereinafter called the "LENDER" (which expression shall include the Lender's heirs, executors, administrators and legal representatives) of the ONE PART;

## AND

{{borrower_name}}, {{borrower_parentage}}, residing at {{borrower_address}}, hereinafter called the "BORROWER" (which expression shall include the Borrower's heirs, executors, administrators and legal representatives) of the OTHER PART.

WHEREAS the Borrower has requested the Lender for a personal loan for {{loan_purpose}}, and the Lender, because of the personal relationship between the parties and not in the course of any money-lending business, has agreed to lend it on the following terms.

## NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:

1. **Loan.** The Lender has agreed to lend, and the Borrower has agreed to borrow, ₹{{principal_amount|inr}}/- (Rupees {{principal_amount|words}} only) (the "Loan"). The Lender has paid, or shall pay, the Loan to the Borrower on {{disbursement_date|long}} by {{disbursement_mode}} (transaction reference: {{disbursement_reference}}). The Borrower's obligations under this Agreement apply to the amount actually received.

2. **Interest.** The Loan shall carry simple interest at {{interest_rate}}% per annum on the principal outstanding from time to time, from the date of disbursement until repayment. Where this rate is zero, the Loan is interest-free, but clause 7 shall still apply on default.

3. **Repayment.** The Borrower shall repay the Loan, with interest (if any), {{repayment_mode}}, and in any event shall repay all amounts due under this Agreement in full on or before {{final_repayment_date|long}} (the "Final Repayment Date").
Instalment schedule: {{instalment_details}}
Payments shall be applied first towards interest due, if any, and then towards principal.

4. **Mode of payment.** The Loan has been or shall be paid, and every repayment shall be made, only through banking channels (account payee cheque, bank transfer or UPI) to the bank account notified in writing by the party receiving it, and not in cash. The Lender shall acknowledge each repayment in writing or by message if the Borrower asks.

5. **Prepayment.** The Borrower may repay the whole or any part of the Loan early, without any penalty, with interest (if any) only up to the date of prepayment.

6. **Events of default.** Each of the following is an event of default: (a) the Borrower fails to pay any amount on its due date and does not pay it within {{grace_days}} days after the due date; (b) the Borrower becomes insolvent, or insolvency proceedings are started against the Borrower; (c) any statement made by the Borrower in this Agreement is found to be untrue in a material respect; or (d) the Borrower breaches any other term of this Agreement and does not remedy it within fifteen days of written notice from the Lender.

7. **Consequences of default.** On an event of default, the Lender may, by written notice to the Borrower, declare the whole of the outstanding Loan, with interest (if any) accrued up to that date, immediately due and payable, and the Borrower shall pay it forthwith. The Lender may then take such legal steps as are available to recover the amount due, together with the reasonable costs of recovery.

8. **Security cheques.** {{security_cheques}}
Cheque details: {{cheque_details}}

9. **Borrower's declarations.** The Borrower declares that the Borrower is a major, of sound mind and competent to contract; that the Borrower has entered into this Agreement voluntarily after understanding it; and that the Borrower is not aware of any proceeding or circumstance that may prevent repayment of the Loan.

10. **Nature of the transaction.** The Loan is a friendly loan between individuals known to each other. The Lender is not in the business of money-lending and does not offer loans to the public.

11. **Governing law and jurisdiction.** This Agreement shall be governed by the laws of India, and the courts at {{jurisdiction}} shall have exclusive jurisdiction over any dispute arising out of it.

12. **General.** Any change to this Agreement shall be in writing signed by both parties. Any time or indulgence given by the Lender shall not waive the Lender's rights. This Agreement binds the heirs, executors, administrators and legal representatives of both parties.

IN WITNESS WHEREOF the parties have signed this Agreement on the date and at the place first written above.

**LENDER**
Name: {{lender_name}}
Signature: ____________________

**BORROWER**
Name: {{borrower_name}}
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: [
    "Indian Contract Act, 1872",
    "Negotiable Instruments Act, 1881, s.138 (security cheques)",
    "Income-tax law: restrictions on accepting and repaying loans in cash",
    "Limitation Act, 1963",
    "State stamp law",
  ],
  esignAllowed: true,
  checks: [
    "Pay and repay the loan only through banking channels. The income-tax law bars accepting or repaying loans in cash above a set limit (sections 269SS and 269T of the Income-tax Act, 1961, carried into the Income-tax Act, 2025) and imposes penalties for breach.",
    "Pay stamp duty on the agreement under your State's stamp law; an unstamped agreement can face admissibility objections.",
    "If a promissory note is also taken, it is a negotiable instrument: it needs the stamp required under the Indian Stamp Act, 1899 (usually a revenue stamp) and a wet ink signature, because the Information Technology Act, 2000 excludes negotiable instruments other than cheques from electronic signature.",
    "A dishonoured security cheque can support a complaint under Section 138 of the Negotiable Instruments Act, 1881 only if, when presented, it was for a legally enforceable debt then due; keep repayment records.",
    "A suit to recover the loan must generally be filed within the limitation period under the Limitation Act, 1963; a written acknowledgment of the debt or a part-payment can extend it.",
    "State money-lenders laws may require a licence for persons who lend money as a business; a one-off loan to a friend or relative is usually outside them, but check if the lender lends regularly.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const vehicleSale: DraftTemplate = {
  slug: "vehicle-sale-agreement",
  title: "Vehicle sale agreement (used two-wheeler or car)",
  titleHi: "वाहन विक्रय अनुबंध (पुराना दोपहिया या चारपहिया वाहन)",
  category: "Personal",
  summary:
    "Agreement for the sale of a used two-wheeler or four-wheeler recording the vehicle details, price and payment, handover date and time, liability for challans and accidents before and after handover, RC transfer by Forms 29 and 30, insurance transfer and loan NOC.",
  useWhen: "Signed by the seller and buyer of a used vehicle at the time of payment and handover, before the registration certificate is transferred.",
  fields: [
    ...individual("seller", "Seller", "Seller"),
    ...individual("buyer", "Buyer", "Buyer"),
    {
      name: "vehicle_type",
      label: "Vehicle type",
      type: "select",
      required: true,
      group: "Vehicle",
      options: [
        { value: "two_wheeler", label: "two-wheeler" },
        { value: "four_wheeler", label: "four-wheeler" },
      ],
    },
    { name: "registration_number", label: "Registration number", type: "text", required: true, group: "Vehicle", placeholder: "e.g. UP32 AB 1234" },
    { name: "make_model", label: "Make and model", type: "text", required: true, group: "Vehicle", placeholder: "e.g. Maruti Suzuki Swift VXi" },
    { name: "manufacture_year", label: "Year of manufacture", type: "number", required: true, group: "Vehicle", min: 1950, max: 2100 },
    { name: "chassis_number", label: "Chassis number", type: "text", required: true, group: "Vehicle" },
    { name: "engine_number", label: "Engine number", type: "text", required: true, group: "Vehicle" },
    { name: "colour", label: "Colour (optional)", type: "text", group: "Vehicle", fallback: "As recorded in the registration certificate" },
    { name: "rto", label: "Registering authority (RTO)", type: "text", required: true, group: "Vehicle", placeholder: "e.g. RTO Lucknow" },
    { name: "odometer_reading", label: "Odometer reading (optional)", type: "text", group: "Vehicle", fallback: "To be recorded at the Handover" },
    {
      name: "insurance_details",
      label: "Insurer and policy number (optional)",
      type: "text",
      group: "Vehicle",
      fallback: "As per the policy documents handed over to the Buyer",
    },
    {
      name: "hypothecation",
      label: "Loan on the vehicle",
      type: "select",
      required: true,
      group: "Vehicle",
      options: [
        {
          value: "none",
          label:
            "The Seller declares that the Vehicle is not subject to any hypothecation, hire-purchase or lease agreement, and none is recorded in its registration certificate.",
        },
        {
          value: "closed",
          label:
            "The Vehicle was hypothecated to the financier named in this clause. The Seller declares that the loan has been repaid in full, has handed over the financier's no objection certificate and the documents for termination of the hypothecation, and shall co-operate in having the hypothecation removed from the registration certificate.",
        },
        {
          value: "outstanding",
          label:
            "The Vehicle is hypothecated to the financier named in this clause and the loan is still outstanding. The amount needed to close the loan shall be paid directly to the financier out of the Sale Price, and the Seller shall obtain and hand over the financier's no objection certificate within fifteen days of that payment.",
        },
      ],
    },
    { name: "financier_name", label: "Financier (optional)", type: "text", group: "Vehicle", fallback: "Not applicable" },
    { name: "sale_price", label: "Sale price (₹)", type: "number", required: true, group: "Price and handover", min: 1 },
    {
      name: "payment_details",
      label: "How the price is paid",
      type: "textarea",
      required: true,
      group: "Price and handover",
      help: "e.g. ₹20,000 by UPI on signing (ref. ...); balance ₹2,30,000 by bank transfer at handover.",
    },
    { name: "handover_date", label: "Handover date", type: "date", required: true, group: "Price and handover" },
    { name: "handover_time", label: "Handover time", type: "text", required: true, group: "Price and handover", placeholder: "e.g. 5:30 PM" },
    {
      name: "items_handed_over",
      label: "Documents and items handed over (optional)",
      type: "textarea",
      group: "Price and handover",
      fallback:
        "the original registration certificate, the insurance policy, the pollution under control (PUC) certificate, the service record (if any) and all keys of the Vehicle",
    },
    {
      name: "rc_transfer_days",
      label: "Buyer applies for RC transfer within (days)",
      type: "number",
      required: true,
      group: "Price and handover",
      defaultValue: "14",
      min: 1,
      max: 30,
      help: "The Motor Vehicles Act, 1988 sets time limits for reporting a transfer; keep this short.",
    },
    {
      name: "transfer_cost_by",
      label: "Transfer fees paid by",
      type: "select",
      required: true,
      group: "Price and handover",
      options: [
        { value: "buyer", label: "the Buyer" },
        { value: "seller", label: "the Seller" },
        { value: "shared", label: "the Seller and the Buyer in equal shares" },
      ],
    },
    { name: "jurisdiction", label: "Courts with jurisdiction (city)", type: "text", required: true, group: "Execution" },
    ...execution("Execution"),
  ],
  bodyEn: `# AGREEMENT FOR SALE OF A MOTOR VEHICLE

This Agreement for Sale of a Motor Vehicle ("Agreement") is made and executed at {{place}} on {{date|long}}

## BETWEEN

{{seller_name}}, {{seller_parentage}}, residing at {{seller_address}}, hereinafter called the "SELLER" of the ONE PART;

## AND

{{buyer_name}}, {{buyer_parentage}}, residing at {{buyer_address}}, hereinafter called the "BUYER" of the OTHER PART.

WHEREAS the Seller is the registered owner of the {{vehicle_type}} described below (the "Vehicle"), and has agreed to sell it to the Buyer, and the Buyer has agreed to buy it, on the following terms.

### PARTICULARS OF THE VEHICLE

Registration number: {{registration_number}}
Make and model: {{make_model}}
Year of manufacture: {{manufacture_year}}
Chassis number: {{chassis_number}}
Engine number: {{engine_number}}
Colour: {{colour}}
Registering authority: {{rto}}
Odometer reading at handover: {{odometer_reading}}
Insurance: {{insurance_details}}

## NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:

1. **Sale price.** The Seller agrees to sell the Vehicle to the Buyer for a total price of ₹{{sale_price|inr}}/- (Rupees {{sale_price|words}} only) (the "Sale Price").

2. **Payment.** The Sale Price has been or shall be paid as follows:
{{payment_details}}
Payments shall be made through banking channels wherever possible, and the Seller shall acknowledge each payment on its realisation.

3. **Handover.** The Seller shall hand over physical possession of the Vehicle to the Buyer on {{handover_date|long}} at {{handover_time}} (the "Handover"), together with {{items_handed_over}}. The parties shall record the date, time and odometer reading at the Handover in a delivery note signed by both.

4. **Title.** Ownership of the Vehicle shall pass to the Buyer on payment of the full Sale Price and the Handover. The Seller declares that the Seller is the absolute and lawful owner of the Vehicle with full right to sell it; that the Vehicle is not stolen and its chassis and engine numbers have not been tampered with; that no road tax or other tax is unpaid on it; and that, to the Seller's knowledge, no criminal or civil proceeding, attachment or claim is pending in respect of it, except as disclosed to the Buyer in writing.

5. **Hypothecation.** {{hypothecation}} Financier: {{financier_name}}.

6. **Condition.** The Buyer has inspected the Vehicle and its documents and accepts the Vehicle in its present condition, on an "as is where is" basis. Apart from the declarations in clauses 4 and 5, the Seller gives no warranty as to the condition, fitness or performance of the Vehicle.

7. **Liability before and after the Handover.** The Seller shall be responsible for all liabilities in respect of the Vehicle arising up to the date and time of the Handover, including traffic challans and e-challans, taxes, fines, accident claims and criminal or civil proceedings. The Buyer shall be responsible for all such liabilities arising after the Handover, even though the registration may continue to stand in the Seller's name until the transfer is recorded, and the Buyer shall indemnify the Seller against them. Each party shall promptly pass on to the other any notice or challan received that relates to the other's period.

8. **Transfer of registration.** At the Handover, the Seller and the Buyer shall sign Form 29 and Form 30 under the Central Motor Vehicles Rules, 1989, and both shall do everything required, including the online steps and authentication on the Parivahan / Vahan portal where applicable, to transfer the registration of the Vehicle to the Buyer's name under the Motor Vehicles Act, 1988. The Buyer shall apply to the registering authority for the transfer within {{rc_transfer_days}} days of the Handover, and in any event within the time allowed by law. The fees for the transfer shall be borne by {{transfer_cost_by}}. If the transfer is refused because of a defect in the Seller's title or documents, the Seller shall remedy it or refund the Sale Price against return of the Vehicle.

9. **Insurance.** The Buyer shall apply to the insurer for transfer of the insurance policy to the Buyer's name promptly after the Handover, within the time required by law, and the Seller shall sign any document the insurer requires for that purpose.

10. **Governing law and jurisdiction.** This Agreement shall be governed by the laws of India, and the courts at {{jurisdiction}} shall have jurisdiction over any dispute arising out of it.

IN WITNESS WHEREOF the parties have signed this Agreement on the date and at the place first written above.

**SELLER**
Name: {{seller_name}}
Signature: ____________________

**BUYER**
Name: {{buyer_name}}
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: [
    "Motor Vehicles Act, 1988, s.50 (transfer of ownership)",
    "Central Motor Vehicles Rules, 1989 (Forms 29 and 30)",
    "Motor Vehicles Act, 1988, s.157 (transfer of insurance)",
    "Sale of Goods Act, 1930",
  ],
  esignAllowed: true,
  checks: [
    "Before paying, match the chassis and engine numbers on the vehicle with the registration certificate, and check the vehicle's record, pending challans and hypothecation on the Parivahan / Vahan portal.",
    "File Forms 29 and 30 promptly; the Motor Vehicles Act, 1988 sets deadlines for reporting a transfer. Until the transfer is recorded, the seller remains the registered owner and may receive notices and third-party claims, so the seller should follow up until it is done.",
    "If the vehicle was financed, get the financier's NOC and have the hypothecation removed (or endorsed for the buyer's financier) before or along with the transfer.",
    "The buyer should get the insurance policy transferred promptly. The no-claim bonus usually stays with the seller, who can ask the insurer for an NCB certificate.",
    "For a transfer to another State, a no objection certificate from the original registering authority and re-registration may be needed, and road tax rules differ by State.",
    "Pay stamp duty on the agreement if your State's stamp law requires it.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const indemnityBond: DraftTemplate = {
  slug: "indemnity-bond",
  title: "Indemnity bond",
  titleHi: "क्षतिपूर्ति बंधपत्र",
  category: "Personal",
  summary:
    "General indemnity bond by which the indemnifier undertakes to make good any loss a bank, society, company or authority suffers by issuing a duplicate document or releasing an amount at the indemnifier's request.",
  useWhen:
    "Given to a bank, housing society, company or government office that asks for an indemnity before issuing a duplicate certificate or document, transferring an asset or releasing money to a claimant.",
  fields: [
    { name: "indemnifier_name", label: "Your name (indemnifier)", type: "text", required: true, group: "Indemnifier" },
    { name: "indemnifier_parentage", label: "S/o, D/o or W/o", type: "text", required: true, group: "Indemnifier", placeholder: "e.g. S/o Ramesh Kumar" },
    { name: "indemnifier_age", label: "Age (years)", type: "number", required: true, group: "Indemnifier", min: 18, max: 120 },
    { name: "indemnifier_address", label: "Address", type: "text", required: true, group: "Indemnifier" },
    {
      name: "holder_name",
      label: "Given to (indemnity-holder)",
      type: "text",
      required: true,
      group: "Indemnity-holder",
      placeholder: "e.g. State Bank of India, Hazratganj branch / The Secretary, Sunrise Co-operative Housing Society Ltd.",
    },
    { name: "holder_address", label: "Indemnity-holder's address", type: "text", required: true, group: "Indemnity-holder" },
    {
      name: "background",
      label: "Facts",
      type: "textarea",
      required: true,
      group: "Purpose",
      help: "How the matter arose, e.g. I am the holder of share certificate no. 123 for 100 shares of ... The original certificate was lost on ...; a police report was lodged on ....",
    },
    {
      name: "request_details",
      label: "What you are asking them to do",
      type: "textarea",
      required: true,
      group: "Purpose",
      help: "Written to follow 'requested the indemnity-holder to', e.g. issue a duplicate share certificate in place of certificate no. 123.",
    },
    {
      name: "indemnity_amount",
      label: "Maximum liability (optional)",
      type: "text",
      group: "Purpose",
      fallback: "the full amount of any such loss, damages, costs and expenses",
      placeholder: "e.g. ₹2,50,000 (Rupees Two Lakh Fifty Thousand only)",
      help: "Leave empty for no cap. Some recipients prescribe the amount.",
    },
    {
      name: "surety_details",
      label: "Surety's name and address (optional)",
      type: "text",
      group: "Execution",
      fallback: BLANK,
      help: "Only if the recipient asks for a surety.",
    },
    ...execution("Execution"),
  ],
  bodyEn: `# INDEMNITY BOND

THIS INDEMNITY BOND is executed at {{place}} on {{date|long}} by {{indemnifier_name}}, {{indemnifier_parentage}}, aged about {{indemnifier_age}} years, residing at {{indemnifier_address}} (hereinafter the "Indemnifier", which expression shall include the Indemnifier's heirs, executors, administrators and legal representatives)

## IN FAVOUR OF

{{holder_name}}, {{holder_address}} (hereinafter the "Indemnity-Holder", which expression shall include its successors and assigns).

WHEREAS:
{{background}}

AND WHEREAS the Indemnifier has requested the Indemnity-Holder to {{request_details}} (the "Request"), and the Indemnity-Holder has agreed to do so on the condition that the Indemnifier executes this bond.

## NOW THIS BOND WITNESSES AS FOLLOWS:

1. In consideration of the Indemnity-Holder acceding to the Request, the Indemnifier undertakes to indemnify and keep indemnified the Indemnity-Holder, its officers, employees and agents, at all times, against all losses, damages, claims, demands, proceedings, costs (including reasonable legal costs) and expenses which the Indemnity-Holder may suffer or incur by reason of (a) having acceded to the Request; (b) any claim made by any other person in respect of the subject matter of the Request; or (c) any statement made by the Indemnifier in this bond or in connection with the Request being untrue.

2. The liability of the Indemnifier under this bond shall extend to {{indemnity_amount}}.

3. The Indemnifier shall pay the amount of any such loss, damages, costs or expenses to the Indemnity-Holder within fifteen days of its written demand. The rights of the Indemnity-Holder under this bond are in addition to its rights under Sections 124 and 125 of the Indian Contract Act, 1872.

4. The Indemnifier declares that the facts stated above are true and correct; that the Indemnifier is entitled to make the Request; and that the Indemnifier has not sold, pledged, transferred or otherwise dealt with the subject matter of the Request in favour of any other person. If any original document referred to above is found later, the Indemnifier shall surrender it to the Indemnity-Holder for cancellation and shall not use it.

5. This bond is irrevocable and continuing. It shall remain in force until all claims in respect of the subject matter of the Request are settled or barred, and shall bind the Indemnifier's heirs, executors, administrators and legal representatives.

6. If a surety signs this bond, the surety's liability shall be joint and several with that of the Indemnifier, and the Indemnity-Holder may proceed against the surety without first proceeding against the Indemnifier.

7. This bond shall be governed by the laws of India.

IN WITNESS WHEREOF the Indemnifier has signed this bond at {{place}} on {{date|long}}.

>> INDEMNIFIER
>> {{indemnifier_name}}

**SURETY** (if required)
Name and address: {{surety_details}}
Signature: ____________________

${witnesses}`,
  bodyHi: null,
  lawRefs: [
    "Indian Contract Act, 1872, s.124 and s.125 (indemnity)",
    "Indian Contract Act, 1872, s.126 (guarantee, where a surety signs)",
    "State stamp law (indemnity bond)",
  ],
  esignAllowed: false,
  esignNote:
    "Banks, societies and authorities usually require an indemnity bond on non-judicial stamp paper of the prescribed value, signed in ink before witnesses and often notarised. Print it and sign it in person.",
  checks: [
    "Use non-judicial stamp paper (or an e-stamp) of the value prescribed for an indemnity bond under your State's stamp law; the recipient may specify the value.",
    "Ask the recipient whether it has its own format; banks, companies and registrars often insist on their own wording.",
    "Many recipients require notarisation and one or two sureties; add the surety's details and signature if asked.",
    "Describe the document or amount precisely (numbers, dates, values) so the bond is tied to the specific request.",
    "For lost documents, recipients often also ask for a police report and a newspaper notice; keep them ready.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

const nameChangeAffidavit: DraftTemplate = {
  slug: "name-change-affidavit",
  title: "Affidavit for change of name",
  titleHi: "नाम परिवर्तन हेतु शपथ पत्र",
  category: "Affidavits",
  summary:
    "Affidavit declaring a change of name from the old name to the new name, with the reason, parentage, address and the documents held in the old name, followed by the deponent's verification and specimen signatures.",
  useWhen:
    "Sworn by an adult who has changed their name (for example after marriage, or to correct its spelling), before publishing the change in newspapers and the Gazette and updating records.",
  fields: [
    { name: "old_name", label: "Old name", type: "text", required: true, group: "Names" },
    { name: "new_name", label: "New name", type: "text", required: true, group: "Names" },
    {
      name: "change_reason",
      label: "Reason for the change",
      type: "select",
      required: true,
      group: "Names",
      options: [
        { value: "marriage", label: "consequent upon my marriage" },
        { value: "divorce", label: "consequent upon the dissolution of my marriage" },
        { value: "correction", label: "to correct the spelling of my name and use one name consistently in all records" },
        { value: "personal", label: "for personal reasons" },
      ],
    },
    {
      name: "old_name_documents",
      label: "Documents in the old name",
      type: "textarea",
      required: true,
      group: "Names",
      help: "One per line, e.g. Class X certificate (CBSE, 2010); PAN card; passport no. ...",
    },
    { name: "deponent_parentage", label: "S/o, D/o or W/o", type: "text", required: true, group: "Deponent", placeholder: "e.g. D/o Ramesh Kumar" },
    { name: "deponent_age", label: "Age (years)", type: "number", required: true, group: "Deponent", min: 18, max: 120 },
    { name: "deponent_occupation", label: "Occupation", type: "text", required: true, group: "Deponent" },
    { name: "deponent_address", label: "Address", type: "text", required: true, group: "Deponent" },
    { name: "place", label: "Place of verification", type: "text", required: true, group: "Verification" },
    { name: "date", label: "Date of verification", type: "date", required: true, group: "Verification", defaultToday: true },
  ],
  bodyEn: `## AFFIDAVIT FOR CHANGE OF NAME

I, {{new_name}} (formerly known as {{old_name}}), {{deponent_parentage}}, aged about {{deponent_age}} years, {{deponent_occupation}}, resident of {{deponent_address}}, do hereby solemnly affirm and declare as under:

1. That I am a citizen of India and the deponent of this affidavit, and I am competent to swear it.

2. That my name was earlier recorded as {{old_name}}.

3. That I have changed my name from {{old_name}} to {{new_name}} {{change_reason}}, and I shall henceforth be known as {{new_name}} for all purposes.

4. That {{old_name}} and {{new_name}} are the names of one and the same person, namely myself.

5. That the following documents stand in my old name:
{{old_name_documents}}

6. That I shall have the change of name published in two newspapers and in the Gazette, as required.

7. That I have not changed my name for any fraudulent or unlawful purpose, or to evade any liability.

8. That all authorities, institutions and persons may record my new name, {{new_name}}, in their records.

>> DEPONENT
>> {{new_name}}

Signature in old name ({{old_name}}): ____________________
Signature in new name ({{new_name}}): ____________________

## VERIFICATION

Verified at {{place}} on {{date|long}} that the contents of paragraphs 1 to 8 of the above affidavit are true and correct to my knowledge and belief, that no part of it is false, and that nothing material has been concealed therefrom.

>> DEPONENT`,
  bodyHi: null,
  lawRefs: ["Oaths Act, 1969", "Notaries Act, 1952"],
  esignAllowed: false,
  esignNote:
    "An affidavit must be sworn or affirmed before an oath commissioner or notary public. An electronic signature does not replace that.",
  checks: [
    "Print on non-judicial stamp paper if your State or the receiving authority requires it, and swear it before a notary or oath commissioner, who attests it.",
    "Publish the change in two newspapers (usually one in English and one in the regional language) and keep the original newspaper pages.",
    "For central records such as the passport and PAN, apply for publication in the Gazette of India through the Department of Publication; the application usually needs this affidavit, the newspaper cuttings and identity proof. State records may need publication in the State Gazette.",
    "Some cases need extra documents or a different format (for example a minor's change of name, which is sworn by a parent or guardian, or a change linked to a change of religion); check the Department of Publication's current requirements.",
  ],
  reviewedBy: null,
  reviewedAt: null,
};

export const generalTemplates: DraftTemplate[] = [
  foundersAgreement,
  partnershipDeed,
  mou,
  consultancy,
  oneWayNda,
  commercialRent,
  rentReceipt,
  experienceRelieving,
  personalLoan,
  vehicleSale,
  indemnityBond,
  nameChangeAffidavit,
];
