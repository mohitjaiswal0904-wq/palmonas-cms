"use client";

import { useState } from "react";

import { inputClass } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import { uid, type CatalogueProduct } from "@/lib/types";

export default function CataloguePage() {
  const cms = useCms();
  const [draft, setDraft] = useState<CatalogueProduct>({ id: "", name: "", price: "" });

  function save(next: CatalogueProduct[]) {
    cms.saveCatalogue(next);
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-3xl px-8 py-10">
        <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Products</p>
        <h1 className="mt-2 font-serif text-4xl">Catalogue</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
          These products appear in page previews. They are the studio catalogue, shared with every browser on this server.
        </p>
        <form
          className="mt-6 flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const name = draft.name.trim();
            const price = draft.price.trim();
            if (!name || !price) return;
            const next = draft.id
              ? cms.catalogue.map((item) => (item.id === draft.id ? { ...draft, name, price } : item))
              : [...cms.catalogue, { id: uid("sku"), name, price }];
            save(next);
            setDraft({ id: "", name: "", price: "" });
          }}
        >
          <label className="text-xs text-muted">
            Name
            <input className={`${inputClass} mt-1`} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label className="text-xs text-muted">
            Price
            <input className={`${inputClass} mt-1`} value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="₹2,490" />
          </label>
          <button type="submit" className="rounded-full bg-ink px-4 py-2 text-sm text-white">{draft.id ? "Save product" : "Add product"}</button>
        </form>
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-card">
          {cms.catalogue.map((product) => (
            <li key={product.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <span>{product.name}</span>
              <span className="flex items-center gap-3">
                <span className="text-muted">{product.price}</span>
                <button type="button" className="text-xs text-brass" onClick={() => setDraft(product)}>Edit</button>
                <button type="button" className="text-xs text-[#8f3d3d]" onClick={() => save(cms.catalogue.filter((item) => item.id !== product.id))}>Remove</button>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
