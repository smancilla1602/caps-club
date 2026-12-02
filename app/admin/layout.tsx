"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  PlusCircle,
  Layers,
  LogOut,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { normalizeOrderStatus } from "@/lib/orderStatus";

function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const verifyAndCount = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        router.replace("/login?redirect=/admin");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (profile?.role !== "admin") {
        router.replace("/tienda");
        return;
      }

      setAuthorized(true);

      const { data: ordersData } = await supabase
        .from("orders")
        .select("status");

      if (ordersData) {
        const count = ordersData.filter(
          (o) => normalizeOrderStatus(o.status) === "pendiente_pago"
        ).length;
        setPendingCount(count);
      }
    };

    verifyAndCount();
  }, [router, pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  const navItems = [
    {
      href: "/admin/finanzas",
      label: "Resumen & Finanzas",
      icon: LayoutDashboard,
    },
    {
      href: "/admin",
      label: "Pedidos",
      icon: ShoppingBag,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      href: "/admin/agregar",
      label: "Agregar Producto",
      icon: PlusCircle,
    },
    {
      href: "/admin/catalogo",
      label: "Catálogo / Stock",
      icon: Layers,
    },
  ];

  return (
    <div className="min-h-screen bg-[#080808] text-[#F4F4F0] lg:flex">
      {!authorized && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808] text-sm text-zinc-400">
          Verificando acceso administrativo...
        </div>
      )}

      {/* BARRA LATERAL (SIDEBAR) */}
      <aside className="flex flex-col justify-between border-b border-[#2A2A2A] bg-[#0E0E0E] p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:p-6">
        <div>
          <div className="flex items-center justify-between lg:block">
            <Link href="/admin" className="block">
              <span
                className="text-xl font-extrabold tracking-[-0.04em] text-[#F4F4F0]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                caps-club
              </span>
              <span className="mt-1 block text-[11px] font-medium uppercase tracking-wider text-amber-300/90">
                Admin · Minatitlán
              </span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2A2A2A] px-3 py-1.5 text-xs text-zinc-400 hover:text-white lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" />
              Salir
            </button>
          </div>

          <nav className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:flex-col lg:gap-1.5 lg:overflow-visible">
            {navItems.map(({ href, label, icon: Icon, badge }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex shrink-0 items-center justify-between gap-2.5 rounded-2xl px-4 py-3 text-left text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-[#F4F4F0] text-[#080808]"
                      : "text-zinc-400 hover:bg-white/[0.05] hover:text-[#F4F4F0]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  {badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active
                          ? "bg-[#080808] text-[#F4F4F0]"
                          : "bg-amber-400 text-[#080808]"
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden border-t border-[#2A2A2A] pt-4 lg:block">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-xs font-semibold text-zinc-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* CONTENIDO DE LA SUBRUTA */}
      <main className="flex-1 px-4 py-8 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-[1040px]">{children}</div>
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080808] text-sm text-zinc-400">
          Cargando panel...
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}