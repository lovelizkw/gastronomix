import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { FormEvent, useState } from "react";
import { SiteNav } from "@/components/site-nav";
import { BadgeStamp, PageDecor } from "@/components/page-decor";
import { authClient } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/register")({ component: RegisterPage });

function RegisterPage() {
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (isPending) return <main className="min-h-svh bg-sage" />;
  if (user) return <Navigate to="/preferences" />;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const { error: err } = await authClient.signUp.email({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    });
    setBusy(false);
    if (err) {
      setError(err.message || "Не получилось создать аккаунт");
      return;
    }
    await navigate({ to: "/preferences" });
  }

  return (
    <main className="relative min-h-svh overflow-hidden bg-cream">
      <PageDecor />
      <SiteNav />
      <div className="relative mx-auto grid min-h-svh max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-2 md:px-10">
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs font-medium text-muted shadow-sm">
            <span className="size-2 rounded-full bg-blush-deep" />
            Первый шаг
          </span>
          <h1 className="mt-4 font-display text-6xl font-light leading-[0.85] tracking-tight text-ink md:text-7xl">
            РЕГИСТРАЦИЯ
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted">
            Создайте аккаунт, чтобы вести холодильник, собирать любимые рецепты
            и готовить из того, что уже есть дома.
          </p>
          <div className="gx-float-slow mt-10 hidden md:block">
            <BadgeStamp />
          </div>
        </div>
        <form onSubmit={onSubmit} className="relative rounded-2xl bg-paper p-6 shadow-xl md:p-8">
          <Field name="name" label="Имя" type="text" placeholder="Елизавета" />
          <Field name="email" label="Email" type="email" placeholder="you@mail.ru" />
          <Field
            name="password"
            label="Пароль"
            type="password"
            placeholder="минимум 8 символов"
          />
          {error ? <p className="mt-2 text-sm text-blush-deep">{error}</p> : null}
          <button
            type="submit"
            disabled={busy}
            className="mt-6 min-h-12 w-full rounded-full bg-ink text-cream transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {busy ? "Создаём…" : "Создать аккаунт"}
          </button>
          <p className="mt-4 text-center text-sm text-muted">
            Уже есть аккаунт?{" "}
            <Link to="/login" className="text-ink underline">
              Войти
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

function Field({
  name,
  label,
  type,
  placeholder,
}: {
  name: string;
  label: string;
  type: string;
  placeholder: string;
}) {
  return (
    <label className="mb-4 block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required
        minLength={type === "password" ? 8 : undefined}
        placeholder={placeholder}
        className="min-h-12 w-full rounded-full border border-line bg-cream px-4 text-base text-ink outline-none ring-sage-deep/30 focus:ring-2"
      />
    </label>
  );
}
