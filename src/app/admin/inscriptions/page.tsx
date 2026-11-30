"use client";

import React, { useState, useEffect, useCallback } from "react";
import { InscriptionDossier } from "@/lib/types";
import {
  getInscriptions,
  submitInscription,
  updateInscriptionStatus,
  deleteInscription,
  getFilieres,
} from "@/lib/supabase";
import {
  Search,
  Filter,
  Download,
  MessageSquare,
  Eye,
  X,
  CheckCircle2,
  Plus,
  Trash2,
  RefreshCw,
} from "lucide-react";

export default function AdminInscriptionsPage() {
  const [inscriptions, setInscriptions] = useState<InscriptionDossier[]>([]);
  const [filiereTitles, setFiliereTitles] = useState<string[]>([
    "Froid et Climatisation (Accélérée 6 mois)",
    "BT Froid et Climatisation (Post-BFEM)",
    "Électricité Bâtiment et Industrielle",
    "Plomberie Sanitaire & Moderne",
    "Soudure Métallique & Chaudronnerie",
  ]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedDossier, setSelectedDossier] =
    useState<InscriptionDossier | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [savedBanner, setSavedBanner] = useState("");

  // New dossier form state for manual registration in front of Director
  const [newCandidat, setNewCandidat] = useState({
    prenom: "",
    nom: "",
    telephone: "",
    filiere_nom: "Froid et Climatisation (Accélérée 6 mois)",
    creneau: "jour" as "jour" | "soir" | "weekend",
    niveau_etude: "Niveau Moyen / BFEM",
  });

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [data, filieres] = await Promise.all([
        getInscriptions(),
        getFilieres(),
      ]);
      setInscriptions(data);
      if (filieres.length > 0) {
        setFiliereTitles(filieres.map((f) => f.titre));
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showToast = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(""), 3500);
  };

  const handleStatusChange = async (
    codeDossier: string,
    newStatus: "recu" | "en_etude" | "accepte" | "refuse"
  ) => {
    setInscriptions((prev) =>
      prev.map((item) =>
        item.code_dossier === codeDossier ? { ...item, statut: newStatus } : item
      )
    );
    if (selectedDossier && selectedDossier.code_dossier === codeDossier) {
      setSelectedDossier({ ...selectedDossier, statut: newStatus });
    }
    await updateInscriptionStatus(codeDossier, newStatus);
    showToast(`Statut du dossier ${codeDossier} sauvegardé (${newStatus.toUpperCase()})`);
  };

  const handleDelete = async (codeDossier: string) => {
    if (!confirm(`Supprimer définitivement le dossier ${codeDossier} ?`)) return;
    setInscriptions((prev) =>
      prev.filter((item) => item.code_dossier !== codeDossier)
    );
    if (selectedDossier?.code_dossier === codeDossier) {
      setSelectedDossier(null);
    }
    await deleteInscription(codeDossier);
    showToast(`Dossier ${codeDossier} supprimé.`);
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCandidat.prenom.trim() || !newCandidat.nom.trim() || !newCandidat.telephone.trim()) {
      return;
    }
    const res = await submitInscription({
      filiere_nom: newCandidat.filiere_nom,
      session_souhaitee: "Rentrée Lundi 17 Novembre 2026",
      creneau: newCandidat.creneau,
      nom: newCandidat.nom,
      prenom: newCandidat.prenom,
      telephone: newCandidat.telephone,
      whatsapp: newCandidat.telephone,
      sexe: "M",
      adresse: "Dakar",
      ville: "Dakar",
      niveau_etude: newCandidat.niveau_etude,
      statut: "recu",
    });

    if (res.success) {
      setIsAddModalOpen(false);
      setNewCandidat({
        prenom: "",
        nom: "",
        telephone: "",
        filiere_nom: filiereTitles[0] || "Froid et Climatisation (Accélérée 6 mois)",
        creneau: "jour",
        niveau_etude: "Niveau Moyen / BFEM",
      });
      await loadData();
      showToast(`Nouveau dossier ${res.codeDossier} enregistré avec succès !`);
    }
  };

  const exportCSV = () => {
    const headers = [
      "Code Dossier",
      "Date Inscription",
      "Nom",
      "Prenom",
      "Telephone",
      "WhatsApp",
      "Filiere",
      "Creneau",
      "Niveau Etude",
      "Statut",
    ];

    const rows = inscriptions.map((i) => [
      i.code_dossier || "",
      i.created_at || "",
      `"${i.nom}"`,
      `"${i.prenom}"`,
      `"${i.telephone}"`,
      `"${i.whatsapp}"`,
      `"${i.filiere_nom}"`,
      `"${i.creneau}"`,
      `"${i.niveau_etude}"`,
      `"${i.statut}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `CFPMI_Inscriptions_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = inscriptions.filter((item) => {
    const matchSearch =
      item.nom.toLowerCase().includes(search.toLowerCase()) ||
      item.prenom.toLowerCase().includes(search.toLowerCase()) ||
      item.filiere_nom.toLowerCase().includes(search.toLowerCase()) ||
      (item.code_dossier || "").toLowerCase().includes(search.toLowerCase()) ||
      item.telephone.includes(search);

    const matchStatus =
      statusFilter === "all" || item.statut === statusFilter;

    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Gestion des Inscriptions ({inscriptions.length})
          </h2>
          <p className="text-xs text-slate-500">
            Les dossiers reçus en ligne ou ajoutés par le secrétariat sont conservés en permanence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Actualiser</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 bg-cfpmi-orange hover:bg-orange-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un Candidat</span>
          </button>

          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exporter Excel (CSV)</span>
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-4 py-3 rounded-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par nom, code dossier, filière ou téléphone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-cfpmi-marine focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-cfpmi-marine focus:outline-none"
          >
            <option value="all">Tous les statuts ({inscriptions.length})</option>
            <option value="recu">Reçus</option>
            <option value="en_etude">En étude</option>
            <option value="accepte">Acceptés</option>
            <option value="refuse">Refusés</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <th className="p-4">Code Dossier</th>
                <th className="p-4">Date</th>
                <th className="p-4">Candidat</th>
                <th className="p-4">Filière & Créneau</th>
                <th className="p-4">WhatsApp</th>
                <th className="p-4">Statut</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((item) => {
                const code = item.code_dossier || "CFPMI-TEMP";
                const cleanPhone = (item.whatsapp || item.telephone)
                  .replace(/\D/g, "")
                  .replace(/^221/, "");

                return (
                  <tr
                    key={code}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="p-4 font-mono font-bold text-cfpmi-marine">
                      {code}
                    </td>
                    <td className="p-4 text-slate-400">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Aujourd'hui"}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-900">
                        {item.prenom} {item.nom}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.niveau_etude}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">
                        {item.filiere_nom}
                      </div>
                      <span className="inline-block mt-0.5 text-[10px] uppercase font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        Créneau : {item.creneau}
                      </span>
                    </td>
                    <td className="p-4">
                      <a
                        href={`https://wa.me/221${cleanPhone}?text=${encodeURIComponent(
                          `Bonjour ${item.prenom}, votre dossier ${code} pour la filière ${item.filiere_nom} au CFPMI Sénégal a bien été pris en compte.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{item.whatsapp || item.telephone}</span>
                      </a>
                    </td>
                    <td className="p-4">
                      <select
                        value={item.statut || "recu"}
                        onChange={(e) =>
                          handleStatusChange(
                            code,
                            e.target.value as
                              | "recu"
                              | "en_etude"
                              | "accepte"
                              | "refuse"
                          )
                        }
                        className={`text-xs font-bold rounded-lg px-2.5 py-1.5 border cursor-pointer focus:outline-none ${
                          item.statut === "accepte"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : item.statut === "refuse"
                            ? "bg-red-50 text-red-700 border-red-200"
                            : item.statut === "en_etude"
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
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setSelectedDossier(item)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-cfpmi-marine bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Fiche</span>
                        </button>
                        <button
                          onClick={() => handleDelete(code)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer ce dossier"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Manual Candidat Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Inscrire un Candidat au Secrétariat
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddManual} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCandidat.prenom}
                    onChange={(e) =>
                      setNewCandidat({ ...newCandidat, prenom: e.target.value })
                    }
                    placeholder="Ex: Ibrahima"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nom *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCandidat.nom}
                    onChange={(e) =>
                      setNewCandidat({ ...newCandidat, nom: e.target.value })
                    }
                    placeholder="Ex: Ndiaye"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Téléphone / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={newCandidat.telephone}
                  onChange={(e) =>
                    setNewCandidat({ ...newCandidat, telephone: e.target.value })
                  }
                  placeholder="Ex: 77 123 45 67"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Filière *
                </label>
                <select
                  value={newCandidat.filiere_nom}
                  onChange={(e) =>
                    setNewCandidat({
                      ...newCandidat,
                      filiere_nom: e.target.value,
                    })
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-semibold"
                >
                  {filiereTitles.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Créneau
                  </label>
                  <select
                    value={newCandidat.creneau}
                    onChange={(e) =>
                      setNewCandidat({
                        ...newCandidat,
                        creneau: e.target.value as "jour" | "soir" | "weekend",
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  >
                    <option value="jour">Jour</option>
                    <option value="soir">Soir</option>
                    <option value="weekend">Samedi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Niveau d&apos;étude
                  </label>
                  <select
                    value={newCandidat.niveau_etude}
                    onChange={(e) =>
                      setNewCandidat({
                        ...newCandidat,
                        niveau_etude: e.target.value,
                      })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900"
                  >
                    <option value="Niveau Moyen / BFEM">BFEM</option>
                    <option value="Niveau Secondaire / BAC">BAC</option>
                    <option value="CAP / BEP / BT">CAP / BEP / BT</option>
                    <option value="Sans diplôme (Apprentissage)">
                      Apprentissage
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-cfpmi-orange hover:bg-orange-600 shadow"
                >
                  Enregistrer le dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedDossier && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold text-cfpmi-orange bg-orange-50 px-2.5 py-1 rounded-full">
                  Dossier {selectedDossier.code_dossier}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-2">
                  {selectedDossier.prenom} {selectedDossier.nom}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedDossier.filiere_nom} • Créneau :{" "}
                  <strong className="uppercase">{selectedDossier.creneau}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelectedDossier(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block">Téléphone / WhatsApp</span>
                <strong className="text-slate-800 text-sm">
                  {selectedDossier.telephone}
                </strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl">
                <span className="text-slate-400 block">Niveau d&apos;étude</span>
                <strong className="text-slate-800">
                  {selectedDossier.niveau_etude}
                </strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl col-span-2">
                <span className="text-slate-400 block">Session choisie</span>
                <strong className="text-cfpmi-marine">
                  {selectedDossier.session_souhaitee}
                </strong>
              </div>
            </div>

            {/* Status Switcher */}
            <div className="border-t border-slate-100 pt-4">
              <span className="text-xs font-bold text-slate-700 block mb-2">
                Statut du dossier (sauvegarde immédiate) :
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["recu", "en_etude", "accepte", "refuse"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() =>
                        handleStatusChange(
                          selectedDossier.code_dossier || "",
                          st
                        )
                      }
                      className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition-all ${
                        selectedDossier.statut === st
                          ? "bg-cfpmi-marine text-white border-cfpmi-marine shadow-sm"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {st.replace("_", " ")}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Direct WhatsApp Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <a
                href={`https://wa.me/221${(
                  selectedDossier.whatsapp || selectedDossier.telephone
                )
                  .replace(/\D/g, "")
                  .replace(/^221/, "")}?text=${encodeURIComponent(
                  `Bonjour ${selectedDossier.prenom}, nous avons bien étudié votre dossier d'inscription (${selectedDossier.code_dossier}) au CFPMI Sénégal pour la filière ${selectedDossier.filiere_nom}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-3 rounded-xl shadow transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Contacter sur WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
