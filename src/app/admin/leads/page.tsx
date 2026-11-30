"use client";

import React, { useState, useEffect, useCallback } from "react";
import { LeadBrochure } from "@/lib/types";
import { getLeadsBrochure, updateLeadStatus } from "@/lib/supabase";
import {
  Download,
  MessageSquare,
  Search,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<LeadBrochure[]>([]);
  const [search, setSearch] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  const loadLeads = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const data = await getLeadsBrochure();
      setLeads(data);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const handleStatusChange = async (
    lead: LeadBrochure,
    newStatus: "a_relancer" | "contacte" | "inscrit" | "abandon"
  ) => {
    const key = lead.id || `${lead.nom_complet}-${lead.whatsapp}`;
    setLeads((prev) =>
      prev.map((l) => {
        const k = l.id || `${l.nom_complet}-${l.whatsapp}`;
        return k === key ? { ...l, statut_relance: newStatus } : l;
      })
    );
    await updateLeadStatus(key, newStatus);
    setSavedNotice(`Statut de ${lead.nom_complet} sauvegardé.`);
    setTimeout(() => setSavedNotice(""), 3000);
  };

  const exportCSV = () => {
    const headers = [
      "Date",
      "Nom Complet",
      "WhatsApp",
      "Filiere Interet",
      "Statut Relance",
    ];
    const rows = leads.map((l) => [
      l.telecharge_a || "",
      `"${l.nom_complet}"`,
      `"${l.whatsapp}"`,
      `"${l.filiere_interet || ""}"`,
      `"${l.statut_relance || ""}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encoded = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encoded;
    link.download = `CFPMI_Leads_Brochure_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = leads.filter(
    (l) =>
      l.nom_complet.toLowerCase().includes(search.toLowerCase()) ||
      l.whatsapp.includes(search) ||
      (l.filiere_interet || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Prospects & Leads Brochure PDF ({leads.length})
          </h2>
          <p className="text-xs text-slate-500">
            Visiteurs ayant téléchargé la brochure. Les statuts de relance sont sauvegardés automatiquement.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={loadLeads}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Actualiser</span>
          </button>

          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exporter Leads CSV</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-3 rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher un prospect par nom ou numéro WhatsApp..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-cfpmi-marine focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <th className="p-4">Date Téléchargement</th>
                <th className="p-4">Nom Prospect</th>
                <th className="p-4">WhatsApp</th>
                <th className="p-4">Filière d&apos;Intérêt</th>
                <th className="p-4">Statut Relance</th>
                <th className="p-4 text-right">Action Directe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((lead, idx) => {
                const cleanPhone = lead.whatsapp
                  .replace(/\D/g, "")
                  .replace(/^221/, "");
                return (
                  <tr
                    key={lead.id || idx}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="p-4 text-slate-400">
                      {lead.telecharge_a
                        ? new Date(lead.telecharge_a).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Récemment"}
                    </td>
                    <td className="p-4 font-bold text-slate-900">
                      {lead.nom_complet}
                    </td>
                    <td className="p-4 font-semibold text-emerald-700">
                      {lead.whatsapp}
                    </td>
                    <td className="p-4 font-medium text-slate-800">
                      {lead.filiere_interet || "Toutes filières"}
                    </td>
                    <td className="p-4">
                      <select
                        value={lead.statut_relance || "a_relancer"}
                        onChange={(e) =>
                          handleStatusChange(
                            lead,
                            e.target.value as
                              | "a_relancer"
                              | "contacte"
                              | "inscrit"
                              | "abandon"
                          )
                        }
                        className={`text-xs font-bold rounded-lg px-2.5 py-1.5 border cursor-pointer focus:outline-none ${
                          lead.statut_relance === "inscrit"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : lead.statut_relance === "contacte"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : lead.statut_relance === "abandon"
                            ? "bg-slate-100 text-slate-500 border-slate-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        <option value="a_relancer">À relancer</option>
                        <option value="contacte">Contacté</option>
                        <option value="inscrit">Converti (Inscrit)</option>
                        <option value="abandon">Sans suite</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <a
                        href={`https://wa.me/221${cleanPhone}?text=${encodeURIComponent(
                          `Bonjour ${lead.nom_complet}, suite au téléchargement de notre brochure CFPMI Sénégal (${lead.filiere_interet}), avez-vous des questions sur la rentrée du 17 novembre 2026 ?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-xl shadow-xs transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Relancer WhatsApp</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
