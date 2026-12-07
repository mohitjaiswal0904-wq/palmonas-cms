"use client";

import { Field, inputClass, TextButton } from "@/components/cms/Field";
import { NavLinkFields } from "@/components/cms/NavLinkFields";
import { GripIcon, SortableList, SortableRow } from "@/components/cms/Sortable";
import { useCms } from "@/lib/store";

export function FooterEditor() {
  const cms = useCms();

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto max-w-3xl px-8 py-10">
      <p className="text-[11px] tracking-[0.18em] text-muted uppercase">Shared on every page</p>
      <h1 className="mt-2 font-serif text-4xl">Footer</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
        Each column has a heading. Rename it, remove it, or add the links that sit underneath. Drag a column to change its order.
      </p>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-[11px] tracking-[0.16em] text-muted uppercase">Columns</h2>
        <button type="button" onClick={cms.addFooterColumn} className="text-sm font-medium text-brass">
          Add heading
        </button>
      </div>

      <div className="mt-3">
        {cms.footer.length === 0 ? (
          <p className="text-sm text-muted">The footer has no columns yet.</p>
        ) : (
          <SortableList ids={cms.footer.map((column) => column.id)} onReorder={cms.reorderFooter}>
            {cms.footer.map((column) => (
              <SortableRow key={column.id} id={column.id}>
                {(handleProps) => (
                  <article className="rounded-2xl border border-line bg-card p-4">
                    <div className="flex items-start gap-2">
                      <button
                        type="button"
                        className="mt-7 grid h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-black/5"
                        aria-label={`Reorder ${column.heading}`}
                        {...handleProps}
                      >
                        <GripIcon />
                      </button>
                      <div className="flex-1">
                        <Field label="Heading">
                          <input
                            className={inputClass}
                            value={column.heading}
                            onChange={(event) => cms.updateFooterColumn(column.id, { heading: event.target.value })}
                          />
                        </Field>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2 pl-10">
                      {column.links.map((link) => (
                        <NavLinkFields
                          key={link.id}
                          link={link}
                          onChange={(patch) => cms.updateFooterLink(column.id, link.id, patch)}
                          onRemove={() => cms.removeFooterLink(column.id, link.id)}
                        />
                      ))}
                      <div className="flex items-center justify-between pt-1">
                        <TextButton onClick={() => cms.addFooterLink(column.id)}>Add link</TextButton>
                        <TextButton tone="danger" onClick={() => cms.removeFooterColumn(column.id)}>
                          Remove heading
                        </TextButton>
                      </div>
                    </div>
                  </article>
                )}
              </SortableRow>
            ))}
          </SortableList>
        )}
      </div>
      </div>
    </div>
  );
}
