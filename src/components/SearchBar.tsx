import { Search } from "lucide-react";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/constants";

const field = "rounded-2xl px-4 py-2 hover:bg-cream lg:rounded-full";
const caption = "block text-[10px] font-bold tracking-widest text-muted uppercase";
const control = "w-full bg-transparent text-sm font-semibold text-ink outline-none";

export function SearchBar() {
  return (
    <form
      action="/explore"
      className="grid gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-black/30 sm:grid-cols-2 lg:grid-cols-[0.8fr_1fr_1fr_1fr_auto] lg:rounded-full"
    >
      <label className={field}>
        <span className={caption}>I want to</span>
        <select name="purpose" className={control}>
          <option value="">Rent or buy</option>
          <option value="RENT">Rent</option>
          <option value="SALE">Buy</option>
        </select>
      </label>
      <label className={field}>
        <span className={caption}>Looking for</span>
        <select name="category" className={control}>
          <option value="">Anything</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.plural}</option>
          ))}
        </select>
      </label>
      <label className={field}>
        <span className={caption}>City</span>
        <input name="city" placeholder="e.g. Kochi" className={`${control} placeholder:font-normal placeholder:text-muted/60`} />
      </label>
      <label className={field}>
        <span className={caption}>Rental type</span>
        <select name="rentalType" className={control}>
          <option value="">Any (rent only)</option>
          {RENTAL_TYPES.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn-gold h-full min-h-12 px-7 sm:col-span-2 lg:col-span-1">
        <Search className="size-4" /> Search
      </button>
    </form>
  );
}
