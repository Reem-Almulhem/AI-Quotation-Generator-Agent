import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import catalog from "./src/data/catalog.json" assert { type: "json" };
import { CatalogService, Quotation, QuoteLineItem, SuggestedAddOn } from "./src/types";

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini API client with safety checks
let genAIClient: GoogleGenAI | null = null;

function getGeminiClient(): { client: GoogleGenAI; modelName: string } | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return { client: genAIClient, modelName: "gemini-3.5-flash" };
}

// Generate serial quotation numbers
function generateQuoteNumber(): string {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `QT-${year}-${randomNum}`;
}

// Format date to local string
function getFormattedDate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split("T")[0];
}

// Robust rule-based fallback extractor (works standalone/offline)
function fallbackQuotationGenerator(userQuery: string): Quotation {
  const query = userQuery.toLowerCase();
  
  // Clean client names & company heuristics
  let clientName = "Valued Partner";
  let companyName = "Enterprise Customer";
  
  const clientMatch = userQuery.match(/(?:for|client|client name|customer|buyer|client:)\s+([A-Za-z0-9\u0600-\u06FF\s]{2,25})/i);
  if (clientMatch && clientMatch[1]) {
    clientName = clientMatch[1].trim();
  }
  
  const companyMatch = userQuery.match(/(?:company|business|brand|firm|organization|agency|company:)\s+([A-Za-z0-9\u0600-\u06FF\s]{2,30})/i);
  if (companyMatch && companyMatch[1]) {
    companyName = companyMatch[1].trim();
  }

  const selectedLines: QuoteLineItem[] = [];
  const pricingAssumptions: string[] = [];

  // Match catalog elements mechanically
  
  // Page number check
  let pageCount = 5;
  const pageMatch = query.match(/(\d+)\s*(?:page|pages|صفحة|صفحات)/);
  if (pageMatch && pageMatch[1]) {
    pageCount = parseInt(pageMatch[1], 10);
  }

  // Monthly maintenance length check
  let maintenanceMonths = 12;
  const maintMatch = query.match(/(\d+)\s*(?:month|months|monthly|شهر|أشهر|شهور)/);
  if (maintMatch && maintMatch[1] && query.includes("maintenance")) {
    maintenanceMonths = parseInt(maintMatch[1], 10);
  }

  // Standard checks
  const catalogServices = catalog as CatalogService[];

  // Website Page
  if (query.includes("page") || query.includes("website") || query.includes("landing") || query.includes("سایت") || query.includes("صفحة") || query.includes("ويب")) {
    const s = catalogServices.find(item => item.id === "website_page")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: pageCount,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * pageCount,
      explanation: `Calculated for dynamic content development of ${pageCount} distinct responsive layout web page(s).`
    });
    pricingAssumptions.push(`- Website Pages: ${pageCount} pages at ${s.price} SAR/each = ${(s.price * pageCount).toLocaleString()} SAR.`);
  }

  // UIUX Wireframing Design
  if (query.includes("design") || query.includes("ui") || query.includes("ux") || query.includes("prototype") || query.includes("figma") || query.includes("واجهات") || query.includes("تصميم")) {
    const s = catalogServices.find(item => item.id === "ui_ux_design")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Includes high-fidelity Figma layouts, interactive design prototypes & color system guidelines."
    });
    pricingAssumptions.push(`- UI/UX Design: Multi-screen clickable layouts flat rate = ${s.price.toLocaleString()} SAR.`);
  }

  // E-Commerce module
  if (query.includes("ecom") || query.includes("ecommerce") || query.includes("e-commerce") || query.includes("store") || query.includes("products") || query.includes("متجر") || query.includes("منتجات") || query.includes("سلة")) {
    const s = catalogServices.find(item => item.id === "ecommerce_module")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Includes shopping cart state engine, customized product catalog directory, administrative control board, and order mailers."
    });
    pricingAssumptions.push(`- E-Commerce Engine: Flat architecture rate enabling unlimited cart operations = ${s.price.toLocaleString()} SAR.`);
  }

  // Payment integration
  if (query.includes("pay") || query.includes("gateway") || query.includes("stripe") || query.includes("paypal") || query.includes("visa") || query.includes("بوابة دفع") || query.includes("مدى")) {
    const s = catalogServices.find(item => item.id === "payment_gateway")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "API synchronization, webhook triggers setup, check-out validation testing, and secure credential caching (Mada, Visa, Apple Pay)."
    });
    pricingAssumptions.push(`- Payment Gateway: API checkout channel setup rate = ${s.price.toLocaleString()} SAR.`);
  }

  // Basic SEO
  if (query.includes("seo") || query.includes("google index") || query.includes("search console") || query.includes("سيو") || query.includes("بحث")) {
    const s = catalogServices.find(item => item.id === "basic_seo")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Incorporate keyword tagging, header structure validation, sitemap build, and robot routing diagnostics."
    });
    pricingAssumptions.push(`- SEO Optimization: Strategic ranking and organic optimization package = ${s.price.toLocaleString()} SAR.`);
  }

  // Multilingual content copywriting
  if (query.includes("copywrite") || query.includes("writing") || query.includes("content") || query.includes("arabic") || query.includes("multilingual") || query.includes("كتابة") || query.includes("محتوى")) {
    const s = catalogServices.find(item => item.id === "content_writing")!;
    const writeCount = query.includes("page") ? pageCount : 3;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: writeCount,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * writeCount,
      explanation: `Creative, SEO-optimized business copywriting parsed for ${writeCount} core webpages.`
    });
    pricingAssumptions.push(`- Creative Copywriting: Bilingual contents for ${writeCount} standard layouts @ ${s.price} SAR/each = ${(s.price * writeCount).toLocaleString()} SAR.`);
  }

  // Mascot or Logo
  if (query.includes("logo") || query.includes("brand") || query.includes("logo design") || query.includes("شعار") || query.includes("هوية")) {
    const s = catalogServices.find(item => item.id === "branding_logo")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Includes custom logo ideations, vectorized graphic exports, typographic combinations, and brand guide."
    });
    pricingAssumptions.push(`- Brand Logo Kit: Vector assets creation flat rate = ${s.price.toLocaleString()} SAR.`);
  }

  // Hosting VPS
  if (query.includes("host") || query.includes("server") || query.includes("vps") || query.includes("استضافة") || query.includes("سيرفر")) {
    const s = catalogServices.find(item => item.id === "standard_hosting")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Dedicated cloud VPS allocation, HTTPS padlock provisioning, backup schedule setup, and CDN configuration."
    });
    pricingAssumptions.push(`- Cloud Web Hosting: Container VPS subscription offset annual flat rate = ${s.price.toLocaleString()} SAR.`);
  }

  // Domain Config
  if (query.includes("domain") || query.includes("naming") || query.includes("دومين") || query.includes("نطاق")) {
    const s = catalogServices.find(item => item.id === "domain_setup")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Secure registration support, name server integration, DNS parameters lock (A, MX, CNAME configurations)."
    });
    pricingAssumptions.push(`- Domain setup: DNS configurations and naming lease fee standard annual subscription = ${s.price.toLocaleString()} SAR.`);
  }

  // AI Chatbot
  if (query.includes("chatbot") || query.includes("ai chat") || query.includes("bot") || query.includes("شات بوت") || query.includes("بوت")) {
    const s = catalogServices.find(item => item.id === "ai_chatbot")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: 1,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * 1,
      explanation: "Integration of modern context-aware Gemini chat window into website layout with curated response guidelines."
    });
    pricingAssumptions.push(`- AI Chatbot: Custom context conversational vector workspace setup rate = ${s.price.toLocaleString()} SAR.`);
  }

  // Monthly SLA Support
  if (query.includes("maintenance") || query.includes("support") || query.includes("sla") || query.includes("صيانة") || query.includes("دعم")) {
    const s = catalogServices.find(item => item.id === "monthly_maintenance")!;
    selectedLines.push({
      serviceId: s.id,
      name: s.name,
      category: s.category,
      quantity: maintenanceMonths,
      unit: s.unit,
      price: s.price,
      rowTotal: s.price * maintenanceMonths,
      explanation: `Monthly technical operations cover including vulnerability scanning, weekly storage backups, and minor layout revisions for ${maintenanceMonths} months.`
    });
    pricingAssumptions.push(`- SLA Maintenance Support: ${maintenanceMonths} subscription month(s) @ ${s.price} SAR/month = ${(s.price * maintenanceMonths).toLocaleString()} SAR.`);
  }

  // Default Fallback selection if string is too vague
  if (selectedLines.length === 0) {
    // Basic landing page package
    const pageService = catalogServices.find(item => item.id === "website_page")!;
    const landingQty = 3;
    selectedLines.push({
      serviceId: pageService.id,
      name: pageService.name,
      category: pageService.category,
      quantity: landingQty,
      unit: pageService.unit,
      price: pageService.price,
      rowTotal: pageService.price * landingQty,
      explanation: "Basic template layout creation for general corporate informational segments."
    });
    pricingAssumptions.push(`- Informational Content Pages: Defaults loaded due to flexible requirements criteria. ${landingQty} pages @ ${pageService.price} SAR/each = ${(pageService.price * landingQty).toLocaleString()} SAR.`);
  }

  // Totals calculations
  const subtotal = selectedLines.reduce((acc, line) => acc + line.rowTotal, 0);
  const vatRate = 0.15; // 15% VAT Standard in KSA
  const vatAmount = subtotal * vatRate;
  const grandTotal = subtotal + vatAmount;

  // Derive terms and summaries
  const projectType = query.includes("ecom") || query.includes("store") ? "E-Commerce Web Solution" : "Modern Corporate Website Prototype";
  
  // Scope of Work statements
  const scopeOfWork: string[] = selectedLines.map(line => `Complete configuration and delivery of ${line.name} (${line.quantity} ${line.unit}${line.quantity > 1 ? 's' : ''}) as structured.`);

  // Suggest add-ons from catalog that are NOT selected
  const suggestedAddons: SuggestedAddOn[] = [];
  const selectedIDs = selectedLines.map(l => l.serviceId);
  catalogServices.forEach(itm => {
    if (!selectedIDs.includes(itm.id) && suggestedAddons.length < 3) {
      suggestedAddons.push({
        serviceId: itm.id,
        name: itm.name,
        price: itm.price,
        rationale: `Highly recommended addition to elevate your current development project stack. Integrates natively with active configurations.`
      });
    }
  });

  return {
    quoteNumber: generateQuoteNumber(),
    date: getFormattedDate(),
    validUntil: getFormattedDate(30), // Valid for 30 days
    clientName,
    companyName,
    projectType,
    summary: `Complete customized services development package tailored specifically to launch the ${projectType} suite successfully with fully managed operational standards.`,
    scopeOfWork,
    lineItems: selectedLines,
    subtotal,
    vatRate,
    vatAmount,
    grandTotal,
    timelineEstimate: query.includes("ecommerce") ? "4 - 6 Weeks" : "2 - 3 Weeks",
    paymentTerms: "50% upfront retainer deposit to begin UI/UX prototypes; 50% upon final production confirmation.",
    termsAndConditions: [
      "All prices are quoted in Saudi Riyals (SAR). VAT of 15% is applied to the aggregate total.",
      "Validity of this professional offer is strictly restricted to 30 calendar days from issued date.",
      "The source code and assets release takes place only after the complete payment settle.",
      "Optional add-on services can be easily integrated mid-development with revised line additions."
    ],
    suggestedAddons,
    pricingAssumptions: pricingAssumptions.join("\n") + `\n- Subtotal: ${subtotal.toLocaleString()} SAR.\n- 15% VAT: ${vatAmount.toLocaleString()} SAR.\n- Grand Total: ${grandTotal.toLocaleString()} SAR.`
  };
}

