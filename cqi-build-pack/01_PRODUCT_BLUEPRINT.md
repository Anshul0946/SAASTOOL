# 01 — CQI Product Blueprint

This file defines **what** CQI is and how it behaves, independent of any implementation.
All other `.md` files in this folder exist to implement this blueprint exactly.

If any other file seems to contradict this one, this blueprint wins.

---

## 1. Product summary

**Name:** Customer Quality Index (CQI)  
**Format:** Zero-auth, browser-based diagnostic micro-SaaS  
**Target stack:** Shopify D2C only (no Amazon, no custom carts in v1)

CQI takes:

- A Shopify brand’s public domain  
- A small set of sliders the founder can move in 30 seconds  

and returns:

- A **0–100 CQI Master Grade** with a label  
- A **Bear / Base / Bull valuation band**  
- A **quantified equity loss** based on current leaks  
- **Five diagnostic modules** that show *where* the leaks are and *what* they cost

The report is designed to feel like:

- A cross between a private equity diligence memo  
- A risk engine output from a hedge fund  
- A “black box” institutional audit, not a marketing tool

---

## 2. Target user and JTBD

### 2.1 Target user

- Role: Founder / CEO / Owner of a Shopify D2C brand  
- Stage: ~$1M–$50M in annual revenue (self-reported via sliders)  
- Context:
  - Running paid ads (Meta, Google, TikTok)
  - Feels that “things are off”: ROAS compressed, CAC rising, conversion unstable
  - Has already tried surface-level fixes (new creatives, more discounts)

### 2.2 Emotional job-to-be-done

> “Show me, with real numbers and real proof, exactly what is wrong with my business and what it is costing me.”

The tool does **not**:

- Ask them to connect ad accounts.
- Ask for data exports.
- Ask them to trust vibes.

It uses **public signals + minimal self-reporting** to approximate what a very expensive audit would tell them.

---

## 3. Inputs

CQI uses **one core input** plus **five sliders**.

### 3.1 Domain input

- A single text field: `brand.com`
- Assumptions:
  - It must be a Shopify store.
  - If not Shopify:
    - The tool can still run, but with lower confidence (e.g., simulation mode).

### 3.2 Sliders and fields

These are used to seed the financial model and calibrate some vectors.

1. **Monthly Ad Spend**
   - Slider: e.g., `$5K → $500K+` (log scale)
   - Optional exact input: numeric (e.g., `$430,000`)

2. **Average Order Value (AOV)**
   - Slider: e.g., `$20 → $500+`
   - Used to map revenue and profit per order

3. **Return / Refund Rate**
   - Slider: `0% → 60%`
   - Used to adjust real revenue and equity risk

4. **Promo / Coupon Frequency**
   - Slider: `Never → Rare → Sometimes → Often → Always`
   - Internally encoded as `0 → 1` scale (coupon dependency)

5. **Vertical (Category)**
   - Dropdown list: e.g., Apparel, Beauty, CPG, Supplements, Digital Products, etc.
   - Used to select the right CPC, CR, and multiple baselines.

The user should be able to answer all of this in under 30 seconds.

---

## 4. Data sources (public only)

CQI uses **public** signals. No ad account authentication, no GA connections.

Data sources per domain:

1. **Shopify Store Analyzer**
   - Products, variants, pricing
   - Stock status (available vs out-of-stock)
   - Installed apps and tracking pixels
   - Theme and tech stack hints

2. **Meta Ads Library**
   - Up to 10 active ads
   - Creative types (image/video/text)
   - Destinations (product pages, collections, homepage)
   - Active/inactive status, run time

3. **Google Ads**
   - Up to 10 ads per brand
   - Search / shopping / display mix
   - Headline/description copy
   - Landing URLs

4. **TikTok Ads (Creative Center / Ads Library)**
   - Up to 10 ads
   - Video creatives and descriptions
   - Basic engagement context (where available)

5. **Similarweb-style traffic estimates**
   - Monthly visit estimates
   - Channel mix (paid, organic, direct, social)
   - Top countries

6. **Google AI Mode (Gemini / AI search)**
   - Category-level benchmarks:
     - Average CPC (cost per click) for the vertical
     - Average CR (conversion rate)
     - Typical revenue multiples (bear/base/bull) for similar brands
     - Required margin levels for sustainability
   - Brand context:
     - News, PR events
     - Major reviews or controversies

7. **Storefront reviews and sentiment**
   - On-site reviews (Loox, Judge.me, etc.) if crawled
   - Third-party reviews (via search)
   - Themes of complaints
   - Review density (none/low/medium/high)

