import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import {
  INITIAL_FILIERES,
  INITIAL_TARIFS,
  INITIAL_TEMOIGNAGES,
  INITIAL_ACTUALITES,
  INITIAL_FAQ,
  INITIAL_GALERIE,
} from "./data";
import {
  Filiere,
  TarifItem,
  Temoignage,
  Actualite,
  FAQItem,
  GalerieItem,
  InscriptionDossier,
  LeadBrochure,
  ContactMessage,
} from "./types";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://oocnvoaetfcoqwgmoqdg.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_INhAPNpXFJ1hPMzIG48X2g_F_755HjQ";

const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("your-project") &&
  !supabaseAnonKey.includes("your-anon-key") &&
  supabaseUrl.startsWith("http");

export const supabase = isSupabaseConfigured
  ? createSupabaseClient(supabaseUrl, supabaseAnonKey)
  : null;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const DEMO_INSCRIPTIONS: InscriptionDossier[] = [
  {
    id: "demo-1",
    code_dossier: "DEMO-892401",
    filiere_nom: "Froid et Climatisation (Accélérée 6 mois)",
    session_souhaitee: "Rentrée Lundi 17 Novembre 2026",
    creneau: "jour",
    nom: "Sow (Exemple Démo)",
    prenom: "Abdoulaye",
    telephone: "77 000 00 01",
    whatsapp: "77 000 00 01",
    email: "exemple1@demo.sn",
    sexe: "M",
    adresse: "Guédiawaye Hamo 6",
    ville: "Dakar",
    niveau_etude: "Niveau Moyen / BFEM",
    statut: "en_etude",
    created_at: "2026-11-05T10:30:00.000Z",
  },
  {
    id: "demo-2",
    code_dossier: "DEMO-541289",
    filiere_nom: "Électricité Bâtiment et Industrielle",
    session_souhaitee: "Rentrée Lundi 17 Novembre 2026",
    creneau: "soir",
    nom: "Faye (Exemple Démo)",
    prenom: "Mariama",
    telephone: "76 000 00 02",
    whatsapp: "76 000 00 02",
    email: "exemple2@demo.sn",
    sexe: "F",
    adresse: "Pikine Tally Boumack",
    ville: "Dakar",
    niveau_etude: "Niveau Secondaire / BAC",
    statut: "recu",
    created_at: "2026-11-05T08:15:00.000Z",
  },
  {
    id: "demo-3",
    code_dossier: "DEMO-329871",
    filiere_nom: "Plomberie Sanitaire & Moderne",
    session_souhaitee: "Rentrée Lundi 17 Novembre 2026",
    creneau: "jour",
    nom: "Fall (Exemple Démo)",
    prenom: "Cheikh Tidiane",
    telephone: "78 000 00 03",
    whatsapp: "78 000 00 03",
    email: "exemple3@demo.sn",
    sexe: "M",
    adresse: "Parcelles Assainies U24",
    ville: "Dakar",
    niveau_etude: "CAP / BEP / BT",
    statut: "accepte",
    created_at: "2026-11-04T14:20:00.000Z",
  },
];

export const DEMO_LEADS: LeadBrochure[] = [
  {
    id: "l1",
    nom_complet: "Ousmane Ba",
    whatsapp: "77 555 44 33",
    filiere_interet: "Froid et Climatisation",
    statut_relance: "a_relancer",
    telecharge_a: "2026-11-05T11:00:00.000Z",
  },
  {
    id: "l2",
    nom_complet: "Awa Diatta",
    whatsapp: "76 888 99 00",
    filiere_interet: "Électricité Bâtiment & Industrielle",
    statut_relance: "contacte",
    telecharge_a: "2026-11-04T16:40:00.000Z",
  },
  {
    id: "l3",
    nom_complet: "Modou Gueye",
    whatsapp: "70 123 98 76",
    filiere_interet: "Soudure Métallique",
    statut_relance: "inscrit",
    telecharge_a: "2026-11-03T09:15:00.000Z",
  },
];

// ==========================================
// FILIÈRES / FORMATIONS
// ==========================================
export async function getFilieres(): Promise<Filiere[]> {
  if (typeof window !== "undefined") {
    try {
      const local = localStorage.getItem("cfpmi_admin_filieres");
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      // ignore
    }
  }
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("filieres")
        .select("*")
        .order("ordre", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Filiere[];
      }
    } catch (err) {
      console.warn("Using fallback filieres data:", err);
    }
  }
  return INITIAL_FILIERES;
}

