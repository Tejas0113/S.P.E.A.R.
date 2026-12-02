import React, { useState } from "react";
import { PhoneCall, Search, MapPin, Clock, Copy, Check, MessageSquare, ShieldAlert } from "lucide-react";
import { EmergencyContact } from "../types";

interface ContactsProps {
  contacts: EmergencyContact[];
}

export default function Contacts({ contacts }: ContactsProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = ["All", "Government Hotline", "Cyber Cell", "Institutional helpline"];

  const filteredContacts = contacts.filter(c => {
    const matchesCategory = activeCategory === "All" || c.category === activeCategory;
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopyNumber = (id: string, num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div className="space-y-2">
        <h2 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          <PhoneCall className="w-6 h-6 text-orange-400" />
          Emergency Contact Directory
        </h2>
        <p className="text-sm text-slate-400 max-w-2xl">
          Instantly search government fraud portals, metropolitan cyber police cells, and institutional senior citizen support helplines.
        </p>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-sec-card p-4 rounded-xl border border-sec-border">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cells, helplines, locations..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950 rounded-lg border border-sec-border focus:border-orange-500/50 focus:outline-none text-sm text-slate-200"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer flex-shrink-0 ${
                activeCategory === cat
                  ? "bg-orange-500/10 border-orange-500/40 text-orange-400 font-semibold"
                  : "bg-slate-900 border-sec-border text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {filteredContacts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredContacts.map((contact) => (
            <div 
              key={contact.id} 
              className="p-5 rounded-xl border border-sec-border bg-sec-card flex flex-col justify-between space-y-4 hover:border-orange-500/30 transition-all group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                    {contact.category}
                  </span>
                  
                  <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {contact.location}
                  </span>
                </div>

                <h4 className="font-display font-bold text-white text-base leading-snug group-hover:text-orange-400 transition-colors">
                  {contact.name}
                </h4>
                
                <p className="text-slate-400 text-xs leading-relaxed">
                  {contact.description}
                </p>
              </div>

              {/* Number action bar */}
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-900 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4.5 h-4.5 text-orange-400" />
                  <span className="font-mono font-bold text-sm text-slate-100">{contact.number}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyNumber(contact.id, contact.number)}
                    className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Copy to Clipboard"
                  >
                    {copiedId === contact.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                  
                  <a
                    href={`tel:${contact.number}`}
                    className="px-3 py-1 bg-orange-500 hover:bg-orange-400 text-slate-950 rounded font-display font-bold text-[10px] uppercase cursor-pointer"
                  >
                    Dial
                  </a>
                </div>
              </div>

              {/* Operational details */}
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono pt-1">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {contact.hours}</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-600">Secure Protocol Verified</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center border border-sec-border rounded-xl bg-sec-card/50 max-w-md mx-auto space-y-3">
          <PhoneCall className="w-10 h-10 text-slate-600 mx-auto" />
          <h4 className="font-display font-semibold text-white">No cells found</h4>
          <p className="text-xs text-slate-500">
            No contacts match your specific search parameter or geographical area filters.
          </p>
        </div>
      )}

      {/* Quick advice box */}
      <div className="p-6 rounded-xl border border-orange-500/20 bg-orange-500/5 max-w-2xl mx-auto space-y-3 flex gap-4">
        <ShieldAlert className="w-10 h-10 text-orange-400 flex-shrink-0 mt-1" />
        <div className="space-y-1">
          <h4 className="font-display font-bold text-white text-sm">Critical Legal Advisory (Golden Hour Protection)</h4>
          <p className="text-xs text-slate-300 leading-relaxed">
            If you have recently fallen victim to a digital credit or bank withdrawal fraud, dial <strong>1930</strong> immediately! Reporting within the **first 2 hours** (the Golden Hour) allows regulatory cells to issue immediate stop-payment commands on downstream banking pipelines, locking and reserving your stolen funds before they can be cash-routed.
          </p>
        </div>
      </div>
    </div>
  );
}
