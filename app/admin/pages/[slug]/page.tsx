"use client";

import { useParams } from "next/navigation";

import { PageEditor } from "@/components/cms/PageEditor";

export default function AdminPageRoute() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  return <PageEditor slug={slug} />;
}
