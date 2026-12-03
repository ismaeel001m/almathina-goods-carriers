import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ASSISTANT_ESCALATE,
  ASSISTANT_FALLBACK,
  ASSISTANT_TOPICS,
  matchTopic,
  suggestTopics,
  type AssistantTopic,
} from '../content/assistant';
import { useI18n } from '../i18n';

interface Turn {
  id: number;
  from: 'you' | 'desk';
  text: string;
  topic?: AssistantTopic;
  /** A question nothing matched, so it carries nearby topics and an offer of a person. */
  miss?: boolean;
  related?: AssistantTopic[];
  /** This turn already includes the phone numbers. */
  escalated?: boolean;
}

export function Assistant() {
  const { t, pick, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const nextId = useRef(1);
  const misses = useRef(0);
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [turns, open]);

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const topic = matchTopic(trimmed);

    const answer: Turn = topic
      ? {
          id: nextId.current++,
          from: 'desk',
          text: pick(topic.answer.ta, topic.answer.en),
          topic,
        }
      : {
          id: nextId.current++,
          from: 'desk',
          text: pick(ASSISTANT_FALLBACK.ta, ASSISTANT_FALLBACK.en),
          miss: true,
          related: suggestTopics(trimmed, 3),
          escalated: misses.current >= 1,
        };

    misses.current = topic ? 0 : misses.current + 1;

    setTurns((current) => [...current, { id: nextId.current++, from: 'you', text: trimmed }, answer]);
    setQuestion('');
  };

  const askPerson = () => {
    setTurns((current) => [
      ...current,
      {
        id: nextId.current++,
        from: 'desk',
        text: pick(ASSISTANT_ESCALATE.ta, ASSISTANT_ESCALATE.en),
        escalated: true,
      },
    ]);
  };

  const suggestions = ASSISTANT_TOPICS.slice(0, 4);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      {open ? (
        <section
          aria-label={t('assistant.title')}
          className="w-[min(380px,calc(100vw-2rem))] rounded-card border border-bone/12 bg-ink-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        >
          <header className="flex items-center justify-between border-b border-bone/10 px-4 py-3">
            <div>
              <p className="text-[14px] text-bone">{t('assistant.title')}</p>
              <p className="mt-0.5 text-[10.5px] uppercase tracking-[0.14em] text-slate">
                {lang === 'ta' ? 'உரிமையாளர் தகவல்' : 'Published answers only'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-btn border border-bone/15 px-2.5 py-1 text-[11px] text-slate transition hover:border-gold/40 hover:text-bone"
            >
              {t('assistant.close')}
            </button>
          </header>

          <div className="max-h-[300px] overflow-y-auto px-4 py-3 text-[13px] leading-relaxed">
            <p className="text-slate">{t('assistant.intro')}</p>

            {turns.length === 0 ? (
              <div className="mt-3">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-gold-soft">{t('assistant.tryA')}</p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {suggestions.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => ask(pick(topic.label.ta, topic.label.en))}
                      className="rounded-btn border border-bone/10 px-2.5 py-1.5 text-left text-[12.5px] text-bone/90 transition hover:border-gold/40"
                    >
                      {pick(topic.label.ta, topic.label.en)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {turns.map((turn) => (
                  <div
                    key={turn.id}
                    className={
                      turn.from === 'you'
                        ? 'ml-auto max-w-[85%] rounded-card bg-bone/[0.06] px-3 py-2 text-bone/90'
                        : 'mr-auto max-w-[92%] text-bone/85'
                    }
                  >
                    <p className="whitespace-pre-line">{turn.text}</p>
                    {turn.miss ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(turn.related?.length ? turn.related : suggestions).map((related) => (
                          <button
                            key={related.id}
                            type="button"
                            onClick={() => ask(pick(related.label.ta, related.label.en))}
                            className="rounded-btn border border-bone/12 px-2 py-1 text-left text-[12px] text-bone/85 transition hover:border-gold/40"
                          >
                            {pick(related.label.ta, related.label.en)}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {turn.miss && !turn.escalated ? (
                      <button
                        type="button"
                        onClick={askPerson}
                        className="mt-2 text-[12px] text-gold-soft underline underline-offset-2"
                      >
                        {t('assistant.askPerson')}
                      </button>
                    ) : null}
                    {turn.escalated ? (
                      <p className="mt-2 text-[12px] text-slate">
                        {pick(ASSISTANT_ESCALATE.ta, ASSISTANT_ESCALATE.en)}
                      </p>
                    ) : null}
                    {turn.topic?.link ? (
                      <Link
                        to={turn.topic.link.to}
                        onClick={() => setOpen(false)}
                        className="mt-1 inline-block text-[12px] text-gold-soft underline underline-offset-2"
                      >
                        {pick(turn.topic.link.label.ta, turn.topic.link.label.en)}
                      </Link>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(question);
            }}
            className="flex items-center gap-2 border-t border-bone/10 px-3 py-2.5"
          >
            <input
              ref={inputRef}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={t('assistant.placeholder')}
              aria-label={t('assistant.placeholder')}
              className="min-w-0 flex-1 bg-transparent text-[13px] text-bone outline-none placeholder:text-slate"
            />
            <button
              type="submit"
              disabled={!question.trim()}
              className="rounded-btn bg-gold px-3 py-1.5 text-[12px] font-medium text-ink transition disabled:opacity-40"
            >
              {t('assistant.send')}
            </button>
          </form>
          <p className="border-t border-bone/[0.07] px-4 py-2 text-[10.5px] leading-snug text-slate">
            {t('assistant.notAi')}
          </p>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="rounded-btn border border-gold/40 bg-ink-2 px-4 py-2.5 text-[13px] text-bone shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition hover:border-gold"
      >
        {t('assistant.open')}
      </button>
    </div>
  );
}