export async function getFiliereBySlug(slug: string): Promise<Filiere | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("filieres")
        .select("*")
        .eq("slug", slug)
        .single();
      if (!error && data) {
        return data as Filiere;
      }
    } catch (err) {
      console.warn("Using fallback filiere for slug:", slug, err);
    }
  }
  return INITIAL_FILIERES.find((f) => f.slug === slug) || null;
}

// ==========================================
// TARIFS
// ==========================================
export async function getTarifs(): Promise<TarifItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("tarifs")
        .select("*")
        .order("ordre", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as TarifItem[];
      }
    } catch (err) {
      console.warn("Using fallback tarifs:", err);
    }
  }
  return INITIAL_TARIFS;
}

// ==========================================
// TÉMOIGNAGES
// ==========================================
export async function getTemoignages(): Promise<Temoignage[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("temoignages")
        .select("*")
        .order("ordre", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Temoignage[];
      }
    } catch (err) {
      console.warn("Using fallback temoignages:", err);
    }
  }
  return INITIAL_TEMOIGNAGES;
}

// ==========================================
// ACTUALITÉS
// ==========================================
export async function getActualites(): Promise<Actualite[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("actualites")
        .select("*")
        .eq("est_publie", true)
        .order("date_publication", { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Actualite[];
      }
    } catch (err) {
      console.warn("Using fallback actualites:", err);
    }
  }
  return INITIAL_ACTUALITES;
}

export async function getActualiteBySlug(slug: string): Promise<Actualite | null> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("actualites")
        .select("*")
        .eq("slug", slug)
        .single();
      if (!error && data) {
        return data as Actualite;
      }
    } catch (err) {
      console.warn("Using fallback actualite for slug:", slug, err);
    }
  }
  return INITIAL_ACTUALITES.find((a) => a.slug === slug) || null;
}

// ==========================================
// FAQ
// ==========================================
export async function getFAQ(): Promise<FAQItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("faq")
        .select("*")
        .order("ordre", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as FAQItem[];
      }
    } catch (err) {
      console.warn("Using fallback FAQ:", err);
    }
  }
  return INITIAL_FAQ;
}

// ==========================================
// GALERIE
// ==========================================
export async function getGalerie(): Promise<GalerieItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("galerie")
        .select("*")
        .order("ordre", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as GalerieItem[];
      }
    } catch (err) {
      console.warn("Using fallback galerie:", err);
    }
  }
  return INITIAL_GALERIE;
}

// ==========================================
// INSCRIPTIONS : LECTURE, AJOUT, MISE À JOUR & SUPPRESSION PERSISTANTES
// ==========================================
function getLocalInscriptions(): InscriptionDossier[] {
  if (typeof window === "undefined") return DEMO_INSCRIPTIONS;
  try {
    const raw = localStorage.getItem("cfpmi_inscriptions_v2");
    if (!raw) {
      localStorage.setItem("cfpmi_inscriptions_v2", JSON.stringify(DEMO_INSCRIPTIONS));
      return DEMO_INSCRIPTIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (e) {
    // ignore
  }
  return DEMO_INSCRIPTIONS;
}

function saveLocalInscriptions(list: InscriptionDossier[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("cfpmi_inscriptions_v2", JSON.stringify(list));
  } catch (e) {
    // ignore
  }
}

export async function getInscriptions(): Promise<InscriptionDossier[]> {
  const localList = getLocalInscriptions();
  const statusOverrides: Record<string, InscriptionDossier["statut"]> =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("cfpmi_status_overrides") || "{}")
      : {};
  const deletedCodes: string[] =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("cfpmi_deleted_codes") || "[]")
      : [];

  let remoteList: InscriptionDossier[] = [];
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("inscriptions")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && Array.isArray(data)) {
        remoteList = data as InscriptionDossier[];
      }
    } catch (err) {
      console.warn("Supabase getInscriptions warning:", err);
    }
  }

  // Merge remoteList + localList by code_dossier without duplicates
  const map = new Map<string, InscriptionDossier>();
  for (const item of [...remoteList, ...localList]) {
    const code = item.code_dossier || item.id || `${item.nom}-${item.telephone}`;
    if (deletedCodes.includes(code)) continue;
    if (!map.has(code)) {
      const finalStatut = statusOverrides[code] || item.statut || "recu";
      map.set(code, { ...item, statut: finalStatut });
    }
  }

  const merged = Array.from(map.values());
  saveLocalInscriptions(merged);
  return merged;
}

