"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthFusePanel } from "@/components/auth/AuthFusePanel";

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const initialRefCode = searchParams.get("ref") || "";
  const nextRaw = searchParams.get("next") || "/app/dashboard";
  const safeNext = nextRaw.startsWith("/") ? nextRaw : "/app/dashboard";

  return (
    <AuthFusePanel
      initialMode={initialMode}
      initialRefCode={initialRefCode}
      onAuthenticated={() => {
        router.push(safeNext);
      }}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#07050c] text-xs text-[#9e93a8]">
          در حال بارگذاری...
        </div>
      }
    >
      <LoginPageInner />
    </Suspense>
  );
}
