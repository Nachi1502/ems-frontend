"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TimetableNewPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/timetable");
  }, [router]);
  return null;
}
