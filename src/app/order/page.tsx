"use client";

import { useState } from "react";
import type { CreateOrderPayload, OrderApiResponse } from "@/types/order";

// ---------------------------------------------------------------------------
// Demo order form — shows how to call POST /api/orders from the frontend
// Uses real product IDs from existing Supabase data
// ---------------------------------------------------------------------------

const DEMO_PAYLOAD: CreateOrderPayload = {
  customerName: "Jan Novák",
  customerEmail: "jan.novak@example.com",
  customerPhone: "+420 123 456 789",
  shippingAddress: {
    fullName: "Jan Novák",
    street: "Hlavní 42",
    city: "Praha",
    zip: "11000",
    country: "CZ",
  },
  items: [
    {
      productId: "2ee61450-c5e1-4123-b30d-214d538475da",
      variantId: null,
      productNameSnapshot: "Univerzální držák",
      variantSnapshot: null,
      unitPrice: 699,
      quantity: 2,
      lineTotal: 1398,
      selectedBrandName: "Cybex",
      selectedModelName: "Balios S Lux",
    },
  ],
  subtotalPrice: 1398,
  shippingPrice: 0,
  totalPrice: 1398,
  note: "Prosím doručit v dopoledních hodinách.",
};

export default function OrderPage() {
  const [payload, setPayload] = useState<string>(
    JSON.stringify(DEMO_PAYLOAD, null, 2)
  );
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setResult("");

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });

      const data: OrderApiResponse = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setResult(
        JSON.stringify(
          { success: false, error: err instanceof Error ? err.message : "Unknown error" },
          null,
          2
        )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">Demo: Submit Order</h1>

      <label className="mb-2 block font-medium">Request payload (JSON)</label>
      <textarea
        className="mb-4 w-full rounded-lg border border-gray-300 p-3 font-mono text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
        rows={22}
        value={payload}
        onChange={(e) => setPayload(e.target.value)}
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50 transition"
      >
        {loading ? "Odesílám…" : "Odeslat objednávku"}
      </button>

      {result && (
        <div className="mt-6">
          <h2 className="mb-2 font-medium">Response</h2>
          <pre className="overflow-auto rounded-lg bg-gray-900 p-4 text-sm text-green-400">
            {result}
          </pre>
        </div>
      )}
    </main>
  );
}
