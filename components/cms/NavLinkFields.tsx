"use client";

import { Field, inputClass, TextButton } from "@/components/cms/Field";
import { useCms } from "@/lib/store";
import type { NavLink } from "@/lib/types";

export function PageSelect({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (pageSlug: string | null) => void;
}) {
  const { pages } = useCms();

  return (
    <select className={inputClass} value={value ?? ""} onChange={(event) => onChange(event.target.value || null)}>
      <option value="">Custom link</option>
      {pages.map((page) => (
        <option key={page.slug} value={page.slug}>
          {page.title}
        </option>
      ))}
    </select>
  );
}

export function NavLinkFields({
  link,
  onChange,
  onRemove,
}: {
  link: NavLink;
  onChange: (patch: Partial<NavLink>) => void;
  onRemove: () => void;
}) {
  return (
    <div className="grid gap-2 rounded-lg border border-line bg-white p-3">
      <Field label="Link label">
        <input className={inputClass} value={link.label} onChange={(event) => onChange({ label: event.target.value })} />
      </Field>
      <Field label="Opens">
        <PageSelect value={link.pageSlug} onChange={(pageSlug) => onChange({ pageSlug })} />
      </Field>
      {link.pageSlug ? null : (
        <Field label="URL">
          <input
            className={inputClass}
            value={link.href}
            onChange={(event) => onChange({ href: event.target.value, pageSlug: null })}
          />
        </Field>
      )}
      <div>
        <TextButton tone="danger" onClick={onRemove}>
          Remove link
        </TextButton>
      </div>
    </div>
  );
}
