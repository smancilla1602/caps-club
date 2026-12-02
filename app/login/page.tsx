"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, UserCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/tienda";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");

    if (mode === "register") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push(redirectTo);
        router.refresh();
      } else {
        setInfoMsg(
          "Cuenta creada. Revisa tu correo para confirmarla o inicia sesión."
        );
        setMode("login");
      }
      setLoading(false);
      return;
    }

    // Modo Login
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setErrorMsg("Correo o contraseña incorrectos.");
      setLoading(false);
      return;
    }

    // Revisar si el usuario es admin o cliente
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role === "admin" && !searchParams.get("redirect")) {
      router.push("/admin");
    } else {
      router.push(redirectTo);
    }
    router.refresh();
  };

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-[440px] flex-col justify-center px-4 py-12">
      <div className="rounded-[28px] border border-[#2A2A2A] bg-[#141414] p-6 sm:p-8">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#2A2A2A] bg-[#080808] text-[#F4F4F0]">
          <UserCheck className="h-4 w-4" />
        </div>

        <p
          className="mt-4 text-base italic text-zinc-400"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {mode === "login" ? "Bienvenido de vuelta" : "Únete al club"}
        </p>
        <h1
          className="mt-1 text-2xl font-extrabold text-[#F4F4F0] sm:text-3xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {mode === "login" ? "iniciar sesión" : "crear cuenta"}
        </h1>

        {/* Switch Iniciar sesión / Crear cuenta */}
        <div className="mt-5 grid grid-cols-2 rounded-full border border-[#2A2A2A] bg-[#080808] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg("");
            }}
            className={`rounded-full py-1.5 text-xs font-semibold transition-colors ${
              mode === "login"
                ? "bg-[#F4F4F0] text-[#080808]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Ya tengo cuenta
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg("");
            }}
            className={`rounded-full py-1.5 text-xs font-semibold transition-colors ${
              mode === "register"
                ? "bg-[#F4F4F0] text-[#080808]"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-zinc-400">
                Nombre completo
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Carlos Mendoza"
                className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="mt-1.5 w-full rounded-2xl border border-[#2A2A2A] bg-[#080808] px-4 py-3 text-sm text-[#F4F4F0] placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {errorMsg}
            </p>
          )}
          {infoMsg && (
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {infoMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-[28px] bg-[#F4F4F0] py-3.5 text-sm font-bold text-[#080808] transition-all hover:bg-white disabled:opacity-50"
          >
            {loading
              ? "Procesando..."
              : mode === "login"
              ? "Entrar"
              : "Crear cuenta y continuar"}
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-zinc-400">Cargando...</div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}