8. **Schema / AI readability**
   - Presence and completeness of:
     - JSON-LD product schema
     - Review schema
     - Organization / website schema
   - Crawlability of key pages
   - Signals that affect AI search engines’ ability to “see” the brand

*Implementation details for each source live in `02_ARCHITECTURE.md` and `04_DATA_LAYER.md`, but the **concept** comes from here.*

---

## 5. Evidence vectors and modes

CQI uses five evidence vectors:

1. **Shopify product + variants data**
2. **Ads data (Meta / Google / TikTok)**
3. **Tech stack (apps + pixels)**
4. **Reviews and sentiment**
5. **Schema / AI readability**

### 5.1 Evidence sufficiency rule

For each evidence vector, the system marks it as available or unavailable.

- Count of available vectors = `n` (0–5).

Mode:

- If `n ≥ 3` → **Full Evidence Mode**
- If `n = 2` → **Partial Evidence Mode**
- If `n ≤ 1` → **Simulation & Schema Integrity Mode**

The UI must **always** show which mode is used and what the evidence confidence is.

### 5.2 Evidence confidence score (0–100)

A simple mapping, e.g.:

- 5 vectors → 90–100
- 4 vectors → 75–90
- 3 vectors → 60–75
- 2 vectors → 40–60
- 1 vector → 20–40
- 0 vectors → 0–20

The exact function is implemented in `evidence.ts`, but the **principle**:

- More diverse evidence = higher confidence.
- Thin evidence = more emphasis on sliders and category benchmarks, clearly labelled as simulation.

---

## 6. CQI Master Grade (0–100)

The CQI grade is a composite score across six vectors, each weighted.

### 6.1 Six vectors

1. **Pixel signal quality** (20%)
   - How clean is the optimization signal?
   - Is the platform optimizing on real unit profit or gross / coupon-inflated revenue?
   - Driven by Module 1 outputs.

2. **Inventory conflict** (20%)
   - How often are ads sending traffic to out-of-stock or poorly stocked products?
   - Driven by Module 2 outputs.

3. **Tech stack efficiency** (15%)
   - Are premium tools present?
   - Are leaks still happening despite these tools?
   - Driven by Module 3 outputs.

4. **AI/schema readability** (15%)
   - Can AI search engines understand and index the brand properly?
   - Driven by Module 4 outputs.

5. **Coupon dependency** (15%)
   - How much of revenue depends on discount codes and promotions?
   - Derived from sliders + ad copy + onsite messaging.

6. **Creative testing velocity** (15%)
   - Is the brand testing enough creatives and angles relative to their spend?
   - Derived from ad counts and variation across networks.

Weights are **vertical-specific** (e.g., Apparel vs Beauty may differ slightly),
but default weights above are the baseline.

### 6.2 Grade labels

| Score | Label                        | Interpretation                                  |
|-------|------------------------------|----------------------------------------------|
| 85–100 | Asset Compounder            | Rare, clean, scalable asset                  |
| 70–84  | Efficiency Opportunity      | Good engine with leaks to fix                |
| 55–69  | Signal Contaminated         | Growing but with serious signal issues       |
| 40–54  | Structurally Leaking        | Structure itself is causing capital loss     |
| 0–39   | Capital Destruction Risk    | Growth destroys value rather than creating it|

The label must always be displayed alongside the numeric grade.

---

## 7. The five diagnostic modules

Each module answers one core question and outputs both:

- **Current state** — quantified pain
- **Dream state** — quantified future if fixed

### 7.1 Module 1 — Ad Signal Contamination Matrix

**Question:**  
Are your ads optimizing on **real profit** or on **polluted, inflated signals**?

**Inputs:**

- Meta/Google/TikTok ads data
- Sliders (AOV, return rate, promo frequency)
- Basic assumptions about margin

**Outputs (conceptual):**

- Passed pixel value (what the platforms see as “value per conversion”)
- Real unit profit (profit per order after returns)
- Signal distortion % (how far passed pixel value is from real profit)
- Coupon dependency impact (how much coupons distort the signal)
- Dream state description (what “clean” signal looks like)
- Dream state dollar impact (how much profit uplift is possible from cleaning the signal)

### 7.2 Module 2 — Best-Seller Stockout Conflict Ledger

**Question:**  
How much ad spend is running into **out-of-stock** or low-stock products?

**Inputs:**

- Shopify stock status per product/variant
- Ad destination URLs (Meta, Google, TikTok)
- Slider: ad spend

**Outputs (conceptual):**

- List of conflict URLs (where significant stockout exists)
- Variant deficit share (ratio of out-of-stock variants)
- Estimated monthly wasted ad spend (ads → out-of-stock)
- Dream state description (ads only driving traffic to healthy inventory)
- Dollar impact of fixing this routing

