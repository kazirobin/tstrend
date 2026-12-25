"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export function OrderLookupForm() {
  const router = useRouter();
  const [value, setValue] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const clean = value.trim().toUpperCase();
        if (!clean) return;
        router.push(`/order/${encodeURIComponent(clean)}`);
      }}
      className="mt-6 flex flex-col gap-3 sm:flex-row"
    >
      <label htmlFor="orderNumber" className="sr-only">
        Order number
      </label>
      <input
        id="orderNumber"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="LN-XXXXXXXXXX"
        className="field flex-1 uppercase"
        autoComplete="off"
      />
      <button type="submit" className="btn btn-primary">
        <Search className="size-4" />
        Find order
      </button>
    </form>
  );
}
