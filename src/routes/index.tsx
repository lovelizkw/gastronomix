import { createFileRoute, Link } from "@tanstack/react-router";
import { FormEvent, useEffect, useRef, useState } from "react";
import { SiteNav } from "@/components/site-nav";
import { getPreferences, savePreferences } from "@/lib/kitchen-api";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/")({ component: Home });

/** Витрина блюд для карусели (без авторизации). */
const SHOWCASE = [
  { title: "Паста карбонара", image: "/images/recipes/carbonara.jpg", kcal: 430, minutes: 25 },
  { title: "Салат «Цезарь»", image: "/images/recipes/caesar-salad.jpg", kcal: 320, minutes: 20 },
  { title: "Шакшука", image: "/images/recipes/shakshuka.jpg", kcal: 260, minutes: 20 },
  { title: "Крем-брюле", image: "/images/recipes/creme-brulee.jpg", kcal: 380, minutes: 60 },
  { title: "Гаспачо", image: "/images/recipes/gazpacho.jpg", kcal: 120, minutes: 15 },
  { title: "Кесадилья с курицей", image: "/images/recipes/quesadilla.jpg", kcal: 380, minutes: 20 },
  { title: "Тыквенный крем-суп", image: "/images/recipes/pumpkin-soup.jpg", kcal: 150, minutes: 40 },
  { title: "Лазанья с фаршем", image: "/images/recipes/lasagna.jpg", kcal: 320, minutes: 75 },
  { title: "Хачапури по-аджарски", image: "/images/recipes/khachapuri.jpg", kcal: 380, minutes: 60 },
  { title: "Паста с сыром", image: "/images/recipes/pasta-cheese.jpg", kcal: 380, minutes: 20 },
];

const CARD_COLORS = ["bg-blush/70", "bg-sage/70", "bg-lilac/50", "bg-sage-deep/30", "bg-blush/40"];

const MARQUEE = [
  "омлет с зеленью",
  "шашлык",
  "гранола",
  "тирамису",
  "пад-тай",
  "хачапури",
  "борщ",
  "крем-брюле",
  "пад-тай",
  "сырники",
  "том-ям",
  "ризотто",
];

