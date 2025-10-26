"use client";

import { JSX, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage(): JSX.Element {
  const router = useRouter();

  useEffect(() => {
    // Redirigir al primer producto
    router.push("/productos/MLA50303499");
  }, [router]);

  return <div>Redirecting...</div>;
}
