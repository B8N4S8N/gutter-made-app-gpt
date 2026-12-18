"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function DispatchRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 30000);
    return () => clearInterval(timer);
  }, [router]);
  return <p role="status">Offers refresh every 30 seconds while open.</p>;
}
