import { Button, ButtonLink } from "@/components/ui/button";
import { LocateFixed, Search } from "lucide-react";
import { searchCareTypes } from "@/data/home";
import { getI18n } from "@/i18n/server";

const fieldLabel = "flex flex-col gap-1.5 text-[13px] font-semibold text-ink-soft";
const input =
  "h-12 w-full rounded-[10px] border border-line-strong bg-surface px-3.5 text-[15px] font-normal text-ink placeholder:text-ink-muted";

/**
 * Plain GET form: works without JavaScript and needs no API.
 * The search page reads `type` and `location` from the query string.
 */
export async function SearchForm() {
  const { t, routes } = await getI18n();

  return (
    <form
      action={routes.search}
      method="get"
      role="search"
      aria-label={t.search.label}
      className="flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card"
    >
      <label className={`${fieldLabel} flex-[1_1_240px]`}>
        {t.search.careType}
        <select name="type" className={input} defaultValue={searchCareTypes[0]}>
          {searchCareTypes.map((id) => (
            <option key={id} value={id}>
              {t.careTypes.names[id]}
            </option>
          ))}
        </select>
      </label>

      <label className={`${fieldLabel} flex-[2_1_300px]`}>
        {t.search.location}
        <input
          name="location"
          type="text"
          autoComplete="postal-code"
          placeholder={t.search.locationPlaceholder}
          className={input}
        />
      </label>

      <ButtonLink href={`${routes.search}?near=me`} variant="outline" size="lg">
        <LocateFixed size={18} />
        {t.search.nearMe}
      </ButtonLink>

      <Button type="submit" size="lg">
        <Search size={18} />
        {t.search.submit}
      </Button>
    </form>
  );
}
