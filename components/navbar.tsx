"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";

function NavbarContent() {
  const router = useRouter();
  const pathname = usePathname();
  const [role, setRole] = useState<"guest" | "customer" | "admin">("guest");

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        setRole("guest");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      setRole(profile?.role === "admin" ? "admin" : "customer");
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      checkSession();
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setRole("guest");
    router.push("/");
    router.refresh();
  };

  const brandHref =
    role === "admin" ? "/admin" : role === "customer" ? "/tienda" : "/";

  return (
    <header className="sticky top-0 z-50 px-3 pt-4 sm:px-6 sm:pt-6">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 rounded-[28px] border border-[#2A2A2A] bg-[#141414]/90 px-4 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-6">
        <Link
          href={brandHref}
          className="whitespace-nowrap text-base font-extrabold tracking-tight text-white sm:text-xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          caps-club
        </Link>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-1 sm:gap-2"
        >
          {role !== "admin" && (
            <Link
              href="/tienda"
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white sm:px-3.5 sm:text-sm"
            >
              Catálogo
            </Link>
          )}

          {role === "guest" && (
            <Link
              href="/#como-funciona"
              className="hidden rounded-lg px-3.5 py-1.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white sm:inline-flex"
            >
              Cómo funciona
            </Link>
          )}

          {role === "customer" && (
            <Link
              href="/mis-pedidos"
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white sm:px-3.5 sm:text-sm"
            >
              Mis pedidos
            </Link>
          )}

          {role === "admin" && (
            <Link
              href="/admin"
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-white/[0.06] sm:px-3.5 sm:text-sm"
            >
              Panel Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center">
          {role === "guest" ? (
            <Link
              href="/login"
              className="whitespace-nowrap rounded-[28px] bg-[#F4F4F0] px-4 py-1.5 text-xs font-semibold text-[#080808] transition-all duration-150 hover:bg-white active:scale-[0.97] sm:px-5 sm:py-2 sm:text-sm"
            >
              Iniciar sesión
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              className="inline-flex items-center gap-1.5 rounded-[28px] border border-[#2A2A2A] px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white sm:px-4 sm:py-2 sm:text-sm"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Salir</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}