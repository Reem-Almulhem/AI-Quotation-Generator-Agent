import { Quotation, QuoteLineItem } from "../types";
import { 
  FileText, 
  User, 
  Calendar, 
  Clock, 
  CreditCard, 
  Trash2, 
  Plus, 
  TrendingUp, 
  ChevronRight, 
  Printer, 
  CheckCircle,
  Hash,
  AlertTriangle,
  Flame,
  FileCheck2
} from "lucide-react";
import { useState } from "react";

interface QuotationDocumentProps {
  quotation: Quotation;
  onRemoveItem: (serviceId: string) => void;
  onUpdateQuantity: (serviceId: string, qty: number) => void;
  onAddAddon: (serviceId: string, rationale: string) => void;
}

export default function QuotationDocument({
  quotation,
  onRemoveItem,
  onUpdateQuantity,
  onAddAddon,
}: QuotationDocumentProps) {
  const [successPrint, setSuccessPrint] = useState(false);

  const handlePrint = () => {
    setSuccessPrint(true);
    setTimeout(() => setSuccessPrint(false), 3000);
    window.print();
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      
      {/* Upper Utility Control Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-700">
          <FileCheck2 className="w-4 h-4 text-sky-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">Proposal Workspace</span>
        </div>
        <div className="flex items-center gap-2">
          {successPrint && (
            <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 font-bold animate-pulse">
              Preparing Document...
            </span>
          )}
          <button
            onClick={handlePrint}
            className="bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200/80 px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF Export
          </button>
        </div>
      </div>

      {/* Main Printable Proposal Canvas */}
      <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-6 printable-area max-h-[calc(100vh-170px)]">
        
        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-slate-900 flex items-center justify-center text-white text-xs font-black">D</div>
              <span className="text-sm font-black tracking-tight text-slate-900 uppercase">DevFlow Solutions</span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">
              RIYADH, SAUDI ARABIA • SALES@DEVFLOW.CO
            </p>
          </div>

          <div className="text-left md:text-right space-y-1">
            <span className="inline-block bg-sky-50 text-sky-700 border border-sky-100 text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-md">
              OFFICIAL OFFER
            </span>
            <div className="text-xs font-mono text-slate-600">
              <span className="font-bold text-slate-850">Quote #: </span>{quotation.quoteNumber}
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              <span>Issued: </span>{quotation.date} • <span>Expires: </span>{quotation.validUntil}
            </div>
          </div>
        </div>

        {/* Stakeholders and Specs Desk */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
          <div className="md:col-span-6 space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <User className="w-3 h-3 text-slate-400" /> Client Recipient
            </h4>
            <div className="text-xs font-black text-slate-800">{quotation.clientName}</div>
            <div className="text-[11px] text-slate-500 font-medium">{quotation.companyName}</div>
          </div>

          <div className="md:col-span-3 space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" /> Project Estimate
            </h4>
            <div className="text-xs font-black text-slate-800">{quotation.timelineEstimate}</div>
            <div className="text-[11px] text-slate-500 font-medium">{quotation.projectType}</div>
          </div>

          <div className="md:col-span-3 space-y-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <CreditCard className="w-3 h-3 text-slate-400" /> Standard Terms
            </h4>
            <div className="text-[10px] text-slate-600 font-semibold leading-relaxed">
              {quotation.paymentTerms}
            </div>
          </div>
        </div>

        {/* Summary Description block */}
        <div className="space-y-1.5">
          <h4 className="text-[10px] font-bold text-sky-600 uppercase tracking-widest">Executive Proposal Summary</h4>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            {quotation.summary}
          </p>
        </div>

        {/* Dense Calculations Grid Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Hash className="w-3.5 h-3.5" /> Project Line Items Calculations
            </h4>
            <span className="text-[9px] text-slate-400 font-mono font-medium">VAT (15%) Applies</span>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white border-b border-slate-250 font-mono uppercase tracking-wider text-[9px] font-extrabold text-slate-400">
                    <th className="py-2.5 px-3">Service & Deliverable Details</th>
                    <th className="py-2.5 px-3 text-center w-20">Quantity</th>
                    <th className="py-2.5 px-3 text-right w-28">Rate (SAR)</th>
                    <th className="py-2.5 px-3 text-right w-28">Total (SAR)</th>
                    <th className="py-2.5 px-3 text-center w-12">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {quotation.lineItems.map((line) => (
                    <tr key={line.serviceId} className="hover:bg-slate-50/50 group">
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-800">{line.name}</div>
                        <div className="text-[10px] text-slate-500 leading-relaxed font-normal max-w-sm mt-0.5">
                          {line.explanation}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1 mx-auto max-w-[70px]">
                          <input
                            type="number"
                            min="1"
                            max="99"
                            value={line.quantity}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              if (v > 0) onUpdateQuantity(line.serviceId, v);
                            }}
                            className="w-10 text-center font-mono font-bold bg-slate-50 hover:bg-slate-100 border border-slate-200 p-1 rounded focus:outline-none focus:ring-1 focus:ring-sky-500"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-slate-600">
                        {line.price.toLocaleString()} SAR
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-850">
                        {line.rowTotal.toLocaleString()} SAR
                      </td>
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => onRemoveItem(line.serviceId)}
                          disabled={quotation.lineItems.length <= 1}
                          title="Remove item"
                          className="text-slate-300 hover:text-rose-600 disabled:text-slate-200 disabled:hover:text-slate-250 transition p-1 rounded-md hover:bg-rose-50/50 cursor-pointer disabled:cursor-not-allowed inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subtotal + VAT Calculator Box */}
            <div className="border-t border-slate-150 bg-slate-50 p-3 md:p-4 flex flex-col items-end gap-1.5 font-mono text-xs">
              <div className="flex justify-between w-64 text-slate-500 font-medium">
                <span>Subtotal:</span>
                <span className="text-slate-800 font-semibold">{quotation.subtotal.toLocaleString()} SAR</span>
              </div>
              <div className="flex justify-between w-64 text-slate-500 font-medium">
                <span>VAT (15%):</span>
                <span className="text-slate-800 font-semibold">{quotation.vatAmount.toLocaleString()} SAR</span>
              </div>
              <div className="border-t border-slate-200/80 my-1 w-64"></div>
              <div className="flex justify-between w-64 text-sm font-black text-slate-900">
                <span className="text-sky-700 tracking-tight">GRAND TOTAL:</span>
                <span className="text-base text-slate-900 underline decoration-sky-500 decoration-2 underline-offset-4">
                  {quotation.grandTotal.toLocaleString()} SAR
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scope of Work Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" /> Deliverables Scope of Work
            </h4>
            <div className="bg-slate-50/50 border border-slate-100 p-3.5 rounded-xl space-y-2">
              {quotation.scopeOfWork.map((sow, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-600 font-medium leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0 mt-1.5"></span>
                  <span>{sow}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-slate-400" /> Standard Terms & Conditions
            </h4>
            <div className="bg-slate-50/50 border border-slate-100 p-3.5 rounded-xl space-y-2">
              {quotation.termsAndConditions.map((term, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[10px] text-slate-500 font-medium leading-normal">
                  <span className="w-1 bg-slate-350 shrink-0 self-stretch my-0.5"></span>
                  <span>{term}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic AI Suggested Addons Upsell Panel */}
        {quotation.suggestedAddons.length > 0 && (
          <div className="space-y-3 pt-2 bg-sky-50/20 border border-sky-150 p-4 rounded-xl">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-sky-600 animate-pulse" />
              <div className="text-[10px] font-black uppercase text-sky-850 tracking-wider">
                Sales Copilot: High-Value Add-On Suggestions
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {quotation.suggestedAddons.map((addon) => (
                <div
                  key={addon.serviceId}
                  className="bg-white border border-sky-100 hover:border-sky-300 p-3 rounded-lg flex flex-col justify-between transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-extrabold text-slate-800 leading-tight">
                        {addon.name}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      {addon.rationale}
                    </p>
                  </div>

                  <div className="border-t border-slate-50 mt-3 pt-2 flex items-center justify-between">
                    <span className="text-[11px] font-black text-sky-800 font-mono">
                      +{addon.price.toLocaleString()} SAR
                    </span>
                    <button
                      onClick={() => onAddAddon(addon.serviceId, addon.rationale)}
                      className="bg-sky-600 hover:bg-sky-500 text-white font-black text-[9px] uppercase tracking-wide px-2.5 py-1 rounded cursor-pointer transition select-none flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      Add to Contract
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Guarantee stamp */}
        <div className="border-t border-slate-100 pt-5 text-center space-y-1 bg-white">
          <p className="text-[10px] text-slate-400 font-medium">
            Thank you for considering DevFlow Solutions as your implementation engineering provider.
          </p>
          <p className="text-[9px] font-mono text-slate-350">
            Powered by Antigravity Agent Engine • Verified against Catalog Reference v2.6.
          </p>
        </div>

      </div>
    </div>
  );
}
