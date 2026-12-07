import { Clock, Scale, ShieldCheck } from "lucide-react";
import { getI18n } from "@/i18n/server";

const icons = [Scale, Clock, ShieldCheck];

export async function Features() {
  const { t } = await getI18n();

  return (
    <section aria-label={t.features.label} className="border-b border-line-soft py-14">
      <ul className="container-page grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-8">
        {t.features.items.map(({ title, body }, i) => {
          const Icon = icons[i % icons.length];
          return (
            <li key={title} className="flex gap-4">
              <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon size={22} />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-lg">{title}</h3>
                <p className="leading-normal text-ink-muted">{body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