export async function submitInscription(dossier: InscriptionDossier) {
  const codeDossier =
    dossier.code_dossier ||
    "CFPMI-" + Math.floor(100000 + Math.random() * 900000);
  const nowIso = new Date().toISOString();

  const localRecord: InscriptionDossier = {
    ...dossier,
    id: dossier.id || "ins-" + Date.now(),
    code_dossier: codeDossier,
    statut: dossier.statut || "recu",
    created_at: dossier.created_at || nowIso,
  };

  // 1. Always persist immediately in localStorage so /admin on this device sees it 100% of the time
  if (typeof window !== "undefined") {
    const existing = getLocalInscriptions();
    const filtered = existing.filter((i) => i.code_dossier !== codeDossier);
    saveLocalInscriptions([localRecord, ...filtered]);
  }

  // 2. Also persist in Supabase database so any device (Director's PC / phone) sees it
  if (supabase) {
    try {
      const dbPayload: Record<string, unknown> = {
        code_dossier: codeDossier,
        filiere_nom: dossier.filiere_nom,
        session_souhaitee:
          dossier.session_souhaitee || "Rentrée Lundi 17 Novembre 2026",
        creneau: dossier.creneau || "jour",
        nom: dossier.nom,
        prenom: dossier.prenom,
        email: dossier.email || null,
        telephone: dossier.telephone,
        whatsapp: dossier.whatsapp || dossier.telephone,
        sexe: dossier.sexe || "M",
        adresse: dossier.adresse || "Dakar",
        ville: dossier.ville || "Dakar",
        niveau_etude: dossier.niveau_etude || "Niveau Moyen / BFEM",
        cni_url: dossier.cni_url || null,
        diplome_url: dossier.diplome_url || null,
        statut: dossier.statut || "recu",
      };

      if (dossier.filiere_id && UUID_REGEX.test(dossier.filiere_id)) {
        dbPayload.filiere_id = dossier.filiere_id;
      }
      if (dossier.date_naissance && /^\d{4}-\d{2}-\d{2}$/.test(dossier.date_naissance)) {
        dbPayload.date_naissance = dossier.date_naissance;
      }

      const { error } = await supabase.from("inscriptions").insert([dbPayload]);
      if (error) {
        console.warn("Supabase insert inscription info:", error.message);
      }
    } catch (err) {
      console.warn("Error inserting to supabase:", err);
    }
  }

  return { success: true, codeDossier, record: localRecord };
}

export async function updateInscriptionStatus(
  codeDossier: string,
  newStatus: "recu" | "en_etude" | "accepte" | "refuse"
) {
  // 1. Persist in localStorage + status overrides
  if (typeof window !== "undefined") {
    try {
      const overrides = JSON.parse(
        localStorage.getItem("cfpmi_status_overrides") || "{}"
      );
      overrides[codeDossier] = newStatus;
      localStorage.setItem("cfpmi_status_overrides", JSON.stringify(overrides));

      const current = getLocalInscriptions();
      const updated = current.map((item) =>
        item.code_dossier === codeDossier ? { ...item, statut: newStatus } : item
      );
      saveLocalInscriptions(updated);
    } catch (e) {
      // ignore
    }
  }

  // 2. Persist in Supabase
  if (supabase) {
    try {
      await supabase
        .from("inscriptions")
        .update({ statut: newStatus })
        .eq("code_dossier", codeDossier);
    } catch (err) {
      console.warn("Supabase update status warning:", err);
    }
  }

  return { success: true };
}

export async function deleteInscription(codeDossier: string) {
  if (typeof window !== "undefined") {
    try {
      const deletedCodes: string[] = JSON.parse(
        localStorage.getItem("cfpmi_deleted_codes") || "[]"
      );
      if (!deletedCodes.includes(codeDossier)) {
        deletedCodes.push(codeDossier);
        localStorage.setItem("cfpmi_deleted_codes", JSON.stringify(deletedCodes));
      }
      const current = getLocalInscriptions();
      saveLocalInscriptions(
        current.filter((item) => item.code_dossier !== codeDossier)
      );
    } catch (e) {
      // ignore
    }
  }

  if (supabase) {
    try {
      await supabase
        .from("inscriptions")
        .delete()
        .eq("code_dossier", codeDossier);
    } catch (err) {
      console.warn("Supabase delete inscription warning:", err);
    }
  }

  return { success: true };
}

