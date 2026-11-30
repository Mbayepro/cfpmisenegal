"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Lock, Mail, ShieldCheck, ArrowRight } from "lucide-react";

const VALID_EMAILS = ["admin@cfpmi.sn", "direction@cfpmi.sn", "cfpmidakar@gmail.com"];
const VALID_PASSWORDS = ["CFPMI2026", "cfpmi2026", "Cfpmi2026"];

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@cfpmi.sn");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    try {
      // 1. Check built-in Director / Admin credentials first
      if (
        VALID_EMAILS.includes(cleanEmail) &&
        VALID_PASSWORDS.includes(cleanPass)
      ) {
        localStorage.setItem(
          "cfpmi_admin_auth",
          JSON.stringify({
            email: cleanEmail,
            role: "direction",
            loggedAt: Date.now(),
          })
        );
        router.push("/admin");
        return;
      }

      // 2. Fallback: try Supabase Auth if custom user exists
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPass,
        });
        if (!error) {
          localStorage.setItem(
            "cfpmi_admin_auth",
            JSON.stringify({ email: cleanEmail, loggedAt: Date.now() })
          );
          router.push("/admin");
          return;
        }
      }

      setErrorMsg(
        "Identifiant ou mot de passe incorrect. Accès réservé à la Direction du CFPMI."
      );
    } catch {
      setErrorMsg("Erreur lors de la vérification des identifiants.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080E21] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#121E4A] rounded-3xl p-8 border border-blue-800/80 shadow-2xl space-y-6 text-white">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="relative w-44 h-14 mx-auto bg-white p-2 rounded-2xl shadow-md">
            <Image
              src="/images/logo.png"
              alt="CFPMI Sénégal"
              fill
              className="object-contain p-1"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cfpmi-orange bg-orange-950/80 border border-orange-500/40 px-3.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Accès Sécurisé • Direction CFPMI</span>
          </div>
          <p className="text-xs text-slate-300">
            Veuillez saisir vos identifiants administrateur pour accéder aux dossiers.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-red-950/90 border border-red-500/50 text-red-200 text-xs font-semibold rounded-xl">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-200 uppercase mb-1.5">
              Identifiant / Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-cfpmi-sky absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cfpmi.sn"
                className="w-full pl-10 pr-3 py-3 bg-[#0B1330] border border-blue-800/80 rounded-xl text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cfpmi-sky focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-200 uppercase mb-1.5">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-cfpmi-orange absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3 py-3 bg-[#0B1330] border border-blue-800/80 rounded-xl text-white placeholder:text-slate-500 focus:ring-2 focus:ring-cfpmi-sky focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cfpmi-orange to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-lg shadow-orange-500/30 transition-all text-sm mt-2"
          >
            <span>{loading ? "Vérification..." : "Se Connecter"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center pt-2 border-t border-blue-900/60">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-300 hover:text-cfpmi-sky transition-colors"
          >
            &larr; Retourner au site public
          </Link>
        </div>
      </div>
    </div>
  );
}
