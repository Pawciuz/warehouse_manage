"use client";
import { useState } from "react";

export default function UsersTable({
  initialUsers,
  pageSize,
}: {
  initialUsers: any[];
  pageSize: number;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [total, setTotal] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [opsFor, setOpsFor] = useState<{ userId: number; name: string } | null>(
    null
  );
  const [ops, setOps] = useState<any[] | null>(null);
  const [afterStack, setAfterStack] = useState<(number | null)[]>([null]);
  const [nextAfter, setNextAfter] = useState<number | null>(
    users.length === pageSize ? users[users.length - 1].id : null
  );

  const loadAfter = async (after: number | null) => {
    setBusy(true);
    try {
      const url = new URL(`/api/admin/users`, window.location.origin);
      url.searchParams.set("size", String(pageSize));
      if (after !== null) url.searchParams.set("after", String(after));
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("load failed");
      const j = await res.json();
      setUsers(j.rows);
      setTotal(j.total);
      setNextAfter(j.nextAfter);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Usunąć użytkownika?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("delete failed");
      await loadAfter(afterStack[afterStack.length - 1] ?? null);
    } finally {
      setBusy(false);
    }
  };

  const canPrev = afterStack.length > 1;
  const canNext = !!nextAfter;

  return (
    <div className="border rounded">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-2 text-sm font-medium text-gray-600">
                ID
              </th>
              <th className="text-left p-2 text-sm font-medium text-gray-600">
                Imię i nazwisko
              </th>
              <th className="text-left p-2 text-sm font-medium text-gray-600">
                Email
              </th>
              <th className="text-left p-2 text-sm font-medium text-gray-600">
                Rola
              </th>
              <th className="text-right p-2 text-sm font-medium text-gray-600">
                Akcje
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} className="border-t">
                <td className="p-2 text-sm">{u.id}</td>
                <td className="p-2 text-sm">{u.full_name}</td>
                <td className="p-2 text-sm">{u.email}</td>
                <td className="p-2 text-sm">{u.roles?.name}</td>
                <td className="p-2 text-right">
                  <button
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        const r = await fetch(
                          `/api/admin/users/${u.id}/operations`
                        );
                        if (!r.ok) throw new Error("ops");
                        setOps(await r.json());
                        setOpsFor({ userId: u.id, name: u.full_name });
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-3 py-1.5 rounded border text-sm mr-2 disabled:opacity-50"
                  >
                    Szczegóły
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleDelete(u.id)}
                    className="px-3 py-1.5 rounded bg-red-600 text-white text-sm disabled:opacity-50"
                  >
                    Usuń
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between p-2">
        <div className="text-sm text-gray-600">
          Użytkownicy: {users.length}
          {total !== null ? ` / ${total}` : ""}
        </div>
        <div className="flex items-center gap-2">
          <button
            disabled={busy || !canPrev}
            onClick={() => {
              const stack = [...afterStack];
              stack.pop();
              const prevAfter = stack[stack.length - 1] ?? null;
              setAfterStack(stack);
              loadAfter(prevAfter);
            }}
            className="px-3 py-1.5 rounded border text-sm disabled:opacity-50"
          >
            Prev
          </button>
          <button
            disabled={busy || !canNext}
            onClick={() => {
              const current = afterStack[afterStack.length - 1] ?? null;
              const next = nextAfter;
              if (next === null) return;
              setAfterStack([...afterStack, current]);
              loadAfter(next);
            }}
            className="px-3 py-1.5 rounded border text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {opsFor && ops && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-4 w-full max-w-2xl grid gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Operacje: {opsFor.name}</h3>
              <button
                onClick={() => {
                  setOpsFor(null);
                  setOps(null);
                }}
                className="px-3 py-1.5 rounded border text-sm"
              >
                Zamknij
              </button>
            </div>
            <div className="max-h-[60vh] overflow-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-2 text-sm text-gray-600">
                      Data
                    </th>
                    <th className="text-left p-2 text-sm text-gray-600">Typ</th>
                    <th className="text-left p-2 text-sm text-gray-600">
                      Przedmiot
                    </th>
                    <th className="text-left p-2 text-sm text-gray-600">
                      Ilość
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ops.map((o: any) => (
                    <tr key={o.id} className="border-t">
                      <td className="p-2 text-sm">
                        {new Date(o.created_at).toLocaleString()}
                      </td>
                      <td className="p-2 text-sm">{o.type}</td>
                      <td className="p-2 text-sm">{o.items?.name}</td>
                      <td className="p-2 text-sm">
                        {o.quantity_before} → {o.quantity_after}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
