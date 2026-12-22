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
    <header className="bg-ink px-4 py-4 text-cream md:px-5">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Link to="/" className="font-display text-sm tracking-[0.28em] uppercase">
          Gastronomix
        </Link>
        <nav className="no-scrollbar flex items-center gap-2 overflow-x-auto text-sm">
          {LINKS.map((link) => {
            const active = pathname === link.to || pathname.startsWith(`${link.to}/`);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 py-2 transition-transform duration-200 hover:scale-105 ${
                  active
                    ? "bg-cream text-ink"
                    : "text-cream shadow-[inset_0_0_0_1px_rgba(253,246,233,0.4)] hover:shadow-[inset_0_0_0_1px_rgba(253,246,233,0.9)] hover:bg-cream/10"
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