### 7.3 Module 3 — Tech Stack Redundancy Paradox

**Question:**  
Are you paying for premium tools while still leaking basic signal and inventory quality?

**Inputs:**

- Shopify tech stack: apps and pixels
- Modules 1 and 2 outputs (are there still leaks?)
- Basic cost assumptions per tool

**Outputs:**

- List of premium tools detected (Triple Whale, Elevar, Klaviyo, etc.)
- Estimated annual SaaS spend
- Flag: `leaksExistDespiteTools` (are leaks present while premium tools are on?)
- Tools underutilized
- Dream state: fewer tools, fully utilized, no leaks
- Dollar impact: potential SaaS waste and reclaimed efficiency

### 7.4 Module 4 — Conversational Engine Invisibility Index

**Question:**  
Can AI search engines (ChatGPT, Gemini, Perplexity, etc.) actually see and trust this brand?

**Inputs:**

- Schema presence and completeness
- Review density and crawlability
- AI Mode search results context

**Outputs:**

- AI visibility / index score (0–100)
- Schema validity flag
- List of missing schema types
- Review crawlability flag
- Dream state: fully AI-readable storefront with clean schema + reviews
- Dollar impact: improved discoverability and brand safety

### 7.5 Module 5 — Terminal Enterprise Valuation Markdown

**Question:**  
What is this business worth today vs what it should be worth if leaks were fixed?

**Inputs:**

- Sliders (ad spend, AOV, return rate)
- Category benchmarks (CPC, CR, multiples, required margin)
- Module outputs (leaks and risk factors)

**Outputs:**

- Annual revenue estimate
- Bear / Base / Bull valuation band
- Risk discount %
- Equity loss (in dollars)
- Dream state: valuation without current leaks

---

## 8. Financial model (conceptual formulas)

All calculations must be implemented in TypeScript in `lib/cqi/financial.ts`.

### 8.1 Annual revenue

Conceptual formula:

```text
Annual Revenue = Monthly Ad Spend × (1 / CPC) × CR × AOV × 12
```

Where:

- CPC and CR come from category benchmarks (Google AI Mode) for the brand’s vertical.
- AOV and monthly ad spend come from sliders.
- Revenue floor: if the computed revenue < $1M, treat as $1M for reporting.

### 8.2 Valuation band

Conceptual formulas:

```text
Ideal Value Base = Annual Revenue × Base Multiple
Ideal Value Bear = Annual Revenue × Bear Multiple
Ideal Value Bull = Annual Revenue × Bull Multiple
```

Multiples:

- Base / Bear / Bull come from category benchmarks for the vertical.
- Example (not fixed): Apparel might be 1.5x (bear), 2.5x (base), 4x (bull).

### 8.3 Risk discount

Conceptually, risk discount is a function of:

- **Margin gap** — how far the actual margin is from required margin.
- **Stockout ratio** — severity of inventory conflicts.
- **AI readability gap** — difference between current AI visibility and ideal.
- **Signal contamination** — severity of signal distortion from Module 1.

Example conceptual formula:

```text
Risk Discount % =
    (margin_gap         × 0.35) +
    (stockout_ratio     × 0.25) +
    (ai_readability_gap × 0.20) +
    (signal_contamination × 0.20)
```

- All subcomponents normalized to 0–1 before weighting.
- Risk discount is **capped at 85%** (no more than that).

### 8.4 Equity loss

```text
Equity Loss = Ideal Value Base × (Risk Discount / 100)
```

This is the headline number shown in Module 5 and the Executive Summary.

---

## 9. Competitive shadow benchmark (later phase)

Optional feature:

- User can provide a second domain (competitor).
- CQI runs the same pipeline for the competitor.
- Outputs a comparison view showing:
  - CQI grade vs competitor
  - Creative volume / testing vs competitor
  - AI visibility vs competitor
  - Evidence confidence vs competitor

This is implemented later (see `PART_7_COMPETITIVE_BENCHMARK.md`), but the concept lives here.

---

## 10. Tone and language rules

The product’s language is as important as the math.

- Never say “we found”; say “the data shows”.
- Never soften leaks; say “this is costing you approximately $X per month”.
- Always convert percentages to dollar terms when possible.
- Avoid jargon where a clear phrase will do.
- Every module must show:
  - A **Current state** narrative (pain).
  - A **Dream state** narrative (aspiration).
  - A concrete **number** that connects them (dollars, not just percentages).

The user should leave feeling:

- Seen (“this describes my situation well”).
- Slightly punched in the gut by the leak numbers.
- Clear on what to fix, in which order, and why it matters financially.

---

This blueprint is the highest-level guide.  
All subsequent files specify how to implement it, step by step.