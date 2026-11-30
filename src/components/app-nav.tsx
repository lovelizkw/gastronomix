import { Link, useRouterState } from "@tanstack/react-router";
import { KitchenUser } from "@/components/site-nav";

const LINKS = [
  { to: "/kitchen", label: "Кухня" },
  { to: "/menu", label: "Меню" },
  { to: "/shopping", label: "Покупки" },
  { to: "/builder", label: "Конструктор" },
  { to: "/grow", label: "ИИ-каталог" },
  { to: "/profile", label: "Профиль" },
] as const;

/**
 * Единая тёмная шапка приложения: одинаковые пункты на всех вкладках,
 * активный раздел подсвечивается. Используется на всех страницах после входа.
 */
export function AppNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="bg-ink px-5 py-4 text-cream">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <Link to="/" className="font-display text-sm tracking-[0.28em] uppercase">
          Gastronomix
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          {LINKS.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`min-h-11 rounded-full px-4 py-2 transition-colors ${
                  active ? "bg-cream text-ink" : "border border-cream/40 text-cream hover:border-cream"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <KitchenUser />
        </nav>
      </div>
    </header>
  );
}