// ==========================================
// LEADS BROCHURE : LECTURE, AJOUT & MISE À JOUR PERSISTANTES
// ==========================================
function getLocalLeads(): LeadBrochure[] {
  if (typeof window === "undefined") return DEMO_LEADS;
  try {
    const raw = localStorage.getItem("cfpmi_leads");
    if (!raw) {
      localStorage.setItem("cfpmi_leads", JSON.stringify(DEMO_LEADS));
      return DEMO_LEADS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch (e) {
    // ignore
  }
  return DEMO_LEADS;
}

export async function getLeadsBrochure(): Promise<LeadBrochure[]> {
  const localList = getLocalLeads();
  let remoteList: LeadBrochure[] = [];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("leads_brochure")
        .select("*")
        .order("telecharge_a", { ascending: false });
      if (!error && Array.isArray(data)) {
        remoteList = data as LeadBrochure[];
      }
    } catch (err) {
      console.warn("Supabase getLeadsBrochure warning:", err);
    }
  }

  const map = new Map<string, LeadBrochure>();
  for (const item of [...remoteList, ...localList]) {
    const key = item.id || `${item.nom_complet}-${item.whatsapp}`;
    if (!map.has(key)) {
      map.set(key, item);
    }
  }

  const merged = Array.from(map.values());
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("cfpmi_leads", JSON.stringify(merged));
    } catch (e) {
      // ignore
    }
  }
  return merged;
}

export async function submitLeadBrochure(lead: LeadBrochure) {
  const record: LeadBrochure = {
    ...lead,
    id: lead.id || "lead-" + Date.now(),
    telecharge_a: new Date().toISOString(),
    statut_relance: "a_relancer",
  };

  if (typeof window !== "undefined") {
    try {
      const existing = getLocalLeads();
      localStorage.setItem(
        "cfpmi_leads",
        JSON.stringify([record, ...existing])
      );
    } catch (e) {
      // ignore
    }
  }

  if (supabase) {
    try {
      await supabase.from("leads_brochure").insert([
        {
          nom_complet: lead.nom_complet,
          whatsapp: lead.whatsapp,
          filiere_interet: lead.filiere_interet || null,
          source: lead.source || "site_web",
          statut_relance: "a_relancer",
        },
      ]);
    } catch (err) {
      console.warn("Lead insert warning:", err);
    }
  }

  return { success: true, record };
}

export async function updateLeadStatus(
  leadKey: string,
  newStatus: "a_relancer" | "contacte" | "inscrit" | "abandon"
) {
  if (typeof window !== "undefined") {
    try {
      const current = getLocalLeads();
      const updated = current.map((l) => {
        const key = l.id || `${l.nom_complet}-${l.whatsapp}`;
        return key === leadKey ? { ...l, statut_relance: newStatus } : l;
      });
      localStorage.setItem("cfpmi_leads", JSON.stringify(updated));
    } catch (e) {
      // ignore
    }
  }

  if (supabase && UUID_REGEX.test(leadKey)) {
    try {
      await supabase
        .from("leads_brochure")
        .update({ statut_relance: newStatus })
        .eq("id", leadKey);
    } catch (err) {
      console.warn("Supabase updateLeadStatus warning:", err);
    }
  }

  return { success: true };
}

export async function submitContact(contact: ContactMessage) {
  const record = {
    ...contact,
    created_at: new Date().toISOString(),
    est_traite: false,
  };

  if (typeof window !== "undefined") {
    try {
      const existing = JSON.parse(
        localStorage.getItem("cfpmi_contacts") || "[]"
      );
      existing.unshift(record);
      localStorage.setItem("cfpmi_contacts", JSON.stringify(existing));
    } catch (e) {
      // ignore
    }
  }

  if (supabase) {
    try {
      await supabase.from("contacts").insert([
        {
          nom: contact.nom,
          email: contact.email || null,
          telephone: contact.telephone,
          sujet: contact.sujet,
          message: contact.message,
        },
      ]);
    } catch (err) {
      console.warn("Contact insert warning:", err);
    }
  }

  return { success: true, record };
}
