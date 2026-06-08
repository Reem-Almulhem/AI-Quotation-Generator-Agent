export interface CatalogService {
  id: string;
  name: string;
  category: string;
  unit: 'flat' | 'page' | 'year' | 'month' | string;
  price: number;
  description: string;
  suggestedQty: number;
}

export interface QuoteLineItem {
  serviceId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  price: number;
  rowTotal: number;
  explanation: string;
}

export interface SuggestedAddOn {
  serviceId: string;
  name: string;
  price: number;
  rationale: string;
}

export interface Quotation {
  quoteNumber: string;
  date: string;
  validUntil: string;
  clientName: string;
  companyName: string;
  projectType: string;
  summary: string;
  scopeOfWork: string[];
  lineItems: QuoteLineItem[];
  subtotal: number;
  vatRate: number; // e.g., 0.15 for 15% VAT
  vatAmount: number;
  discountAmountMultiplier?: number; // e.g., if any discount applied
  grandTotal: number;
  timelineEstimate: string;
  paymentTerms: string;
  termsAndConditions: string[];
  suggestedAddons: SuggestedAddOn[];
  pricingAssumptions: string; // Explains calculations
}

export interface GeneratorResponse {
  success: boolean;
  message: string;
  quotation: Quotation | null;
  pricingAssumptions: string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  quotation?: Quotation | null; // Set if this message contains a generated quote
  isExample?: boolean;
}
