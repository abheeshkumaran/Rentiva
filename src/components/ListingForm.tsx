"use client";

import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { BadgeIndianRupee, ImagePlus, KeyRound, Send, Save, X } from "lucide-react";
import { saveListing } from "@/app/actions/listings";
import { CATEGORIES, FUEL_TYPES, MAX_IMAGES, MAX_IMAGE_BYTES, PLOT_USES, RENTAL_TYPES, TRANSMISSIONS, type Category, type Purpose } from "@/lib/constants";
import { imageUrl } from "@/lib/format";
import { compressImage } from "@/lib/compress-image";
import { CategoryIcon } from "./CategoryIcon";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";

export type EditableListing = {
  id: string;
  purpose: string;
  category: string;
  title: string;
  vehicleNumber: string;
  rentalType: string | null;
  price: number;
  cautionDeposit: number;
  negotiable: boolean;
  kmDriven: number | null;
  ownerCount: number | null;
  city: string;
  place: string;
  description: string | null;
  brand: string | null;
  model: string | null;
  year: number | null;
  fuelType: string | null;
  transmission: string | null;
  seats: number | null;
  areaSqft: number | null;
  plotUse: string | null;
  images: string[];
  status: string;
};

export function ListingForm({ listing, defaultCity }: { listing?: EditableListing; defaultCity?: string }) {
  const [state, action, pending] = useActionState(saveListing.bind(null, listing?.id ?? null), undefined);
  const [purpose, setPurpose] = useState<Purpose>((listing?.purpose as Purpose) ?? "RENT");
  const [category, setCategory] = useState<Category>((listing?.category as Category) ?? "CAR");
  const isSale = purpose === "SALE";
  const [kept, setKept] = useState<string[]>(listing?.images ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [optimising, setOptimising] = useState(false);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const total = kept.length + files.length;
  const isPlot = category === "PLOT";
  const numberLabel = CATEGORIES.find((c) => c.value === category)!.numberLabel;

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setFileError(null);
    setOptimising(true);
    const incoming: File[] = [];
    try {
      for (const f of Array.from(list).slice(0, MAX_IMAGES - total)) {
        if (!f.type.startsWith("image/")) {
          setFileError(`"${f.name}" isn't an image.`);
          continue;
        }
        // Shrink in the browser so uploads are fast and stay under hosting size limits.
        const small = await compressImage(f);
        if (!small) {
          setFileError(`"${f.name}" can't be read. Please use a JPG, PNG or WEBP photo.`);
          continue;
        }
        if (small.size > MAX_IMAGE_BYTES) {
          setFileError(`"${f.name}" is too large even after compression.`);
          continue;
        }
        incoming.push(small);
      }
    } finally {
      setOptimising(false);
    }
    setFiles((prev) => [...prev, ...incoming].slice(0, MAX_IMAGES - kept.length));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (optimising) return;
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    fd.delete("images");
    files.forEach((f) => fd.append("images", f));
    kept.forEach((k) => fd.append("keepImages", k));
    startTransition(() => action(fd));
  }

  const v = listing;
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Purpose */}
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">Is it for rent or for sale?</h2>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {([
            ["RENT", "For rent", "Earn rent daily, weekly or monthly", KeyRound],
            ["SALE", "For sale", "Sell it outright to a buyer", BadgeIndianRupee],
          ] as const).map(([value, label, desc, Icon]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-5 transition ${
                purpose === value ? "border-gold bg-gold/5" : "border-line hover:border-ink/20"
              }`}
            >
              <input type="radio" name="purpose" value={value} checked={purpose === value} onChange={() => setPurpose(value)} className="sr-only" />
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${purpose === value ? "bg-gold text-ink" : "bg-cream text-muted"}`}>
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block font-bold">{label}</span>
                <span className="block text-xs text-muted">{desc}</span>
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Category */}
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">What are you listing?</h2>
        <div className="mt-5 grid grid-cols-3 gap-3">
          {CATEGORIES.map((c) => (
            <label
              key={c.value}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 p-5 transition ${
                category === c.value ? "border-gold bg-gold/5" : "border-line hover:border-ink/20"
              }`}
            >
              <input type="radio" name="category" value={c.value} checked={category === c.value} onChange={() => setCategory(c.value)} className="sr-only" />
              <CategoryIcon category={c.value} className={`size-7 ${category === c.value ? "text-gold-dark" : "text-muted"}`} strokeWidth={1.5} />
              <span className="text-sm font-bold">{c.label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Photos */}
      <section className="card p-6 sm:p-8">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-semibold">Photos</h2>
          <span className="text-xs text-muted">{total} / {MAX_IMAGES} · first photo is the cover</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kept.map((img) => (
            <Thumb key={img} src={imageUrl(img)} onRemove={() => setKept((k) => k.filter((x) => x !== img))} />
          ))}
          {previews.map((src, i) => (
            <Thumb key={src} src={src} onRemove={() => setFiles((f) => f.filter((_, idx) => idx !== i))} />
          ))}
          {total < MAX_IMAGES && (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line text-muted transition hover:border-gold hover:text-gold-dark">
              <ImagePlus className="size-6" />
              <span className="text-xs font-semibold">Add photos</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
        {optimising && <p className="mt-3 text-sm text-muted">Optimising photos…</p>}
        {fileError && <p className="mt-3 text-sm text-red-600">{fileError}</p>}
      </section>

      {/* Basics */}
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">Basic details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input label="Listing title" name="title" required defaultValue={v?.title} placeholder={isPlot ? "e.g. 10 cent plot near NH bypass" : "e.g. Maruti Swift VXI 2022"} />
          </div>
          <Input label={numberLabel} name="vehicleNumber" required defaultValue={v?.vehicleNumber} placeholder={isPlot ? "e.g. SY-142/3" : "e.g. KL 07 AB 1234"} className="uppercase" />
          {isPlot ? (
            <>
              <Input label="Area (sq.ft)" name="areaSqft" type="number" min={0} defaultValue={v?.areaSqft ?? ""} />
              <Select label="Suitable for" name="plotUse" options={PLOT_USES} defaultValue={v?.plotUse ?? ""} />
            </>
          ) : (
            <>
              <Input label="Brand" name="brand" defaultValue={v?.brand ?? ""} placeholder={category === "BIKE" ? "e.g. Royal Enfield" : "e.g. Hyundai"} />
              <Input label="Model" name="model" defaultValue={v?.model ?? ""} placeholder={category === "BIKE" ? "e.g. Classic 350" : "e.g. Creta SX"} />
              <Input label="Year" name="year" type="number" min={1980} max={2100} defaultValue={v?.year ?? ""} />
              <Select label="Fuel type" name="fuelType" options={FUEL_TYPES} defaultValue={v?.fuelType ?? ""} />
              {isSale && (
                <>
                  <Input label="Kilometres driven" name="kmDriven" type="number" min={0} defaultValue={v?.kmDriven ?? ""} />
                  <Input label="No. of previous owners" name="ownerCount" type="number" min={0} max={20} defaultValue={v?.ownerCount ?? ""} />
                </>
              )}
              {category === "CAR" && (
                <>
                  <Select label="Transmission" name="transmission" options={TRANSMISSIONS} defaultValue={v?.transmission ?? ""} />
                  <Input label="Seats" name="seats" type="number" min={1} max={60} defaultValue={v?.seats ?? ""} />
                </>
              )}
            </>
          )}
        </div>
      </section>

      {/* Pricing */}
      {isSale ? (
        <section className="card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold">Asking price</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:items-end">
            <Input key="sale-price" label="Selling price (₹)" name="price" type="number" min={1} required defaultValue={v?.purpose === "SALE" ? v.price : ""} placeholder="Total asking price" />
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm font-semibold">
              <input type="checkbox" name="negotiable" defaultChecked={v?.negotiable ?? true} className="size-4 accent-[#c39a4e]" />
              Price is negotiable
            </label>
          </div>
        </section>
      ) : (
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">Rent & deposit</h2>
        <div className="mt-5">
          <span className="label">Rental type</span>
          <div className="grid grid-cols-3 gap-3">
            {RENTAL_TYPES.map((r) => (
              <label key={r.value} className="cursor-pointer">
                <input type="radio" name="rentalType" value={r.value} defaultChecked={(v?.rentalType ?? "DAILY") === r.value} className="peer sr-only" />
                <span className="block rounded-xl border-2 border-line py-3 text-center text-sm font-bold transition peer-checked:border-gold peer-checked:bg-gold/5">
                  {r.label}
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Input key="rent-price" label="Rent price (₹)" name="price" type="number" min={1} required defaultValue={v?.purpose === "RENT" ? v.price : ""} placeholder="Amount per rental period" />
          <Input label="Caution deposit (₹)" name="cautionDeposit" type="number" min={0} required defaultValue={v?.purpose === "RENT" ? v.cautionDeposit : ""} placeholder="Refundable deposit" />
        </div>
      </section>
      )}

      {/* Location */}
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">Location & description</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Input label="City" name="city" required defaultValue={v?.city ?? defaultCity ?? ""} />
          <Input label={isPlot || isSale ? "Locality" : "Pickup place / locality"} name="place" required defaultValue={v?.place ?? ""} />
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">Description & rental terms</label>
            <textarea id="description" name="description" rows={5} defaultValue={v?.description ?? ""} className="input resize-y" placeholder={isSale ? "Condition, service history, insurance validity, reason for selling, etc." : "Condition, features, documents required, km limits, fuel policy, etc."} />
          </div>
        </div>
      </section>

      <div className="sticky bottom-4 z-10 card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0 flex-1">
          <FormMessage state={state} />
          {!state?.error && <p className="text-xs text-muted">Visitors only see photos and price. Your contact details & number unlock for registered members.</p>}
        </div>
        <div className="flex gap-2">
          <SubmitButton pending={pending || optimising} name="intent" value="draft" className="btn-outline">
            <Save className="size-4" /> Save draft
          </SubmitButton>
          <SubmitButton pending={pending || optimising} name="intent" value="publish" className="btn-gold" pendingText="Saving…">
            <Send className="size-4" /> {v?.status === "PUBLISHED" ? "Update & keep live" : "Publish"}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

function Thumb({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="size-full object-cover" />
      <button type="button" onClick={onRemove} aria-label="Remove photo" className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-ink/80 text-cream opacity-90 transition hover:bg-red-600">
        <X className="size-4" />
      </button>
    </div>
  );
}

function Input({ label, name, className = "", ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className={`input ${className}`} {...props} />
    </div>
  );
}

function Select({ label, name, options, defaultValue }: { label: string; name: string; options: string[]; defaultValue?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <select id={name} name={name} defaultValue={defaultValue} className="input">
        <option value="">Select</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
