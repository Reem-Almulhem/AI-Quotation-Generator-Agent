# AI Quotation Generator Agent

An interactive full-stack AI agent that creates professional, customizable project quotations from natural language requests. The system automatically captures requested services, estimates pricing from a developer-mode catalog, drafts scopes of work and timelines, offers sales copilot up-sell suggestions, and produces a highly polished printable proposal sheet.

---

## 🎨 Core Design Concept: High-Density Business Hub
The application leverages a slate black and sky blue executive color hierarchy with strict geometric grids to optimize real estate. 
1. **Interactive Pricing Catalog Card Grid (Side-Tab)**: Organizes 11 standard IT and digital services into categorized cards showing active indicators if already part of the active proposal.
2. **AI Consultation Workspace**: Streamlines a natural-language prompt box and dynamic conversation log. Includes a **Predefined Test Scenario Suite** to execute complex requests in one click.
3. **Interactive Proposal Workspace**: Renders a pristine invoice-level client contract. Users can directly modify parameters inside the sheet:
   - Try incrementing or decrementing quantities (e.g. increase pages, months of maintenance).
   - Click the "Delete" trash can icon to dismiss redundant line items.
   - Click **"Add to Contract"** on Sales Copilot suggestions to instantly append value-added services.
   - Real-time arithmetic instantly updates Subtotal, 15% VAT, and Grand Total on the client.
4. **AI Estimation & Explanations Hub**: Dedicated bottom console showing exact calculations and choices.

---

## 💻 Developer Services Catalog
The system is preloaded with **11 comprehensive enterprise services** in `/src/data/catalog.json`:
- **UI/UX High-Fidelity Prototype** (`ui_ux_design`): Up to 8 designed Figma wireframes — *2,500 SAR flat rate*
- **Standard Content Page** (`website_page`): Responsively developed and content-filled webpage — *600 SAR/page*
- **E-Commerce Integration** (`ecommerce_module`): Inventory carts, checkout page, administrative catalog — *5,000 SAR flat rate*
- **Payment Gateway Configuration** (`payment_gateway`): API checks for standard vendors (Mada, Visa, Apple Pay) — *1,800 SAR flat rate*
- **AI Chatbot Integration** (`ai_chatbot`): Intelligent Gemini API bot embedded into client web layouts — *4,500 SAR flat rate*
- **Basic SEO & Indexing Setup** (`basic_seo`): Keyword mapping, sitemaps index, Google Search Console indexing — *1,500 SAR flat rate*
- **Professional Multilingual Copywriting** (`content_writing`): SEO articles and text assets in English/Arabic — *400 SAR/page*
- **Branding & Logo Kit** (`branding_logo`): 3 custom logo concepts, vectorized raw assets, and stylesheet guides — *1,200 SAR flat rate*
- **Premium Cloud Hosting (Annual)** (`standard_hosting`): Cloud VPS registration, CDN, and SSL config — *1,200 SAR/year*
- **Domain Registration (.com / .sa)** (`domain_setup`): DNS registry check, MX/CNAME records — *150 SAR/year*
- **Monthly SLA Maintenance & Support** (`monthly_maintenance`): Vulnerability patching, backup loops, minor layout revisions — *800 SAR/month*

---

## 📐 Pricing Assumptions & Financial Math
All financial statistics are calculated accurately against currency and tax regulations in **Saudi Arabia (SAR)**:
- **Subtotal** = $\sum (\text{Line Item Rate} \times \text{Matched Quantity})$
- **KSA VAT Taxation** = $\text{Subtotal} \times 0.15$ (Standard 15% Value Added Tax)
- **Grand Total** = $\text{Subtotal} + \text{VAT}$

**Specific Parsing Assumptions:**
- If the user requests "hosting", we default to a standard 1-year cloud lease.
- If the user requests "monthly maintenance" or "ongoing support", we default to an annual maintenance contract structure, i.e., 12 months, unless they specify a different number of months.
- Quantity multipliers for "pages" of content writing automatically match website layout page structures to align project deliverables perfectly.

---

## 🤖 AI Usage & Technical Integration
### 1. Server-Side Extraction Pipeline
Client requests are dispatched to a Node Express backend endpoint `/api/quote/generate` where they are parsed by **Gemini 3.5 Flash** using the official `@google/genai` SDK.
- Context binding is ensured by passing the JSON string representation of our services catalog into the system instructions.
- The model uses `responseMimeType: "application/json"` with a formal typescript structured `responseSchema`. That guarantees the model safely returns specific matched item arrays (`serviceId`, `quantity`, `explanation`), client stakeholders, payment terms, custom summary, timeline estimations, and tailored recommended add-on rationales without hallucinating off-catalog services.

### 2. High-Quality Offline Fallback Engine
If the `GEMINI_API_KEY` is not present inside environment parameters, the server activates a complex regex-based heuristic extractor. 
- It scans the request string for numerical metrics and keywords matching catalog IDs (e.g. `ecommerce`, `seo`, `bot`, `maintenance`).
- Formulates valid, interactive quotations using offline catalog references, ensuring the preview works perfectly out of the box in standard sandboxed regions.

---

## 🚧 Limitations & Future Improvements
### Limitations
1. **Catalog Scalability**: The current catalog is managed in local JSON memory. For thousands of products, database tables (such as PostgreSQL) with search queries would replace simple iteration.
2. **Text-Only Extraction**: Currently, the parser relies on textual strings. It cannot read pre-existing wireframe uploads directly for estimation unless image inputs are passed.

### Future Enhancements
1. **Durable Database Archiving**: Support saving generated quotations to Firebase Firestore so they are persistently saved, searchable, and shareable.
2. **Customer Client Portal**: Allow recipients to securely review their specific links, accept terms, e-sign the proposal, and initialize wire deposits.
3. **Exchange Rate Middleware**: Toggle currencies instantly (USD, EUR, AED, SAR) using live rate feeds.

---

## 🛠️ Setup & Execution Instructions

To boot up the complete full-stack environment:

```bash
# 1. Install workspace dependencies
npm install

# 2. Launch Express full-stack dev server
npm run dev

# 3. Build & spin local production bundle
npm run build
npm run start
```
