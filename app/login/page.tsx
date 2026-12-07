"use client";

import { LoginScreen } from "@/components/cms/LoginScreen";
import { CmsProvider } from "@/lib/store";

export default function Page() {
  return (
    <CmsProvider>
      <LoginScreen />
    </CmsProvider>
  );
}
