import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Sparkles, 
  Database, 
  FileText, 
  HelpCircle, 
  Trash2, 
  RefreshCw, 
  Laptop, 
  Store, 
  Cpu, 
  CheckCircle2, 
  Coins, 
  Calculator,
  ChevronRight,
  Plus,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, Quotation, CatalogService, QuoteLineItem, SuggestedAddOn } from "./types";
import PricingCatalogView from "./components/PricingCatalogView";
import QuotationDocument from "./components/QuotationDocument";

// Default preloaded quotation dataset for ACME Corp to avoid empty state
const defaultQuote: Quotation = {
  quoteNumber: "QT-2026-9041",
  date: new Date().toISOString().split("T")[0],
  validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  clientName: "Acme Corp Representative",
  companyName: "ACME Corporation",
  projectType: "Corporate Web Solution",
  summary: "Comprehensive proposal formulated for a robust, informational company website containing responsive content pages, customized organic SEO tagging, annual secure subscription hosting, and operational maintenance tiers.",
  scopeOfWork: [
    "Build and deploy 6 standard content pages for general agency services info.",
    "Implement on-page SEO targeting organic search engine ranking visibility.",
    "Coordinate premium cloud VPS hosting for one year with free SSL configurations.",
    "Provide monthly SLA technical maintenance for server level updates and emergency backups."
  ],
  lineItems: [
    {
      serviceId: "website_page",
      name: "Standard Content Page",
      category: "Development",
      quantity: 6,
      unit: "page",
      price: 600,
      rowTotal: 3600,
      explanation: "Dynamic content development and responsive visual layout of 6 corporate webpages."
    },
    {
      serviceId: "basic_seo",
      name: "Basic SEO & Indexing Setup",
      category: "Marketing",
      quantity: 1,
      unit: "flat",
      price: 1500,
      rowTotal: 1500,
      explanation: "Incorporate keyword tagging configurations, core XML sitemap build, and Google search indexing."
    },
    {
      serviceId: "standard_hosting",
      name: "Premium Cloud Hosting (Annual)",
      category: "Infrastructure",
      quantity: 1,
      unit: "year",
      price: 1200,
      rowTotal: 1200,
      explanation: "Allocation of reliable, self-contained VPS container server assets with backups."
    },
    {
      serviceId: "monthly_maintenance",
      name: "Monthly SLA Maintenance & Support",
      category: "Infrastructure",
      quantity: 12,
      unit: "month",
      price: 800,
      rowTotal: 9600,
      explanation: "SLA coverage providing server updates, daily backups, and minor layout revisions over 12 months."
    }
  ],
  subtotal: 15900,
  vatRate: 0.15,
  vatAmount: 2385,
  grandTotal: 18285,
  timelineEstimate: "2 - 3 Weeks",
  paymentTerms: "50% Advance Downpayment deposit; 50% upon deployment acceptance.",
  termsAndConditions: [
    "All rates quoted in Saudi Riyal (SAR) subject to standard 15% VAT taxation.",
    "Validity of this professional offer is strictly restricted to 30 calendar days.",
    "Domain registration and master server assets release upon invoice settlement."
  ],
  suggestedAddons: [
    {
      serviceId: "ai_chatbot",
      name: "AI Chatbot Integration",
      price: 4500,
      rationale: "Highly recommended to automate customer support inquiries 24/7 using Gemini API integration."
    },
    {
      serviceId: "branding_logo",
      name: "Branding & Logo Kit",
      price: 1200,
      rationale: "Modernize public identity with 3 original vector layout designs, typography systems, and web guides."
    }
  ],
  pricingAssumptions: "### Pricing Assumptions & Detailed Breakdown:\n\n1. **Website Pages**: Rendered 6 pages under `website_page` rate (600 SAR/each = 3,600 SAR) for dynamic segments (Home, About, Services, Case Studies, Contact).\n2. **Organic SEO Package**: One-time flat rate allocation of 1,500 SAR.\n3. **VPS Server Setup**: 12 months containerized annual hosting package of 1,200 SAR.\n4. **Support Ticket SLA**: 12 months maintenance coverage calculated at standard rate of 800 SAR/month (9,600 SAR).\n\n**Financial Calculations Summary:**\n- **Subtotal**: 15,900 SAR\n- **15% Saudi VAT**: 2,385 SAR\n- **Grand Total**: 18,285 SAR"
};

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"quote" | "catalog">("quote");
  
  // App state
  const [catalog, setCatalog] = useState<CatalogService[]>([]);
  const [currentQuotation, setCurrentQuotation] = useState<Quotation>(defaultQuote);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hello! I am your sales copilot. Input your client's project description in natural language, and I will extract requirements, match catalog standard pricing, compute totals containing 15% VAT, and draft a modular professional quotation. Select any predefined scenario below to test instantly!",
      timestamp: "18:00",
      quotation: defaultQuote
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Quick-Test Suite predefined scenarios
  const testScenarios = [
    {
      id: "scenario-1",
      icon: <Laptop className="w-4 h-4 text-sky-600" />,
      title: "ACME Corp Site",
      label: "6 Pages, Hosting & SEO",
      promptText: "Create a quotation for a company website with 6 pages, contact form, basic SEO, hosting for one year, and monthly maintenance for ACME Corp."
    },
    {
      id: "scenario-2",
      icon: <Store className="w-4 h-4 text-emerald-600" />,
      title: "Bloom Boutique",
      label: "E-Commerce + Copywriting",
      promptText: "Quotation for Sarah from Bloom Boutique: premium e-commerce system with product catalogs, 5 core copywriting pages, custom logo design, standard payment gateway integration, and annual hosting."
    },
    {
      id: "scenario-3",
      icon: <Cpu className="w-4 h-4 text-indigo-600" />,
      title: "Inception Portal",
      label: "AI Bot & Large Content",
      promptText: "Generate a custom proposal for John Doe at Inception Systems featuring 8 core portal pages, UI design prototype, custom AI Chatbot integration, domain registration, and ongoing SLA support."
    }
  ];

  // Fetch catalog from Server on Mount
  useEffect(() => {
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data) => setCatalog(data))
      .catch((err) => console.error("Could not load catalog elements:", err));
  }, []);

  // Auto Scroll Chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Recalculate Totals mathematically helper (Updates subtotal, VAT, and aggregate totals)
  const recalculateQuote = (updatedItems: QuoteLineItem[]): { subtotal: number; vatAmount: number; grandTotal: number } => {
    const subtotal = updatedItems.reduce((acc, current) => acc + current.rowTotal, 0);
    const vatAmount = subtotal * 0.15;
    const grandTotal = subtotal + vatAmount;
    return { subtotal, vatAmount, grandTotal };
  };

  // 1. Client-Side Update: Remove Row Item
  const handleRemoveItem = (serviceId: string) => {
    const updatedLines = currentQuotation.lineItems.filter(item => item.serviceId !== serviceId);
    if (updatedLines.length === 0) return; // Prevent deleting everything

    const { subtotal, vatAmount, grandTotal } = recalculateQuote(updatedLines);

    let updatedAssumptions = `Updated via client modifications. Items removed: ${serviceId}.\n\n` + 
      updatedLines.map(line => `- **${line.name}**: ${line.quantity} ${line.unit}(s) x ${line.price} SAR = ${line.rowTotal.toLocaleString()} SAR`).join("\n") +
      `\n\n**Calculated Summary:**\n- Subtotal: ${subtotal.toLocaleString()} SAR\n- 15% VAT: ${vatAmount.toLocaleString()} SAR\n- Grand Total: ${grandTotal.toLocaleString()} SAR`;

    // Re-introduce to suggested addons list if catalog information is resolved
    const itemCatalog = catalog.find(cs => cs.id === serviceId);
    let updatedSuggested = [...currentQuotation.suggestedAddons];
    if (itemCatalog && !updatedSuggested.some(sa => sa.serviceId === serviceId)) {
      updatedSuggested.push({
        serviceId: itemCatalog.id,
        name: itemCatalog.name,
        price: itemCatalog.price,
        rationale: "Added back to recommendations pool."
      });
    }

    setCurrentQuotation(prev => ({
      ...prev,
      lineItems: updatedLines,
      subtotal,
      vatAmount,
      grandTotal,
      suggestedAddons: updatedSuggested,
      pricingAssumptions: updatedAssumptions
    }));
  };

  // 2. Client-Side Update: Modify Row Quantity
  const handleUpdateQuantity = (serviceId: string, qty: number) => {
    if (qty <= 0) return;

    const updatedLines = currentQuotation.lineItems.map(item => {
      if (item.serviceId === serviceId) {
        return {
          ...item,
          quantity: qty,
          rowTotal: item.price * qty,
          explanation: `Calculated for dynamic content development of ${qty} distinct responsively styled ${item.unit}(s).`
        };
      }
      return item;
    });

    const { subtotal, vatAmount, grandTotal } = recalculateQuote(updatedLines);

    let updatedAssumptions = `Updated via client quantity adjustments. Service ${serviceId} changed to ${qty} quantities.\n\n` + 
      updatedLines.map(line => `- **${line.name}**: ${line.quantity} ${line.unit}(s) x ${line.price} SAR = ${line.rowTotal.toLocaleString()} SAR`).join("\n") +
      `\n\n**Calculated Summary:**\n- Subtotal: ${subtotal.toLocaleString()} SAR\n- 15% VAT: ${vatAmount.toLocaleString()} SAR\n- Grand Total: ${grandTotal.toLocaleString()} SAR`;

    setCurrentQuotation(prev => ({
      ...prev,
      lineItems: updatedLines,
      subtotal,
      vatAmount,
      grandTotal,
      pricingAssumptions: updatedAssumptions
    }));
  };

  // 3. Client-Side Update: Click Sales Copilot Suggestion Add-on
  const handleAddAddon = (serviceId: string, rationale: string) => {
    const matchedService = catalog.find(item => item.id === serviceId);
    if (!matchedService) return;

    // Check if item already exists in quote
    const exists = currentQuotation.lineItems.find(line => line.serviceId === serviceId);
    let updatedLines = [];

    if (exists) {
      updatedLines = currentQuotation.lineItems.map(line => {
        if (line.serviceId === serviceId) {
          const newQty = line.quantity + 1;
          return {
            ...line,
            quantity: newQty,
            rowTotal: line.price * newQty
          };
        }
        return line;
      });
    } else {
      updatedLines = [
        ...currentQuotation.lineItems,
        {
          serviceId: matchedService.id,
          name: matchedService.name,
          category: matchedService.category,
          quantity: 1,
          unit: matchedService.unit,
          price: matchedService.price,
          rowTotal: matchedService.price * 1,
          explanation: rationale || `Committed from smart recommendations workspace.`
        }
      ];
    }

    const { subtotal, vatAmount, grandTotal } = recalculateQuote(updatedLines);
    
    // Filter out of suggestions list
    const updatedSuggested = currentQuotation.suggestedAddons.filter(sa => sa.serviceId !== serviceId);

    // Update Scope of Work, adding the new item
    const updatedScope = [
      ...currentQuotation.scopeOfWork,
      `Addition of ${matchedService.name} (1 ${matchedService.unit}) to supplement principal requirements.`
    ];

    let updatedAssumptions = `Added recommendation ${matchedService.name} to contract line items.\n\n` + 
      updatedLines.map(line => `- **${line.name}**: ${line.quantity} ${line.unit}(s) x ${line.price} SAR = ${line.rowTotal.toLocaleString()} SAR`).join("\n") +
      `\n\n**Calculated Summary:**\n- Subtotal: ${subtotal.toLocaleString()} SAR\n- 15% VAT: ${vatAmount.toLocaleString()} SAR\n- Grand Total: ${grandTotal.toLocaleString()} SAR`;

    setCurrentQuotation(prev => ({
      ...prev,
      lineItems: updatedLines,
      subtotal,
      vatAmount,
      grandTotal,
      suggestedAddons: updatedSuggested,
      scopeOfWork: updatedScope,
      pricingAssumptions: updatedAssumptions
    }));
  };

  // 4. Client-side Update: Add Item direct from Pricing Catalog Click
  const handleAddFromCatalog = (service: CatalogService) => {
    const exists = currentQuotation.lineItems.find(line => line.serviceId === service.id);
    let updatedLines = [];

    if (exists) {
      updatedLines = currentQuotation.lineItems.map(line => {
        if (line.serviceId === service.id) {
          const newQty = line.quantity + 1;
          return {
            ...line,
            quantity: newQty,
            rowTotal: line.price * newQty
          };
        }
        return line;
      });
    } else {
      updatedLines = [
        ...currentQuotation.lineItems,
        {
          serviceId: service.id,
          name: service.name,
          category: service.category,
          quantity: 1,
          unit: service.unit,
          price: service.price,
          rowTotal: service.price * 1,
          explanation: `Manually added ${service.name} into proposal draft via catalog selector.`
        }
      ];
    }

    const { subtotal, vatAmount, grandTotal } = recalculateQuote(updatedLines);

    let updatedAssumptions = `Inserted service ${service.name} from catalog sidepanel.\n\n` + 
      updatedLines.map(line => `- **${line.name}**: ${line.quantity} ${line.unit}(s) x ${line.price} SAR = ${line.rowTotal.toLocaleString()} SAR`).join("\n") +
      `\n\n**Calculated Summary:**\n- Subtotal: ${subtotal.toLocaleString()} SAR\n- 15% VAT: ${vatAmount.toLocaleString()} SAR\n- Grand Total: ${grandTotal.toLocaleString()} SAR`;

    setCurrentQuotation(prev => ({
      ...prev,
      lineItems: updatedLines,
      subtotal,
      vatAmount,
      grandTotal,
      pricingAssumptions: updatedAssumptions
    }));

    // Switch view tab to quote to see immediate impact
    setActiveTab("quote");
  };

  // 5. Submit Query: Request AI matching or Fallback processing
  const handleQuerySubmit = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    
    const textToSubmit = customPrompt || prompt;
    const trimmed = textToSubmit.trim();
    if (!trimmed || loading) return;

    // Append user query message
    const userMsgId = Date.now().toString();
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setPrompt("");
    setLoading(true);

    try {
      const response = await fetch("/api/quote/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed })
      });

      const data = await response.json();

      if (data.success && data.quotation) {
        // Set new active proposal and focus visual document layout
        const fetchedQuote: Quotation = data.quotation;
        setCurrentQuotation(fetchedQuote);
        setActiveTab("quote");

        // Append success message from AI Agent
        const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          quotation: fetchedQuote
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || "Quotation extraction parsing failure.");
      }
    } catch (apiErr: any) {
      console.error("Transmission error:", apiErr);
      const errMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `Error connecting to generation service: ${apiErr.message || "Intermittent server latency"}. Try standard manual selector adjustments.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Reset work space
  const handleResetWorkspace = () => {
    setCurrentQuotation(defaultQuote);
    setMessages([
      {
        id: "reset-welcome",
        role: "assistant",
        content: "Workspace flushed. Standard corporate blueprint quotation loaded. Enter natural parameters below to recalibrate AI selections.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quotation: defaultQuote
      }
    ]);
    setActiveTab("quote");
  };

  const activeServiceIds = currentQuotation.lineItems.map(l => l.serviceId);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      
      {/* Dynamic Main Nav Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-800 px-4 md:px-6 flex items-center justify-between gap-4 shadow-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-sky-500/25">
            <Calculator className="w-4 h-4 text-white font-extrablack" />
          </div>
          <div>
            <span className="text-sm font-black text-white tracking-tight flex items-center gap-1.5 uppercase">
              Sales-Scribe <span className="text-sky-400 font-bold lowercase tracking-wider text-xs">AI Agent</span>
            </span>
          </div>
        </div>

        {/* Dynamic status widgets */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono font-extrabold text-slate-350 bg-slate-850 px-3 py-1 rounded-full border border-slate-800 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Agent Operational: {activeServiceIds.length} Active Lines
          </div>
          <button
            onClick={handleResetWorkspace}
            className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 bg-slate-850 rounded-lg px-2.5 py-1.5 cursor-pointer flex items-center gap-1.5 transition select-none"
            title="Reset to Demo State"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Space
          </button>
        </div>
      </header>

      {/* Main Workspace Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch overflow-hidden">
        
        {/* Left Half: Consultant Chat and Inputs (7/12 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4 h-[calc(100vh-100px)] min-h-[500px]">
          
          {/* Quick-Test suite card board */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xs space-y-2">
            <div className="flex items-center gap-1 px-1">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              <h3 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">
                Predefined Test Scenarios
              </h3>
            </div>
            
            <div className="grid grid-cols-1 gap-2">
              {testScenarios.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => handleQuerySubmit(undefined, sc.promptText)}
                  disabled={loading}
                  className="flex items-start gap-2.5 border border-slate-150 rounded-lg p-2 bg-slate-50 hover:bg-sky-50/30 hover:border-sky-200 transition text-left text-xs disabled:opacity-50 select-none cursor-pointer"
                >
                  <div className="p-1 bg-white rounded border border-slate-200/80 shrink-0 shadow-2xs mt-0.5">
                    {sc.icon}
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-slate-805 leading-tight">{sc.title}</div>
                    <p className="text-[10px] text-slate-500 font-medium leading-none">{sc.label}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Persistent Scrollable Consultation Log Board */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col min-h-0 overflow-hidden">
            
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex items-center justify-between text-slate-600 text-xs">
              <span className="font-extrabold uppercase text-[10px] tracking-wider text-slate-600">AI Consultation Log</span>
              <span className="text-[10px] font-semibold text-slate-400 italic">2-way sales conversation</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex flex-col gap-0.5 max-w-[85%] ${
                      msg.role === "user" ? "self-end items-end" : "self-start"
                    }`}
                  >
                    <span className="text-[9px] text-slate-400 font-bold px-1 uppercase tracking-normal">
                      {msg.role === "user" ? "Sales Engineer" : "AI Sales Copilot"} • {msg.timestamp}
                    </span>
                    
                    <div
                      className={`text-xs p-3 rounded-xl leading-relaxed shadow-3xs border ${
                        msg.role === "user"
                          ? "bg-slate-900 border-slate-850 text-slate-100 rounded-tr-none text-right font-medium"
                          : "bg-slate-50 border-slate-200/80 text-slate-800 rounded-tl-none font-medium"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                ))}

                {loading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-1 self-start max-w-[85%]"
                  >
                    <span className="text-[9px] text-slate-400 font-bold px-1 uppercase tracking-widest animate-pulse">
                      Calculating values...
                    </span>
                    <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-xl rounded-tl-none flex items-center gap-1.5 shadow-2xs">
                      <div className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce delay-75"></div>
                      <div className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce delay-150"></div>
                      <div className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce delay-225"></div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={chatEndRef} />
            </div>

            {/* Natural language prompting foot input */}
            <form onSubmit={handleQuerySubmit} className="border-t border-slate-200 p-2.5 flex items-center gap-2 bg-slate-50">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={loading}
                className="flex-1 bg-white hover:bg-slate-50 border border-slate-250 focus:border-sky-500 rounded-lg px-3 py-2.5 text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-sky-500/40 text-left font-semibold text-slate-800"
                placeholder="Request: e.g. E-commerce web for Sarah with SEO and 5 pages..."
              />
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="bg-sky-600 hover:bg-sky-500 text-white p-2.5 rounded-lg transition shrink-0 cursor-pointer disabled:bg-slate-200 disabled:text-slate-400 shadow-sm inline-flex items-center justify-center align-middle select-none border border-sky-600/10"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>

        {/* Right Half: Tabbed Presentation Stage (Quotation Sheet vs Catalog View) (5/12 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3 h-[calc(100vh-100px)] min-h-[500px]">
          
          {/* Tab Control Switches */}
          <div className="flex bg-white rounded-lg p-1 border border-slate-250 shrink-0 gap-1.5 shadow-3xs">
            <button
              onClick={() => setActiveTab("quote")}
              className={`flex-1 py-2 text-[11px] font-black uppercase tracking-wider rounded-md transition flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                activeTab === "quote"
                  ? "bg-slate-900 border border-slate-950 text-white shadow-xs font-black"
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800 font-bold"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Calculated Proposal
            </button>
            <button
              onClick={() => setActiveTab("catalog")}
              className={`flex-1 py-1.5 text-[11px] font-black uppercase tracking-wider rounded-md transition flex items-center justify-center gap-1.5 cursor-pointer select-none ${
                activeTab === "catalog"
                  ? "bg-slate-900 border border-slate-950 text-white shadow-xs font-black"
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800 font-bold"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Pricing Catalog ({catalog.length})
            </button>
          </div>

          {/* Double View Panels */}
          <div className="flex-1 min-h-0 relative">
            <div className={`h-full ${activeTab === "quote" ? "block" : "hidden"}`}>
              <QuotationDocument
                quotation={currentQuotation}
                onRemoveItem={handleRemoveItem}
                onUpdateQuantity={handleUpdateQuantity}
                onAddAddon={handleAddAddon}
              />
            </div>
            
            <div className={`h-full ${activeTab === "catalog" ? "block" : "hidden"}`}>
              <PricingCatalogView
                catalog={catalog}
                activeServiceIds={activeServiceIds}
                onAddService={handleAddFromCatalog}
              />
            </div>
          </div>

          {/* Deep Insight Analysis Assumptions Panel */}
          {activeTab === "quote" && currentQuotation.pricingAssumptions && (
            <div className="bg-slate-800 text-slate-200 border border-slate-700/80 rounded-xl p-3 shrink-0 flex items-start gap-2.5 shadow-xl">
              <Calculator className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div className="space-y-1 overflow-hidden w-full">
                <span className="text-[10px] font-black uppercase text-sky-400 tracking-wider block">
                  AI Estimation & Explanations Hub
                </span>
                <p className="text-[10px] text-slate-350 leading-relaxed max-h-16 overflow-y-auto whitespace-pre-line font-medium scrollbar-thin pl-1 border-l border-slate-700">
                  {currentQuotation.pricingAssumptions.replace(/###/g, "").replace(/\*\*/g, "")}
                </p>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
