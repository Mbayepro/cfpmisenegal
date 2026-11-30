"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  MessageSquare,
  RefreshCw,
  Plus,
} from "lucide-react";
import { InscriptionDossier, LeadBrochure } from "@/lib/types";
import {
  getInscriptions,
  getLeadsBrochure,
  updateInscriptionStatus,
} from "@/lib/supabase";

export default function AdminDashboardPage() {
  const [inscriptions, setInscriptions] = useState<InscriptionDossier[]>([]);
  const [leads, setLeads] = useState<LeadBrochure[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  const loadAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [insData, leadsData] = await Promise.all([
        getInscriptions(),
        getLeadsBrochure(),
      ]);
      setInscriptions(insData);
      setLeads(leadsData);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const total = inscriptions.length;
  const enEtude = inscriptions.filter(
    (i) => i.statut === "en_etude" || i.statut === "recu"
  ).length;
  const acceptes = inscriptions.filter((i) => i.statut === "accepte").length;

  const handleStatusChange = async (
    codeDossier: string,
    newStatus: "recu" | "en_etude" | "accepte" | "refuse"
  ) => {
    setInscriptions((prev) =>
      prev.map((item) =>
        item.code_dossier === codeDossier ? { ...item, statut: newStatus } : item
      )
    );
    await updateInscriptionStatus(codeDossier, newStatus);
    setSavedNotice(`Statut du dossier ${codeDossier} enregistré (${newStatus.toUpperCase()})`);
    setTimeout(() => setSavedNotice(""), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-cfpmi-marine to-blue-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cfpmi-orange bg-white/10 px-3 py-1 rounded-full">
            Tableau de Bord Administratif
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Session Rentrée : Lundi 17 Novembre 2026
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 mt-1">
            Toutes les inscriptions et modifications sont sauvegardées en temps réel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={loadAll}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-white/20 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Actualiser</span>
          </button>

          <Link
            href="/admin/inscriptions"
            className="inline-flex items-center gap-2 bg-cfpmi-orange hover:bg-orange-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Gérer / Ajouter un dossier</span>
          </Link>
        </div>
      </div>

      {savedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-3 rounded-2xl flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              Total Inscriptions
            </span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {total}
            </div>
            <span className="text-[11px] text-slate-400">
              Dossiers enregistrés
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-cfpmi-marine rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              En Étude / Reçus
            </span>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">
              {enEtude}
            </div>
            <span className="text-[11px] text-slate-400">
              À traiter par le secrétariat
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              Dossiers Acceptés
            </span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
              {acceptes}
            </div>
            <span className="text-[11px] text-slate-400">
              Candidats validés
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500 font-semibold uppercase">
              Leads Brochure
            </span>
            <div className="text-2xl font-extrabold text-cfpmi-orange mt-1">
              {leads.length}
            </div>
            <span className="text-[11px] text-slate-400">
              Téléchargements PDF
            </span>
          </div>
          <div className="p-3 bg-orange-50 text-cfpmi-orange rounded-2xl">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Inscriptions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Dernières Candidatures Enregistrées
            </h3>
            <p className="text-xs text-slate-500">
              Modifiez le statut d&apos;un candidat : le changement reste sauvegardé même après actualisation.
            </p>
          </div>

          <Link
            href="/admin/inscriptions"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cfpmi-marine hover:underline"
          >
            <span>Voir toutes les inscriptions ({inscriptions.length})</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <th className="p-4">Code Dossier</th>
                <th className="p-4">Candidat</th>
                <th className="p-4">Filière</th>
                <th className="p-4">Créneau</th>
                <th className="p-4">Téléphone / WhatsApp</th>
                <th className="p-4">Statut (Sauvegarde Auto)</th>
                <th className="p-4 text-right">Action Rapide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {inscriptions.slice(0, 8).map((ins) => {
                const code = ins.code_dossier || "CFPMI-TEMP";
                return (
                  <tr
                    key={code}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="p-4 font-mono font-bold text-cfpmi-marine">
                      {code}
                    </td>
                    <td className="p-4 font-semibold text-slate-900">
                      {ins.prenom} {ins.nom}
                    </td>
                    <td className="p-4 font-medium">{ins.filiere_nom}</td>
                    <td className="p-4 uppercase text-[10px] font-bold text-slate-600">
                      {ins.creneau}
                    </td>
                    <td className="p-4">
                      <a
                        href={`https://wa.me/221${(ins.whatsapp || ins.telephone).replace(/\D/g, "").replace(/^221/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-700 font-bold hover:underline inline-flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{ins.whatsapp || ins.telephone}</span>
                      </a>
                    </td>
                    <td className="p-4">
                      <select
                        value={ins.statut || "recu"}
                        onChange={(e) =>
                          handleStatusChange(
                            code,
                            e.target.value as "recu" | "en_etude" | "accepte" | "refuse"
                          )
                        }
                        className={`text-xs font-bold rounded-lg px-2.5 py-1.5 border cursor-pointer focus:outline-none ${
                          ins.statut === "accepte"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : ins.statut === "refuse"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : ins.statut === "en_etude"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        <option value="recu">Reçu</option>
                        <option value="en_etude">En étude</option>
                        <option value="accepte">Accepté</option>
                        <option value="refuse">Refusé</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <a
                        href={`https://wa.me/221${(ins.whatsapp || ins.telephone).replace(/\D/g, "").replace(/^221/, "")}?text=${encodeURIComponent(
                          `Bonjour ${ins.prenom}, le secrétariat du CFPMI Sénégal vous contacte au sujet de votre dossier d'inscription ${code} en ${ins.filiere_nom}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200"
                      >
                        Relancer WhatsApp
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
