"use client";

import { useEffect, useState } from "react";

type Product = {
  Id: number;
  Name: string;
  Category: string;
  LastQuotedPrice: number | null;
  LastQuotationDate: string | null;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<number[]>([]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    fetch("http://127.0.0.1:8000/products/")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch(() => { setMessage("Ürünler alınamadı"); setMessageType("error"); });
  }, []);

  const toggleProduct = (productId: number) => {
    setSelectedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const createQuotation = async () => {
    setMessage("");
    if (!email) { setMessage("Lütfen email gir."); setMessageType("error"); return; }
    if (selectedProducts.length === 0) { setMessage("Lütfen en az bir ürün seç."); setMessageType("error"); return; }

    try {
      const response = await fetch("http://127.0.0.1:8000/quotations/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, product_ids: selectedProducts }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage(`Teklif oluşturuldu! Dosya: ${data.file_name}`);
        setMessageType("success");
        setEmail("");
        setSelectedProducts([]);
      } else {
        setMessage("Teklif oluşturulamadı."); setMessageType("error");
      }
    } catch {
      setMessage("Sunucuya bağlanılamadı."); setMessageType("error");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* Header */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-2">Teklif Sistemi</p>
          <h1 className="text-3xl font-bold text-white">Smart Quotation</h1>
          <p className="text-slate-400 mt-1">Ürün seç, email gir ve teklif oluştur.</p>
        </div>

        {/* Email */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <label className="mb-2 block text-sm font-medium text-slate-400">Email Adresi</label>
          <input
            type="email"
            className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:border-indigo-500"
            placeholder="ornek@mail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Products */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <h2 className="text-xl font-semibold mb-4">Ürünler</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {products.map((product) => {
              const selected = selectedProducts.includes(product.Id);
              return (
                <div
                  key={product.Id}
                  onClick={() => toggleProduct(product.Id)}
                  className={`cursor-pointer rounded-xl border p-4 transition ${selected ? "border-indigo-500 bg-indigo-950" : "border-slate-700 bg-slate-800 hover:border-slate-600"}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-white">{product.Name}</h3>
                      <p className="text-sm text-slate-400">{product.Category}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected ? "border-indigo-500 bg-indigo-500" : "border-slate-600"}`}>
                      {selected && <span className="text-white text-xs">✓</span>}
                    </div>
                  </div>
                  <div className="text-sm text-slate-400">
                    <span>Son fiyat: <span className="text-white">{product.LastQuotedPrice ?? "—"}</span></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={createQuotation}
          className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-6 py-4 font-semibold text-white text-lg"
        >
          Teklif Oluştur
        </button>

        {message && (
          <div className={`rounded-2xl border p-4 text-sm font-medium ${messageType === "success" ? "border-green-700 bg-green-950 text-green-300" : "border-red-700 bg-red-950 text-red-300"}`}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
}