import { FormEvent, useEffect, useRef, useState } from "react";
import { assistantChat, getChatHistory } from "@/lib/llm-api";

type ChatMessage = { role: "user" | "assistant"; content: string };

/** Плавающий чат с шеф-ИИ: «что приготовить из того, что есть?». */
export function ChefChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Привет! Я шеф-ИИ Gastronomix. Спросите, что приготовить из вашего холодильника, или просто расскажите, чего хочется.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);

  // История диалога хранится в БД по аккаунту и восстанавливается при входе.
  useEffect(() => {
    let cancelled = false;
    getChatHistory()
      .then((rows) => {
        if (cancelled || rows.length === 0) return;
        setMessages(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  async function onSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    const history = messages.slice(-8);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setDraft("");
    setBusy(true);
    setError("");
    try {
      const result = await assistantChat({
        data: { message: text, history: history.map((m) => ({ role: m.role, content: m.content })) },
      });
      setMessages((prev) => [...prev, { role: "assistant", content: result.reply }]);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err).slice(0, 160));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-30 min-h-12 rounded-full bg-ink px-6 text-sm font-medium text-cream shadow-lg"
      >
        {open ? "Закрыть чат" : "Спросить шефа"}
      </button>

      {open ? (
        <div className="fixed bottom-20 right-5 z-30 flex h-[78vh] max-h-[78vh] w-[min(94vw,460px)] flex-col rounded-2xl bg-cream shadow-2xl">
          <div className="rounded-t-2xl bg-ink px-5 py-4 text-cream">
            <p className="font-serif text-2xl">Шеф-ИИ</p>
            <p className="text-xs text-cream/70">знает ваш холодильник и каталог</p>
          </div>
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((m, i) => (
              <p
                key={i}
                className={`rounded-xl px-4 py-3 text-[15px] leading-relaxed ${
                  m.role === "user" ? "ml-10 bg-sage/50 text-ink" : "mr-6 bg-paper text-ink"
                }`}
              >
                {m.content}
              </p>
            ))}
            {busy ? <p className="mr-6 bg-paper px-4 py-3 text-[15px] text-muted">Шеф печатает…</p> : null}
            {error ? <p className="text-xs text-red-700">{error}</p> : null}
          </div>
          <form onSubmit={onSend} className="flex gap-2 border-t border-line p-4">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Например: что приготовить на ужин?"
              className="min-h-12 flex-1 rounded-full border border-line bg-paper px-4 text-[15px]"
              maxLength={500}
            />
            <button
              type="submit"
              disabled={busy || draft.trim().length === 0}
              className="min-h-12 rounded-full bg-ink px-5 text-sm font-medium text-cream disabled:opacity-40"
            >
              Отправить
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
