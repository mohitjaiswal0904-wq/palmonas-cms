"use client";

import { useState } from "react";

import { inputClass } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import { uid, type Offer } from "@/lib/types";

export default function DiscountingPage() {
  const cms = useCms();
  const [draft, setDraft] = useState<Offer>({ id: "", name: "", code: "", detail: "" });

  function save(next: Offer[]) {
    cms.saveOffers(next);
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-3xl px-8 py-10">
        <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Offers</p>
        <h1 className="mt-2 font-serif text-4xl">Discounting</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
          Codes saved here are part of this studio. Publishing a page does not apply them on a separate store checkout.
        </p>
        <form
          className="mt-6 grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const name = draft.name.trim();
            const code = draft.code.trim().toUpperCase();
            if (!name || !code) return;
            const next = draft.id
              ? cms.offers.map((offer) => (offer.id === draft.id ? { ...draft, name, code } : offer))
              : [{ ...draft, id: uid("offer"), name, code }, ...cms.offers];
            save(next);
            setDraft({ id: "", name: "", code: "", detail: "" });
          }}
        >
          <label className="text-xs text-muted">
            Offer name
            <input className={`${inputClass} mt-1`} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label className="text-xs text-muted">
            Offer code
            <input className={`${inputClass} mt-1`} value={draft.code} onChange={(event) => setDraft({ ...draft, code: event.target.value })} />
          </label>
          <label className="text-xs text-muted sm:col-span-2">
            What the offer does
            <input className={`${inputClass} mt-1`} value={draft.detail} onChange={(event) => setDraft({ ...draft, detail: event.target.value })} />
          </label>
          <button type="submit" className="w-fit rounded-full bg-ink px-4 py-2 text-sm text-white">
            {draft.id ? "Save offer" : "Add offer"}
          </button>
        </form>
        <ul className="mt-6 grid gap-3">
          {cms.offers.map((offer) => (
            <li key={offer.id} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-card px-5 py-4">
              <span>
                <span className="block font-medium">{offer.name}</span>
                <span className="mt-1 block text-sm text-muted">{offer.detail}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="rounded-full bg-[#e5f0e8] px-2.5 py-1 text-[11px] tracking-wide text-[#2f6b4f] uppercase">{offer.code}</span>
                <button type="button" className="text-xs text-brass" onClick={() => setDraft(offer)}>Edit offer</button>
                <button type="button" className="text-xs text-[#8f3d3d]" onClick={() => save(cms.offers.filter((item) => item.id !== offer.id))}>Remove offer</button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
