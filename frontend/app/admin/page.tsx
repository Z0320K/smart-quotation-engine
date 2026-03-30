"use client";

import { useState } from "react";

type ImportResult = {
  ProductId: number;
  ProductName?: string;
  LastQuotedPrice?: number | null;
  LastQuotationDate?: string | null;
  Message: string;
};

type PriceItem = {
  product_id: number;
  price: number | "";
};

export default function AdminPage() {
  const [file, setFile] = useState<File | null>(null);
  const [importResults, setImportResults] = useState<ImportResult[]>([]);
  const [quotationId, setQuotationId] = useState("");
  const [priceItems, setPriceItems] = useState<PriceItem[]>([]);
  const [pricesUpdated, setPricesUpdated] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const showMessage = (text: string, type: "success" | "error" = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleImportExcel = async () => {
    setMessage("");
    if (!file) { showMessage("Lütfen bir Excel dosyası seç.", "error"); return; }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:8000/admin/import-excel", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (response.ok) {
        setImportResults(data);
        setPriceItems(data.map((item: ImportResult) => ({ product_id: item.ProductId, price: "" })));
        setPricesUpdated(false);
        showMessage("Excel başarıyla yüklendi.");
      } else {
        showMessage("Excel yüklenemedi.", "error");
      }
    } catch { showMessage("Sunucuya bağlanılamadı.", "error"); }
  };

  const handlePriceChange = (productId: number, value: string) => {
    setPriceItems((prev) =>
      prev.map((item) =>
        item.product_id === productId
          ? { ...item, price: value === "" ? "" : Number(value) }
          : item
      )
    );
  };

  const handleUpdatePrices = async () => {
    setMessage("");
    if (!quotationId) { showMessage("Lütfen quotation ID gir.", "error"); return; }
    const filteredItems = priceItems.filter((item) => item.price !== "");
    if (filteredItems.length === 0) { showMessage("Lütfen en az bir fiyat gir.", "error"); return; }

    try {
      const response = await fetch("http://127.0.0.1:8000/admin/update-prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quotation_id: Number(quotationId), items: filteredItems }),
      });
      const data = await response.json();
      if (response.ok) {
        setPricesUpdated(true);
        showMessage(data.message || "Fiyatlar güncellendi.");
      } else {
        showMessage("Fiyat güncelleme başarısız.", "error");
      }
    } catch { showMessage("Sunucuya bağlanılamadı.", "error"); }
  };

  const handleSendQuotation = async () => {
    setMessage("");
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/admin/send-quotation?quotation_id=${quotationId}`,
        { method: "POST" }
      );
      const data = await response.json();
      if (response.ok) {
        showMessage(data.message || "Mail gönderildi.");
        setPricesUpdated(false);
      } else {
        showMessage("Mail gönderilemedi.", "error");
      }
    } catch { showMessage("Sunucuya bağlanılamadı.", "error"); }
  };

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-2">Yönetim Paneli</p>
          <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
          <p className="text-slate-400 mt-1">Excel yükle, fiyat gir ve sistemi güncelle.</p>
        </div>

        {/* Excel Import */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
          <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">Adım 1</p>
          <h2 className="text-xl font-semibold mb-4">Excel Import</h2>
          <input
            type="file"
            accept=".xlsx,.xls"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mb-4 block w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-1 file:text-sm file:text-white"
          />
          <button
            onClick={handleImportExcel}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-6 py-3 font-semibold text-white"
          >
            Excel Yükle
          </button>
        </div>

        {/* Import Results */}
        {importResults.length > 0 && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
            <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">Adım 2</p>
            <h2 className="text-xl font-semibold mb-4">Import Sonuçları</h2>
            <div className="space-y-3">
              {importResults.map((item) => (
                <div key={item.ProductId} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white">{item.ProductName || `Ürün #${item.ProductId}`}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${item.LastQuotedPrice ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"}`}>
                      {item.Message}
                    </span>
                  </div>
                  <div className="flex gap-6 text-sm text-slate-400">
                    <span>Son Fiyat: <span className="text-white font-medium">{item.LastQuotedPrice ?? "—"}</span></span>
                    <span>Son Tarih: <span className="text-white font-medium">{item.LastQuotationDate ?? "—"}</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Price Update */}
        {importResults.length > 0 && (
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8">
            <p className="text-xs font-semibold tracking-widest text-indigo-400 uppercase mb-4">Adım 3</p>
            <h2 className="text-xl font-semibold mb-4">Fiyat Güncelle</h2>

            <div className="mb-4">
              <label className="mb-2 block text-sm font-medium text-slate-400">Quotation ID</label>
              <input
                type="number"
                value={quotationId}
                onChange={(e) => setQuotationId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500"
                placeholder="Örn: 15"
              />
            </div>

            <div className="space-y-3">
              {priceItems.map((item) => (
                <div key={item.product_id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                  <p className="mb-2 text-sm font-medium text-slate-400">
                    {importResults.find(r => r.ProductId === item.product_id)?.ProductName || `Ürün #${item.product_id}`}
                  </p>
                  <input
                    type="number"
                    placeholder="Fiyat gir (₺)"
                    value={item.price}
                    onChange={(e) => handlePriceChange(item.product_id, e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white placeholder-slate-500"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-4">
              <button
                onClick={handleUpdatePrices}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-6 py-3 font-semibold text-white"
              >
                Fiyatları Güncelle
              </button>
              {pricesUpdated && (
                <button
                  onClick={handleSendQuotation}
                  className="rounded-xl bg-green-600 hover:bg-green-500 transition px-6 py-3 font-semibold text-white"
                >
                  ✉ Teklif İlet
                </button>
              )}
            </div>
          </div>
        )}

        {/* Message */}
        {message && (
          <div className={`rounded-2xl border p-4 text-sm font-medium ${messageType === "success" ? "border-green-700 bg-green-950 text-green-300" : "border-red-700 bg-red-950 text-red-300"}`}>
            {message}
          </div>
        )}
      </div>
    </main>
  );
}