// Main chat/generate endpoint
app.post("/api/quote/generate", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt || prompt.trim() === "") {
    return res.status(400).json({ success: false, error: "Project description is required." });
  }

  const aiClientWrapper = getGeminiClient();

  if (!aiClientWrapper) {
    console.log("No valid GEMINI_API_KEY detected in environment. Emitting high-quality heuristic fallback quotation.");
    try {
      const quotation = fallbackQuotationGenerator(prompt);
      const message = `I have received your project details and resolved them against our official developer services catalog. Below, you will find a beautifully calculated, professional project quotation (Offline Local Matching). Feel free to inspect line items, download the statement, or attach optional add-ons.`;
      return res.json({
        success: true,
        message,
        quotation,
        pricingAssumptions: quotation.pricingAssumptions
      });
    } catch (offlineErr: any) {
      return res.status(500).json({ success: false, error: offlineErr.message || "Failed offline compilation." });
    }
  }

  const { client, modelName } = aiClientWrapper;

  try {
    const catalogBrief = JSON.stringify(catalog, null, 2);

    const systemInstruction = `
      You are a world-class AI Project Estimation and Sales Engineering Agent.
      Your goal is to parse a client's natural language project request, match the services requested with our developer pricing catalog, and generate a highly organized, valid professional quotation.

      OFFICIAL SERVICES CATALOG:
      ${catalogBrief}

      CRITICAL QUOTE AND TAX INSTRUCTION:
      - Saudi Arabia standard VAT (15%) is used as our primary financial structure.
      - Calculate Subtotal by summing up the line items: quantity * unit_price.
      - Calculate VAT: subtotal * 0.15.
      - Calculate Grand Total: subtotal + VAT.
      - Ensure all math is absolutely precise and matches.
      
      PARSING AND EXTRACTION RULES:
      1. Carefully identify the clientName and companyName from the natural language prompt. If they are absent, assign creative but polite placeholders (e.g. "Prospect Client" and "Inception Partners").
      2. Set a suitable, technical projectType based on what is described (e.g. "Full-Stack E-Commerce Hub", "Informational Web Presence", "Startup Branding & Web Suite").
      3. Match input criteria with EXACT service IDs in our pricing catalog (e.g., website_page, ui_ux_design, ecommerce_module, standard_hosting, basic_seo).
         - Calculate appropriate quantities. If they specify "6 pages with SEO and copywriting", website_page quantity should be 6, content_writing quantity should be 6, basic_seo quantity should be 1.
         - Standardize logical quantities: Annual hosting or domain registration should default to 1 year, unless specified or logically extended. Monthly maintenance should default to 12 months if they request monthly maintenance, or match specified count (e.g. "for 3 months" -> 3 months).
      4. Suggest 2-3 logical SuggestedAddons from the Catalog that are NOT in the line items. Write a customized, tailored professional rationale for each suggested add-on detailing how it strengthens their spec.
      5. Formulate a comprehensive project summary, a bulleted list for Scope of Work (SOW) based on items selected, realistic Timeline Estimate (e.g. "3 - 4 Weeks" or "10 Business Days"), and specific standard Payment Terms (e.g., "50% Retainer / 50% Deployment").
      6. Provide a solid bulleted list of 4-5 termsAndConditions.
      7. Prepare detailed "pricingAssumptions" explanations in markdown, detailing why quantities are picked and explaining all calculations step-by-step.

      CRITICAL LANGUAGE REQUIREMENT:
      - If the user writes in Arabic, please deliver the summary, explanations, scope of work, timelineEstimate, paymentTerms, and termsAndConditions in clear professional Arabic. The line item titles and system headings can be Arabic or English, but the textual explanations must adapt carefully.
      - If they ask in English, use professional, sales-focused business English.
    `;

    const response = await client.models.generateContent({
      model: modelName,
      contents: [
        { role: "user", parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["message", "clientName", "companyName", "projectType", "summary", "scopeOfWork", "lineItems", "timelineEstimate", "paymentTerms", "termsAndConditions", "suggestedAddons", "pricingAssumptions"],
          properties: {
            message: {
              type: Type.STRING,
              description: "A warm, sales-representative greeting confirming that the request was processed and summarizing the strategic fit."
            },
            clientName: { type: Type.STRING, description: "Extracted name of the client person, or 'Valued Prospect'" },
            companyName: { type: Type.STRING, description: "Extracted business company name, or 'Enterprise Customer'" },
            projectType: { type: Type.STRING, description: "Descriptive name of the project archetype" },
            summary: { type: Type.STRING, description: "An executive, professional high-level design summary proposal" },
            scopeOfWork: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Detailed step-by-step milestones or scope items representing delivery"
            },
            lineItems: {
              type: Type.ARRAY,
              description: "Line items matched exactly with catalog. Only service IDs from the catalog are allowed.",
              items: {
                type: Type.OBJECT,
                required: ["serviceId", "quantity", "explanation"],
                properties: {
                  serviceId: { type: Type.STRING, description: "Matching service ID from the pricing catalog file" },
                  quantity: { type: Type.INTEGER, description: "Extracted quantity parsed" },
                  explanation: { type: Type.STRING, description: "Detailed, persuasive explanation for why this service and quantity was assigned." }
                }
              }
            },
            timelineEstimate: { type: Type.STRING, description: "Timeline duration, e.g. '3 - 4 Weeks' or '12 Business Days'" },
            paymentTerms: { type: Type.STRING, description: "Payment schedule details, e.g., 50% upfront, 50% post-completion" },
            termsAndConditions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Standard business terms, validity, and deliverable handovers rules."
            },
            suggestedAddons: {
              type: Type.ARRAY,
              description: "Up to 3 high-impact upsell recommendations from catalog items that were NOT selected in major lineItems",
              items: {
                type: Type.OBJECT,
                required: ["serviceId", "rationale"],
                properties: {
                  serviceId: { type: Type.STRING },
                  rationale: { type: Type.STRING, description: "Curated sales pitch explaining how this elevates the client's business." }
                }
              }
            },
            pricingAssumptions: {
              type: Type.STRING,
              description: "Complete, step-by-step professional breakdown explaining prices, duration, page calculations, and tax details in clear markdown format."
            }
          }
        }
      }
    });

    const output = JSON.parse(response.text?.trim() || "{}");

    // Match serviceId back to catalog objects to fill missing prices and prepare quotation row values
    const catalogServices = catalog as CatalogService[];
    const preparedLineItems: QuoteLineItem[] = [];

    (output.lineItems || []).forEach((item: any) => {
      const match = catalogServices.find(cs => cs.id === item.serviceId);
      if (match) {
        preparedLineItems.push({
          serviceId: match.id,
          name: match.name,
          category: match.category,
          quantity: item.quantity || 1,
          unit: match.unit,
          price: match.price,
          rowTotal: match.price * (item.quantity || 1),
          explanation: item.explanation || match.description
        });
      }
    });

    // In case no matches were resolved, inject standard fallback items to prevent dead sheets
    if (preparedLineItems.length === 0) {
      const ps = catalogServices.find(cs => cs.id === "website_page")!;
      preparedLineItems.push({
        serviceId: ps.id,
        name: ps.name,
        category: ps.category,
        quantity: 5,
        unit: ps.unit,
        price: ps.price,
        rowTotal: ps.price * 5,
        explanation: "Automatic default fallback development line item."
      });
    }

    // Secure calculations
    const subtotal = preparedLineItems.reduce((sum, item) => sum + item.rowTotal, 0);
    const vatRate = 0.15;
    const vatAmount = subtotal * vatRate;
    const grandTotal = subtotal + vatAmount;

    // Build complete suggested addons array with catalog details
    const preparedAddons: SuggestedAddOn[] = [];
    (output.suggestedAddons || []).forEach((item: any) => {
      const match = catalogServices.find(cs => cs.id === item.serviceId);
      if (match) {
        preparedAddons.push({
          serviceId: match.id,
          name: match.name,
          price: match.price,
          rationale: item.rationale
        });
      }
    });

    // If no AI suggestions got parsed or returned, inject clean additions
    if (preparedAddons.length === 0) {
      const selectedIds = preparedLineItems.map(pi => pi.serviceId);
      catalogServices.forEach(itm => {
        if (!selectedIds.includes(itm.id) && preparedAddons.length < 3) {
          preparedAddons.push({
            serviceId: itm.id,
            name: itm.name,
            price: itm.price,
            rationale: "Fabulous service offering addition to improve scalability."
          });
        }
      });
    }

    const quotation: Quotation = {
      quoteNumber: generateQuoteNumber(),
      date: getFormattedDate(),
      validUntil: getFormattedDate(30),
      clientName: output.clientName || "Valued Prospect",
      companyName: output.companyName || "Inception Partners",
      projectType: output.projectType || "Corporate Web Launch",
      summary: output.summary || "Professional custom-tailored project suite focused on optimized digital deliverables.",
      scopeOfWork: output.scopeOfWork || preparedLineItems.map(l => `Complete execution of proposed ${l.name} standards.`),
      lineItems: preparedLineItems,
      subtotal,
      vatRate,
      vatAmount,
      grandTotal,
      timelineEstimate: output.timelineEstimate || "3 - 4 Weeks",
      paymentTerms: output.paymentTerms || "50% Advance retainer / 50% final launch acceptance.",
      termsAndConditions: output.termsAndConditions || [
        "All calculations structured in SAR including standard 15% VAT taxation.",
        "Statement holds validity criteria for 30 consecutive days from issuing timestamp.",
        "Developer transfers domain and code ownership upon full invoice closure."
      ],
      suggestedAddons: preparedAddons,
      pricingAssumptions: output.pricingAssumptions || `Calculated against official catalog rates.\nSubtotal: ${subtotal} SAR.`
    };

    return res.json({
      success: true,
      message: output.message || "Quotation calculated successfully.",
      quotation,
      pricingAssumptions: quotation.pricingAssumptions
    });

  } catch (error: any) {
    console.error("Gemini API Quotation service collapsed:", error);
    const quotationFallback = fallbackQuotationGenerator(prompt);
    return res.json({
      success: true,
      message: `Quotation constructed using a responsive, resilient local parsing architecture. (Note: Gemini API processing suffered an intermittent latency issue: ${error.message || "Unknown API status"}.)`,
      quotation: quotationFallback,
      pricingAssumptions: quotationFallback.pricingAssumptions
    });
  }
});

// Provide catalog list directly for presentation on side grids
app.get("/api/catalog", (req, res) => {
  res.json(catalog);
});

// Configure Vite integration
async function startServer() {
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Quotation Generator Server listening in sandbox environment at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server boot exception occurred:", error);
});
