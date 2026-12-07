"use client";

import { CircleCheck, PenLine, Star, X } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export type ReviewFormLabels = {
  trigger: string;
  title: string;
  intro: string;
  close: string;
  rating: string;
  ratingOptions: string[];
  tags: string;
  tagsHint: string;
  text: string;
  textHint: string;
  name: string;
  email: string;
  emailHint: string;
  consent: string;
  submit: string;
  successTitle: string;
  successBody: string;
  done: string;
};

const label = "flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft";
const hint = "text-xs font-normal text-ink-muted";
const field =
  "w-full rounded-[10px] border border-line-strong bg-surface px-3.5 text-[15px] font-normal text-ink placeholder:text-ink-muted";

/** UI only: collects rating, tags and text, then shows a confirmation. */
export function ReviewDialog({
  labels,
  tagOptions,
  maxTags,
}: {
  labels: ReviewFormLabels;
  tagOptions: { id: string; label: string }[];
  maxTags: number;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  function open() {
    setSent(false);
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < maxTags
          ? [...prev, tag]
          : prev,
    );
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
    setRating(0);
    setTags([]);
    e.currentTarget.reset();
  }

  const shown = hovered || rating;

  return (
    <>
      <Button variant="outline" size="sm" onClick={open}>
        <PenLine size={16} />
        {labels.trigger}
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        className="m-auto w-[min(36rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] rounded-2xl border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-ink/50"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-surface px-6 py-4">
          <h2 id={`${id}-title`} className="text-xl">
            {labels.title}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className="-mr-2 inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-surface-hover hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        {sent ? (
          <div role="status" className="flex flex-col items-start gap-3 px-6 py-8">
            <CircleCheck size={36} className="text-success-ink" />
            <p className="font-display text-lg font-bold">{labels.successTitle}</p>
            <p className="text-sm text-ink-muted">{labels.successBody}</p>
            <Button onClick={close} className="mt-2">
              {labels.done}
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex flex-col gap-5 px-6 py-5">
            <p className="text-sm leading-relaxed text-ink-muted">{labels.intro}</p>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-[13px] font-semibold text-ink-soft">{labels.rating}</legend>
              <div className="flex items-center gap-3">
                <div className="flex" onMouseLeave={() => setHovered(0)}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <label
                      key={value}
                      onMouseEnter={() => setHovered(value)}
                      className="cursor-pointer rounded-md p-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand"
                    >
                      <input
                        type="radio"
                        name="rating"
                        value={value}
                        required
                        checked={rating === value}
                        onChange={() => setRating(value)}
                        className="sr-only"
                      />
                      <span className="sr-only">{labels.ratingOptions[value - 1]}</span>
                      <Star
                        size={32}
                        fill="currentColor"
                        className={cn(
                          "transition-colors",
                          value <= shown ? "text-rating" : "text-line-strong",
                        )}
                      />
                    </label>
                  ))}
                </div>
                <span aria-hidden="true" className="text-sm font-medium text-ink-soft">
                  {shown ? labels.ratingOptions[shown - 1] : ""}
                </span>
              </div>
            </fieldset>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 flex flex-wrap items-baseline gap-x-2 text-[13px] font-semibold text-ink-soft">
                {labels.tags}
                <span className={hint}>{labels.tagsHint}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {tagOptions.map((tag) => {
                  const checked = tags.includes(tag.id);
                  const disabled = !checked && tags.length >= maxTags;
                  return (
                    <label
                      key={tag.id}
                      className={cn(
                        "inline-flex cursor-pointer items-center rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand",
                        checked
                          ? "border-brand bg-brand-soft text-brand-tint-ink"
                          : "border-line-strong bg-surface text-ink-soft hover:border-ink-muted",
                        disabled && "cursor-not-allowed opacity-50 hover:border-line-strong",
                      )}
                    >
                      <input
                        type="checkbox"
                        name="tags"
                        value={tag.id}
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleTag(tag.id)}
                        className="sr-only"
                      />
                      {tag.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <label className={label}>
              {labels.text}
              <textarea
                name="comment"
                required
                minLength={20}
                rows={5}
                aria-describedby={`${id}-text-hint`}
                className={`${field} resize-y py-2.5`}
              />
              <span id={`${id}-text-hint`} className={hint}>
                {labels.textHint}
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className={label}>
                {labels.name}
                <input name="name" required autoComplete="name" className={`${field} h-11`} />
              </label>
              <label className={label}>
                {labels.email}
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  aria-describedby={`${id}-email-hint`}
                  className={`${field} h-11`}
                />
                <span id={`${id}-email-hint`} className={hint}>
                  {labels.emailHint}
                </span>
              </label>
            </div>

            <label className="flex items-start gap-2.5 text-[13px] leading-snug text-ink-muted">
              <input name="consent" type="checkbox" required className="mt-0.5 size-4 shrink-0 accent-brand" />
              {labels.consent}
            </label>

            <Button type="submit" className="w-full">
              {labels.submit}
            </Button>
          </form>
        )}
      </dialog>
    </>
  );
}
