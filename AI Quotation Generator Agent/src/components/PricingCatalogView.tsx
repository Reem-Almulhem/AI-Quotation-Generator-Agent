import { CatalogService } from "../types";
import { Database, Plus, CheckCircle2, DollarSign, Tag, Info } from "lucide-react";

interface PricingCatalogViewProps {
  catalog: CatalogService[];
  activeServiceIds: string[];
  onAddService: (service: CatalogService) => void;
}

export default function PricingCatalogView({
  catalog,
  activeServiceIds,
  onAddService,
}: PricingCatalogViewProps) {
  // Group catalog items by Category for high-density presentation
  const categories = Array.from(new Set(catalog.map((item) => item.category)));

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-xl overflow-hidden border border-slate-200">
      <div className="bg-slate-900 px-4 py-3 text-white flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-bold uppercase tracking-wider">Developer Pricing Catalog</span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 border border-slate-700 text-sky-400 rounded-full font-semibold">
          {catalog.length} Services Registered
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4 max-h-[calc(100vh-210px)]">
        <p className="text-[11px] text-slate-500 leading-normal">
          This secure database holds standard enterprise rates (SAR). Select items to build custom quotations or click service cards to inject items.
        </p>

        {categories.map((category) => {
          const items = catalog.filter((i) => i.category === category);
          return (
            <div key={category} className="space-y-1.5">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1 flex items-center gap-1">
                <Tag className="w-3 h-3" />
                {category}
              </h3>
              
              <div className="grid grid-cols-1 gap-2">
                {items.map((service) => {
                  const isActive = activeServiceIds.includes(service.id);
                  return (
                    <div
                      key={service.id}
                      className={`group border rounded-lg p-2.5 transition relative flex flex-col justify-between hover:shadow-xs hover:border-slate-300 bg-white ${
                        isActive 
                          ? "border-sky-200 bg-sky-50/20" 
                          : "border-slate-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-850 group-hover:text-sky-600 transition">
                              {service.name}
                            </span>
                            {isActive && (
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-[8px] font-bold px-1.5 py-0.2 rounded-full flex items-center gap-0.5 uppercase tracking-wide">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                In Quote
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">
                            {service.description}
                          </p>
                        </div>
                        
                        <div className="text-right shrink-0">
                          <span className="text-xs font-black text-slate-850">
                            {service.price.toLocaleString()} SAR
                          </span>
                          <span className="block text-[9px] text-slate-400 font-medium">
                            per {service.unit === "flat" ? "project" : service.unit}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-dashed border-slate-100 mt-2 pt-2 flex items-center justify-between">
                        <span className="text-[9px] text-slate-400 flex items-center gap-1 italic">
                          <Info className="w-3 h-3" />
                          Code: {service.id}
                        </span>
                        
                        <button
                          onClick={() => onAddService(service)}
                          className={`text-[10px] font-bold px-2 py-1 rounded transition flex items-center gap-1 cursor-pointer select-none ${
                            isActive
                              ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              : "bg-sky-600 text-white hover:bg-sky-500 shadow-xs"
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                          {isActive ? "Add Another" : "Add to Quote"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
