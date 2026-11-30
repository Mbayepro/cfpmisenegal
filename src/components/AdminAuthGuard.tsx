"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminNav from "@/components/AdminNav";

export default function AdminAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checked, setChecked] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setAuthorized(true);
      setChecked(true);
      return;
    }

    const raw = localStorage.getItem("cfpmi_admin_auth");
    if (!raw) {
      setAuthorized(false);
      setChecked(true);
      router.replace("/admin/login");
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.email) {
        setAuthorized(true);
      } else {
        router.replace("/admin/login");
      }
    } catch {
      router.replace("/admin/login");
    } finally {
      setChecked(true);
    }
  }, [pathname, isLoginPage, router]);

  if (!checked) {
    return (
      <div className="min-h-screen bg-[#080E21] flex items-center justify-center text-slate-300 text-xs font-bold">
        Vérification de la session sécurisée...
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!authorized) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-900">
      <AdminNav />
      <div className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-sm font-bold text-slate-800">
              Système de Gestion CFPMI Sénégal
            </h1>
            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              Mode Démonstration Direction (Aucune collecte publique active)
            </span>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Session Verrouillée • Dakar, Hamo 6
          </div>
        </header>

        <main className="p-6 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
