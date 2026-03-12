"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { useAuthStore } from "@/lib/authStore";

export function LogoutButton() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);

  function handleLogout() {
    logout();
    router.replace("/login");
    router.refresh();
  }

  return (
    <Button type="button" variant="secondary" onClick={handleLogout}>
      Log out
    </Button>
  );
}
