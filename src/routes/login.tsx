import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { FormEvent, useState } from "react";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { SiteNav } from "@/components/site-nav";
import { BadgeStamp, PageDecor } from "@/components/page-decor";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const { user, isPending } = useCurrentUserState();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (isPending) {
    return <main className="min-h-svh bg-cream" />;
  }
  if (user) {
    return <Navigate to="/kitchen" />;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const { error: err } = await authClient.signIn.email({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
    setBusy(false);
    if (err) {
      setError(err.message || "Неверный email или пароль");
      return;
    }
    await navigate({ to: "/kitchen" });
  }

  return (
    <main className="relative min-h-svh overflow-hidden bg-cream">
      <PageDecor />
      <SiteNav />
      <div className="relative mx-auto grid min-h-svh max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-2 md:px-10">
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs font-medium text-muted shadow-sm">
            <span className="size-2 rounded-full bg-sage-deep" />
            С возвращением
          </span>
          <h1 className="mt-4 font-display text-6xl font-light leading-[0.85] tracking-tight text-ink md:text-7xl">
            ВХОД
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
            Войдите, чтобы открыть холодильник, каталог 100 рецептов и свои блюда.
          </p>
          <div className="gx-float-slow mt-10 hidden md:block">
            <BadgeStamp />
          </div>
        </div>
        <div className="relative rounded-2xl bg-paper p-6 shadow-xl md:p-8">
          {authEnabled ? (
            <div className="mb-6 grid gap-2">
              {GROK_PROVIDERS.map((p) => (
                <button
                  key={p.providerId}
                  type="button"
                  onClick={() => signIn(p.providerId, { callbackURL: "/kitchen" })}
                  className="min-h-12 w-full rounded-full border border-line bg-cream font-medium transition-transform hover:scale-[1.02]"
                >
                  Войти через {p.label}
                </button>
              ))}
            </div>
          ) : (
            <p className="mb-4 text-sm text-muted">Вход отключён.</p>
          )}
          <form onSubmit={onSubmit}>
            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-medium">Email</span>
              <input
                name="email"
                type="email"
                required
                className="min-h-12 w-full rounded-full border border-line bg-cream px-4 text-base outline-none ring-sage-deep/30 focus:ring-2"
              />
            </label>
            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-medium">Пароль</span>
              <input
                name="password"
                type="password"
                required
                className="min-h-12 w-full rounded-full border border-line bg-cream px-4 text-base outline-none ring-sage-deep/30 focus:ring-2"
              />
            </label>
            {error ? <p className="mt-2 text-sm text-blush-deep">{error}</p> : null}
            <button
              type="submit"
              disabled={busy}
              className="mt-6 min-h-12 w-full rounded-full bg-ink text-cream transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {busy ? "Входим…" : "Войти"}
            </button>
          </form>
          <p className="mt-4 text-center text-sm text-muted">
            Нет аккаунта?{" "}
            <Link to="/register" className="text-ink underline">
              Регистрация
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
