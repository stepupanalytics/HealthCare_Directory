"use client";

import { CircleCheck } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

type Labels = {
  title: string;
  intro: string;
  name: string;
  email: string;
  phone: string;
  time: string;
  times: { any: string; morning: string; afternoon: string; evening: string };
  message: string;
  messageDefault: string;
  consent: string;
  submit: string;
  successTitle: string;
  successBody: string;
  again: string;
};

const label = "flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft";
const field =
  "w-full rounded-[10px] border border-line-strong bg-surface px-3.5 text-[15px] font-normal text-ink placeholder:text-ink-muted";

/** UI only: validates in the browser and shows a confirmation; no request is sent yet. */
export function AppointmentForm({ labels }: { labels: Labels }) {
  const [sent, setSent] = useState(false);
  const id = useId();

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="rounded-2xl border border-line bg-surface p-5"
    >
      <h2 id={`${id}-title`} className="text-xl">
        {labels.title}
      </h2>

      {sent ? (
        <div role="status" className="mt-4 flex flex-col items-start gap-3">
          <CircleCheck size={32} className="text-success-ink" />
          <p className="font-display text-lg font-bold">{labels.successTitle}</p>
          <p className="text-sm text-ink-muted">{labels.successBody}</p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="cursor-pointer text-sm font-semibold text-brand underline underline-offset-4"
          >
            {labels.again}
          </button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{labels.intro}</p>
          <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
            <label className={label}>
              {labels.name}
              <input name="name" required autoComplete="name" className={`${field} h-11`} />
            </label>
            <label className={label}>
              {labels.email}
              <input name="email" type="email" required autoComplete="email" className={`${field} h-11`} />
            </label>
            <label className={label}>
              {labels.phone}
              <input name="phone" type="tel" autoComplete="tel" className={`${field} h-11`} />
            </label>
            <label className={label}>
              {labels.time}
              <select name="time" defaultValue="any" className={`${field} h-11`}>
                {Object.entries(labels.times).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              {labels.message}
              <textarea
                name="message"
                rows={4}
                defaultValue={labels.messageDefault}
                className={`${field} resize-y py-2.5`}
              />
            </label>
            <label className="flex items-start gap-2.5 text-[13px] leading-snug text-ink-muted">
              <input name="consent" type="checkbox" required className="mt-0.5 size-4 shrink-0 accent-brand" />
              {labels.consent}
            </label>
            <Button type="submit" className="w-full">
              {labels.submit}
            </Button>
          </form>
        </>
      )}
    </section>
  );
}
