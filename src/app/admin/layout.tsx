import React from "react";
import AdminAuthGuard from "@/components/AdminAuthGuard";

export const metadata = {
  title: "Administration | CFPMI Sénégal",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminAuthGuard>{children}</AdminAuthGuard>;
}