/** Появление блока при попадании в зону видимости. */
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setVisible(true)),
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={`gx-reveal ${visible ? "gx-visible" : ""}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

/** Счётчик с анимацией при появлении. */
function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || started.current) return;
      started.current = true;
      const duration = 1200;
      const step = Math.max(1, Math.round(to / (duration / 30)));
      const timer = window.setInterval(() => {
        setValue((v) => {
          const next = v + step;
          if (next >= to) {
            window.clearInterval(timer);
            return to;
          }
          return next;
        });
      }, 30);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {value.toLocaleString("ru-RU")}
      {suffix}
    </span>
  );
}

function Home() {
  return (
    <main className="bg-cream text-ink">
      <Hero />
      <WaveDivider />
      <Marquee />
      <Stats />
      <Calculator />
      <WaveDivider flip />
      <Showcase />
      <Steps />
      <Invite />
    </main>
  );
}

/** Круглый вращающийся стикер и волна — общие компоненты (page-decor). */
import { BadgeStamp, WaveDivider } from "@/components/page-decor";

/** Герой в стиле Calorai/FatSecret: крупный заголовок + макет телефона. */
function Hero() {
  const { user } = useCurrentUserState();

  return (
    <section className="relative overflow-hidden rounded-b-[3rem] bg-sage-deep/10">
      <SiteNav />
      <div className="pointer-events-none absolute -left-32 top-10 size-[26rem] rounded-[46%_54%_58%_42%/50%_42%_58%_50%] bg-sage/60 gx-drift" />
      <div className="pointer-events-none absolute -right-40 -top-24 size-[30rem] rounded-[54%_46%_40%_60%/46%_58%_42%_54%] bg-blush/70 gx-drift" style={{ animationDelay: "3s" }} />
      {/* Конфетти-крошки в духе CROISSANT LAB */}
      <span className="gx-float pointer-events-none absolute left-[12%] top-[22%] size-3 rounded-full bg-blush-deep/70" />
      <span className="gx-float pointer-events-none absolute left-[42%] top-[14%] size-2 rounded-full bg-lilac-deep/60" style={{ animationDelay: "1.2s" }} />
      <span className="gx-float pointer-events-none absolute right-[30%] bottom-[26%] size-2.5 rounded-full bg-sage-deep/50" style={{ animationDelay: "2s" }} />
      <span className="gx-float pointer-events-none absolute left-[24%] bottom-[30%] size-2 rounded-full bg-lilac/80" style={{ animationDelay: "2.8s" }} />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 pt-28 md:grid-cols-2 md:px-10">
        <div>
          <span className="gx-rise inline-flex items-center gap-2 rounded-full bg-paper px-4 py-2 text-xs font-medium text-muted shadow-sm">
            <span className="size-2 rounded-full bg-sage-deep" />
            Цифровой холодильник с шеф-ИИ
          </span>
          <h1 className="gx-rise mt-6 font-display text-5xl font-light leading-[0.9] tracking-tight text-ink sm:text-6xl md:text-7xl">
            Считает
            <span className="text-sage-deep"> калории.</span>
            <br />
            Подбирает
            <span className="text-blush-deep"> рецепты.</span>
            <br />
            Знает ваш
            <span className="text-lilac-deep"> холодильник</span>
          </h1>
          <p className="gx-rise-2 mt-6 max-w-md text-sm leading-relaxed text-muted md:text-base">
            Запишите, что есть дома — Gastronomix подберёт блюда из 100 рецептов,
            посчитает КБЖУ, соберёт меню на неделю и список покупок. А шеф-ИИ
            подскажет, чем заменить сметану.
          </p>
          <div className="gx-rise-3 mt-8">
            {user ? (
              <>
                <Link
                  to="/kitchen"
                  className="inline-flex min-h-14 items-center rounded-full bg-ink px-12 text-lg font-medium text-cream transition-transform hover:scale-[1.05]"
                >
                  Открыть кухню
                </Link>
                <p className="mt-4 text-xs text-muted">
                  Продолжить с того же места —{" "}
                  <Link to="/menu" className="underline">
                    меню на неделю
                  </Link>{" "}
                  уже ждёт
                </p>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex min-h-14 items-center rounded-full bg-ink px-12 text-lg font-medium text-cream transition-transform hover:scale-[1.05]"
                >
                  Попробовать
                </Link>
                <p className="mt-4 text-xs text-muted">
                  Уже есть аккаунт?{" "}
                  <Link to="/login" className="underline">
                    Войти
                  </Link>
                </p>
              </>
            )}
          </div>
          <p className="gx-rise-3 mt-5 flex items-center gap-2 text-xs text-muted">
            <span className="size-2 rounded-full bg-sage-deep" />
            Данные хранятся только в вашем аккаунте
          </p>
        </div>

        {/* Макет телефона с экраном приложения */}
        <div className="relative flex justify-center md:justify-end">
          <div className="gx-float relative w-[290px] rounded-[2.2rem] bg-ink p-3 shadow-2xl md:w-[320px]">
            <div className="rounded-[1.7rem] bg-cream p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-xs tracking-[0.25em] text-ink">GASTRONOMIX</p>
                <span className="size-2 rounded-full bg-sage-deep" />
              </div>
              <div className="mt-4 flex items-center gap-4 rounded-2xl bg-paper p-4">
                <div
                  className="gx-ring relative flex size-20 items-center justify-center rounded-full"
                  style={{ "--p": 62 } as React.CSSProperties}
                >
                  <div className="flex size-16 flex-col items-center justify-center rounded-full bg-cream">
                    <span className="text-[10px] text-muted">сегодня</span>
                    <span className="font-display text-lg leading-none text-ink">1 240</span>
                    <span className="text-[9px] text-muted">ккал</span>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-xs text-muted">норма 2 000 ккал</p>
                  <p className="mt-1 text-xs font-medium text-ink">Белки 92 г</p>
                  <p className="text-xs font-medium text-ink">Жиры 41 г</p>
                  <p className="text-xs font-medium text-ink">Углеводы 130 г</p>
                </div>
              </div>
              {[
                { t: "Омлет с зеленью", k: 240, m: "12 мин" },
                { t: "Салат «Цезарь»", k: 320, m: "20 мин" },
                { t: "Курица с рисом", k: 420, m: "45 мин" },
              ].map((meal) => (
                <div
                  key={meal.t}
                  className="mt-2 flex items-center justify-between rounded-xl bg-paper p-3 text-left"
                >
                  <div>
                    <p className="text-xs font-medium text-ink">{meal.t}</p>
                    <p className="text-[10px] text-muted">{meal.k} ккал · {meal.m}</p>
                  </div>
                  <span className="rounded-full bg-sage/50 px-2 py-1 text-[10px]">+ съел</span>
                </div>
              ))}
            </div>
          </div>
          <img
            src="/images/recipes/caesar-salad.jpg"
            alt=""
            aria-hidden
            className="gx-float-slow pointer-events-none absolute -left-4 bottom-6 hidden size-20 rounded-full object-cover shadow-lg md:block"
          />
          <span className="gx-wiggle absolute right-0 top-2 hidden rounded-full bg-blush px-4 py-2 text-xs font-semibold text-ink shadow-md md:block">
            формулы Миффлина
          </span>
          {/* Вращающийся стикер (деталь CROISSANT LAB) */}
          <div className="gx-float-slow pointer-events-none absolute -left-6 -top-6 hidden lg:block">
            <BadgeStamp />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Бегущая строка (референс кофейного лендинга). */
function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div className="overflow-hidden border-y border-line bg-paper py-4">
      <div className="gx-marquee flex w-max gap-8">
        {items.map((word, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap font-serif text-xl text-muted">
            {word}
            <span className="size-2 rounded-full bg-sage" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Цифры проекта (в духе FatSecret): счётчики при скролле. */
function Stats() {
  return (
    <section className="bg-cream px-5 py-20 md:px-12 md:py-24">
      <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-4">
        {[
          { value: 100, suffix: "", label: "рецептов в каталоге", sub: "с фото и пошаговой готовкой" },
          { value: 7, suffix: "", label: "кухонь мира", sub: "от русской до мексиканской" },
          { value: 6, suffix: "", label: "категорий питания", sub: "завтрак, обед, ужин и другие" },
          { value: 100, suffix: "%", label: "ваших данных", sub: "всё хранится в вашем аккаунте" },
        ].map((s, i) => (
          <Reveal key={s.label} delay={i * 0.1}>
            <div className="gx-card-hover h-full rounded-xl bg-paper p-6 text-center shadow-sm">
              <p className="font-display text-5xl font-light text-sage-deep">
                <CountUp to={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-sm font-medium text-ink">{s.label}</p>
              <p className="mt-1 text-xs text-muted">{s.sub}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** Интерактивный калькулятор нормы калорий — по мотивам онбординга Calorai. */
function Calculator() {
  const { user } = useCurrentUserState();
  const [gender, setGender] = useState<"male" | "female">("female");
  const [age, setAge] = useState("25");
  const [height, setHeight] = useState("170");
  const [weight, setWeight] = useState("60");
  const [activity, setActivity] = useState("1.375");
  const [goal, setGoal] = useState<"keep" | "lose" | "gain">("keep");
  const [saved, setSaved] = useState(false);

  const result = (() => {
    const a = Number(age), h = Number(height), w = Number(weight);
    if (![a, h, w].every(Number.isFinite) || a <= 0 || h <= 0 || w <= 0) return null;
    const bmr = gender === "male"
      ? 10 * w + 6.25 * h - 5 * a + 5
      : 10 * w + 6.25 * h - 5 * a - 161;
    const tdee = bmr * Number(activity);
    const kcal = Math.round(goal === "lose" ? tdee * 0.85 : goal === "gain" ? tdee * 1.1 : tdee);
    return {
      kcal,
      b: Math.round((kcal * 0.3) / 4),
      j: Math.round((kcal * 0.3) / 9),
      u: Math.round((kcal * 0.4) / 4),
    };
  })();

  async function onSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!result || !user) return;
    const prefs = await getPreferences();
    await savePreferences({
      data: { ...prefs, dailyKcal: result.kcal },
    });
    setSaved(true);
  }

  return (
    <section className="bg-sage-deep/10 px-5 py-20 md:px-12 md:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="text-center font-display text-4xl font-light leading-tight text-ink md:text-6xl">
            Узнайте свою{" "}
            <span className="text-sage-deep">норму калорий</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-sm leading-relaxed text-muted">
            Формула Миффлина — Сан-Жеора, как в приложении. Результат можно
            сохранить в предпочтения — планировщик будет считать меню от этой нормы.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <form
            onSubmit={onSave}
            className="mx-auto mt-10 grid max-w-4xl gap-6 rounded-2xl bg-paper p-6 shadow-sm md:grid-cols-2 md:p-8"
          >
            <div>
              <p className="text-sm font-medium">Пол</p>
              <div className="mt-2 flex gap-2">
                {(["female", "male"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`min-h-11 flex-1 rounded-full text-sm font-medium ${
                      gender === g ? "bg-ink text-cream" : "border border-line bg-cream text-ink"
                    }`}
                  >
                    {g === "female" ? "Женский" : "Мужской"}
                  </button>
                ))}
              </div>
            </div>
            <label className="block text-sm">
              Активность
              <select
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="mt-2 min-h-11 w-full rounded-full border border-line bg-cream px-4 text-sm"
              >
                <option value="1.2">Минимальная</option>
                <option value="1.375">Лёгкие тренировки</option>
                <option value="1.55">Занятия 3–4 раза в неделю</option>
                <option value="1.725">Тренировки почти каждый день</option>
              </select>
            </label>
            <div className="grid grid-cols-3 gap-3 md:col-span-2">
              <label className="block text-sm">
                Возраст
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-2 min-h-11 w-full rounded-full border border-line bg-cream px-4 text-sm"
                />
              </label>
              <label className="block text-sm">
                Рост, см
                <input
                  type="number"
                  min={100}
                  max={230}
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="mt-2 min-h-11 w-full rounded-full border border-line bg-cream px-4 text-sm"
                />
              </label>
              <label className="block text-sm">
                Вес, кг
                <input
                  type="number"
                  min={30}
                  max={200}
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="mt-2 min-h-11 w-full rounded-full border border-line bg-cream px-4 text-sm"
                />
              </label>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-medium">Цель</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {([
                  { key: "keep", label: "Поддержание" },
                  { key: "lose", label: "Дефицит (похудение)" },
                  { key: "gain", label: "Профицит (набор)" },
                ] as const).map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setGoal(g.key)}
                    className={`min-h-10 rounded-full px-4 text-sm font-medium ${
                      goal === g.key ? "bg-ink text-cream" : "border border-line bg-cream text-ink"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {result ? (
              <div className="rounded-2xl bg-cream p-5 md:col-span-2">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">Ваша норма</p>
                    <p className="font-display text-5xl font-light text-sage-deep">
                      {result.kcal.toLocaleString("ru-RU")}
                      <span className="text-lg text-muted"> ккал/день</span>
                    </p>
                  </div>
                  <div className="flex gap-3 text-sm">
                    <span className="rounded-full bg-sage/60 px-3 py-1">Б {result.b} г</span>
                    <span className="rounded-full bg-blush/60 px-3 py-1">Ж {result.j} г</span>
                    <span className="rounded-full bg-lilac/50 px-3 py-1">У {result.u} г</span>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="md:col-span-2">
              {user ? (
                <button
                  type="submit"
                  disabled={!result}
                  className="min-h-12 rounded-full bg-ink px-8 font-medium text-cream disabled:opacity-40"
                >
                  {saved ? "Сохранено — откройте планировщик" : "Сохранить норму в предпочтения"}
                </button>
              ) : (
                <Link
                  to="/register"
                  className="inline-flex min-h-12 items-center rounded-full bg-ink px-8 font-medium text-cream"
                >
                  Создать аккаунт и сохранить норму
                </Link>
              )}
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

/** Карусель блюд (референс Foody/Groceria). */
function Showcase() {
  const [index, setIndex] = useState(0);
  const visible = 4;
  const max = SHOWCASE.length - visible;
  const offset = Math.min(index, max);

  return (
    <section className="relative overflow-hidden bg-cream px-5 py-20 md:px-12 md:py-28">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="font-display text-section font-light leading-[0.9] tracking-tight text-sage-deep">
          Популярное
          <br />
          в каталоге
        </h2>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
          100 блюд с КБЖУ и пошаговыми инструкциями. Внутри — фильтры по калориям
          и времени, избранное и режим шеф-повара.
        </p>
      </div>

      <div className="relative mx-auto mt-12 max-w-5xl">
        <div className="rounded-[2.5rem] bg-paper px-6 py-10 shadow-xl md:px-16">
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={offset === 0}
            aria-label="Назад"
            className="absolute left-2 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-2xl shadow-lg transition-transform hover:scale-105 disabled:opacity-30 md:left-4"
          >
            ‹
          </button>
          <div className="overflow-hidden">
            <div
              className="flex gap-6 transition-transform duration-500 ease-out"
              style={{ transform: `translateX(calc(-${offset} * (25% + 1.5rem)))` }}
            >
              {SHOWCASE.map((item, i) => (
                <article key={item.title} className="w-40 shrink-0 text-center md:w-44">
                  <div
                    className={`flex h-28 items-center justify-center rounded-2xl ${CARD_COLORS[i % CARD_COLORS.length]}`}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="size-24 rounded-full object-cover shadow-lg"
                    />
                  </div>
                  <p className="mt-3 font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {item.kcal} ккал · {item.minutes} мин
                  </p>
                  <Link
                    to="/register"
                    className="mt-2 inline-flex min-h-9 items-center rounded-full bg-ink px-4 text-xs font-medium text-cream"
                  >
                    Открыть
                  </Link>
                </article>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(max, i + 1))}
            disabled={offset >= max}
            aria-label="Вперёд"
            className="absolute right-2 top-1/2 z-10 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-2xl shadow-lg transition-transform hover:scale-105 disabled:opacity-30 md:right-4"
          >
            ›
          </button>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: max + 1 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Слайд ${i + 1}`}
              className={`size-2.5 rounded-full transition-colors ${i === offset ? "bg-sage-deep" : "bg-line"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Как это работает — 4 шага. */
function Steps() {
  const steps = [
    { n: "01", t: "Регистрация", d: "Имя, почта, пароль — и личный кабинет готов." },
    { n: "02", t: "Холодильник", d: "Добавляете продукты: молоко, томаты, яйца." },
    { n: "03", t: "Рецепты", d: "Система показывает блюда из того, что уже есть." },
    { n: "04", t: "КБЖУ", d: "Калории, белки, жиры, углеводы — на карточке рецепта." },
  ];

  return (
    <section className="bg-cream px-5 py-20 md:px-12 md:py-28">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2 className="font-display text-section font-light leading-[0.85] tracking-tight text-sage-deep">
            КАК
            <br />
            ЭТО
            <br />
            РАБОТАЕТ
          </h2>
        </Reveal>
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <article className="border-t border-line pt-5">
                <p className="font-display text-sm tracking-[0.2em] text-sage-deep">{s.n}</p>
                <h3 className="mt-2 font-serif text-3xl">{s.t}</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{s.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <img
            src="/images/fridge.jpg"
            alt="Продукты в холодильнике"
            className="mt-16 h-72 w-full rounded-2xl object-cover md:h-[28rem]"
          />
        </Reveal>
      </div>
    </section>
  );
}

function Invite() {
  const { user } = useCurrentUserState();

  return (
    <section className="bg-sage-deep/10 px-5 py-24 text-center md:py-32">
      <Reveal>
        <p className="font-serif text-5xl text-sage-deep md:text-7xl">食</p>
        <h2 className="mx-auto mt-4 max-w-3xl font-display text-section font-light leading-[0.85] tracking-tight text-sage-deep">
          {user ? "КУХНЯ ЖДЁТ" : "ЗАЙДИТЕ НА КУХНЮ"}
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {user ? (
            <>
              <Link
                to="/kitchen"
                className="flex min-h-12 items-center rounded-full bg-ink px-8 py-3 font-medium text-cream transition-transform hover:scale-[1.03]"
              >
                Открыть кухню
              </Link>
              <Link
                to="/menu"
                className="flex min-h-12 items-center rounded-full border border-line bg-paper px-8 py-3 font-medium text-ink"
              >
                Меню на неделю
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="flex min-h-12 items-center rounded-full bg-ink px-8 py-3 font-medium text-cream transition-transform hover:scale-[1.03]"
              >
                Создать аккаунт
              </Link>
              <Link
                to="/login"
                className="flex min-h-12 items-center rounded-full border border-line bg-paper px-8 py-3 font-medium text-ink"
              >
                Войти
              </Link>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}
