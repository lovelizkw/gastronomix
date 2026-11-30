/** Общие декоративные элементы в духе CROISSANT LAB. */

/** Вращающийся стикер с текстом по окружности. */
export function BadgeStamp({ text = "СВЕЖЕЕ · ПО-ДОМАШНЕМУ · ПО СЧЁТУ ·" }: { text?: string }) {
  return (
    <div className="gx-spin relative size-28">
      <svg viewBox="0 0 100 100" className="size-full">
        <defs>
          <path id="badge-circle" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
        </defs>
        <circle cx="50" cy="50" r="49" className="fill-paper" />
        <circle cx="50" cy="50" r="49" fill="none" stroke="#6f9b3c" strokeWidth="1.5" />
        <text className="fill-sage-deep" style={{ fontSize: "10.5px", letterSpacing: "2.5px", fontWeight: 600 }}>
          <textPath href="#badge-circle">{text}</textPath>
        </text>
        <text x="50" y="57" textAnchor="middle" style={{ fontSize: "22px" }} className="fill-sage-deep">
          ❋
        </text>
      </svg>
    </div>
  );
}

/** Волнистый разделитель секций. */
export function WaveDivider({ flip = false, fill = "bg-sage-deep/10" }: { flip?: boolean; fill?: string }) {
  return (
    <div className={`relative h-16 overflow-hidden ${flip ? "rotate-180" : ""}`}>
      <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0,32 C240,64 480,0 720,32 C960,64 1200,0 1440,32 L1440,64 L0,64 Z"
          className={fill}
        />
      </svg>
    </div>
  );
}

/**
 * Декор внутренних страниц: дрейфующие цветные капли и конфетти-крошки.
 * Вставляется в relative-контейнер страницы.
 */
export function PageDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="gx-drift absolute -left-24 top-24 size-72 rounded-[46%_54%_58%_42%/50%_42%_58%_50%] bg-sage/30 blur-2xl" />
      <div
        className="gx-drift absolute -right-20 top-1/2 size-80 rounded-[54%_46%_40%_60%/46%_58%_42%_54%] bg-blush/30 blur-2xl"
        style={{ animationDelay: "4s" }}
      />
      <span className="gx-float absolute left-[8%] top-[18%] size-2.5 rounded-full bg-blush-deep/60" />
      <span
        className="gx-float absolute right-[10%] top-[30%] size-2 rounded-full bg-lilac-deep/50"
        style={{ animationDelay: "1.4s" }}
      />
      <span
        className="gx-float absolute right-[20%] bottom-[12%] size-2 rounded-full bg-sage-deep/50"
        style={{ animationDelay: "2.2s" }}
      />
    </div>
  );
}
