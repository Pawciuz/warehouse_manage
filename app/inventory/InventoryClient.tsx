"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: number; name: string };
type Item = {
  id: number;
  name: string;
  sku: string;
  quantity: number;
  location?: string | null;
  category?: { id: number; name: string };
  categories?: { id: number; name: string };
  imageKey?: string | null;
  image_key?: string | null;
  isOwner?: boolean;
};

export default function InventoryClient({
  initialItems,
  categories,
  canCreate = false,
  canAct = false,
  isManager = false,
}: {
  initialItems: Item[];
  categories: Category[];
  canCreate?: boolean;
  canAct?: boolean;
  isManager?: boolean;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>(initialItems);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id ?? 0);
  const [quantity, setQuantity] = useState<number>(0);
  const [location, setLocation] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [editName, setEditName] = useState("");
  const [editSku, setEditSku] = useState("");
  const [editQty, setEditQty] = useState<number>(0);
  const [editLoc, setEditLoc] = useState("");
  const [editCat, setEditCat] = useState<number>(categories[0]?.id ?? 0);
  const [editFile, setEditFile] = useState<File | null>(null);

  const trimFileName = (name: string, max = 32) => {
    if (name.length <= max) return name;
    const part = Math.floor((max - 3) / 2);
    return name.slice(0, part) + "..." + name.slice(-part);
  };

  const s3Base = useMemo(() => {
    const endpoint =
      process.env.NEXT_PUBLIC_S3_ENDPOINT || "http://localhost:4566";
    const bucket = process.env.NEXT_PUBLIC_S3_BUCKET || "warehouse-images";
    return `${endpoint.replace(/\/$/, "")}/${bucket}`;
  }, []);

  const handleCreate = async () => {
    setBusy(true);
    try {
      let imageKey: string | undefined;
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        const up = await fetch("/api/upload", { method: "POST", body: fd });
        if (!up.ok) throw new Error("upload failed");
        const j = await up.json();
        imageKey = j.key;
      }
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          sku,
          categoryId,
          quantity,
          location: location || null,
          imageKey,
        }),
      });
      if (!res.ok) throw new Error("create failed");
      setName("");
      setSku("");
      setQuantity(0);
      setLocation("");
      setFile(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateQuantity = async (id: number, newQty: number) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/items/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQty }),
      });
      if (!res.ok) throw new Error("update failed");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Usunąć pozycję?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const openEdit = (it: Item) => {
    setEditing(it);
    setEditName(it.name);
    setEditSku(it.sku);
    setEditQty(it.quantity);
    setEditLoc(it.location || "");
    setEditCat(it.category?.id || it.categories?.id || categories[0]?.id || 0);
    setEditFile(null);
  };

  const saveEdit = async () => {
    if (!editing) return;
    setBusy(true);
    try {
      if (editFile) {
        const fd = new FormData();
        fd.append("file", editFile);
        const up = await fetch(`/api/items/${editing.id}/image`, {
          method: "PUT",
          body: fd,
        });
        if (!up.ok) throw new Error("image update failed");
      }
      const res = await fetch(`/api/items/${editing.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName,
          sku: editSku,
          quantity: editQty,
          location: editLoc,
          categoryId: editCat,
        }),
      });
      if (!res.ok) throw new Error("update failed");
      setEditing(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6">
      {canCreate && (
        <div className="border dark:border-gray-700 rounded p-4 grid gap-3 bg-white dark:bg-gray-800">
          <h2 className="text-lg font-semibold">Dodaj przedmiot</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              aria-label="Nazwa"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nazwa"
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            />
            <input
              aria-label="SKU"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="SKU"
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            />
            <select
              aria-label="Kategoria"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              aria-label="Ilość"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
            <input
              aria-label="Lokalizacja"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Lokalizacja"
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            />
            <input
              aria-label="Obraz"
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            />
          </div>
          <button
            disabled={busy}
            onClick={handleCreate}
            className="px-4 py-2 rounded bg-green-600 dark:bg-green-700 text-white disabled:opacity-50 hover:bg-green-700 dark:hover:bg-green-800"
          >
            Dodaj
          </button>
        </div>
      )}

      <div className="grid gap-3">
        {items.map((i) => (
          <div
            key={i.id}
            className="border dark:border-gray-700 rounded p-3 flex items-center justify-between gap-3 bg-white dark:bg-gray-800"
          >
            <div className="flex items-center gap-3">
              {i.imageKey || i.image_key ? (
                <img
                  src={`${s3Base}/${i.imageKey || i.image_key}`}
                  alt=""
                  className="w-12 h-12 object-cover rounded"
                />
              ) : null}
              <div className="flex flex-col">
                <span className="font-medium">{i.name}</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {(i.category?.name || i.categories?.name) ?? ""} • {i.sku}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {(() => {
                const canModify = canAct && (isManager || i.isOwner);
                return (
                  <input
                    aria-label="Ilość"
                    type="number"
                    defaultValue={i.quantity}
                    onBlur={(e) => {
                      if (!canModify) return;
                      handleUpdateQuantity(i.id, Number(e.target.value));
                    }}
                    disabled={!canModify}
                    className="w-24 border dark:border-gray-600 rounded px-2 py-1 disabled:opacity-60 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                );
              })()}
              {canAct && (isManager || i.isOwner) && (
                <button
                  disabled={busy}
                  onClick={() => openEdit(i)}
                  className="px-3 py-2 rounded bg-indigo-600 dark:bg-indigo-700 text-white disabled:opacity-50 hover:bg-indigo-700 dark:hover:bg-indigo-800"
                >
                  Edytuj
                </button>
              )}
              {canAct && (isManager || i.isOwner) && (
                <button
                  disabled={busy}
                  onClick={() => handleDelete(i.id)}
                  className="px-3 py-2 rounded bg-red-600 dark:bg-red-700 text-white disabled:opacity-50 hover:bg-red-700 dark:hover:bg-red-800"
                >
                  Usuń
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded p-4 w-full max-w-md grid gap-3">
            <h3 className="text-lg font-semibold">Edytuj produkt</h3>
            <input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              aria-label="Nazwa"
            />
            <input
              value={editSku}
              onChange={(e) => setEditSku(e.target.value)}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              aria-label="SKU"
            />
            <select
              value={editCat}
              onChange={(e) => setEditCat(Number(e.target.value))}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              aria-label="Kategoria"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={editQty}
              onChange={(e) => setEditQty(Number(e.target.value))}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              aria-label="Ilość"
            />
            <input
              value={editLoc}
              onChange={(e) => setEditLoc(e.target.value)}
              className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              aria-label="Lokalizacja"
            />
            <div className="grid gap-1">
              <input
                aria-label="Nowy obraz"
                type="file"
                onChange={(e) => setEditFile(e.target.files?.[0] ?? null)}
                className="border dark:border-gray-600 rounded px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setEditing(null)}
                className="px-3 py-2 rounded border dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Anuluj
              </button>
              <button
                disabled={busy}
                onClick={saveEdit}
                className="px-3 py-2 rounded bg-green-600 dark:bg-green-700 text-white disabled:opacity-50 hover:bg-green-700 dark:hover:bg-green-800"
              >
                Zapisz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
