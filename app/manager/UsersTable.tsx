"use client";
import { useState } from "react";

export default function UsersTable({
  initialUsers,
  pageSize,
  initialNextAfter,
}: {
  initialUsers: any[];
  pageSize: number;
  initialNextAfter: number | null;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [total, setTotal] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [opsFor, setOpsFor] = useState<{ userId: number; name: string } | null>(
    null
  );
  const [editingUser, setEditingUser] = useState<any>(null);
  const [ops, setOps] = useState<any[] | null>(null);
  const [afterStack, setAfterStack] = useState<(number | null)[]>([null]);
  const [nextAfter, setNextAfter] = useState<number | null>(initialNextAfter);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.full_name.trim()) {
      errors.full_name = 'Imię i nazwisko jest wymagane';
    }
    if (!formData.email) {
      errors.email = 'Email jest wymagany';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Nieprawidłowy format email';
    }
    if (formData.password && formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Hasła nie są identyczne';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEditUser = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validateForm() || !editingUser) return;

  setBusy(true);
  try {
    const updateData: any = {
      full_name: formData.full_name,
      email: formData.email
    };
    
    // Only include password if it was changed
    if (formData.password) {
      updateData.password = formData.password;
    }

    const res = await fetch(`/api/admin/users/${editingUser.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    const responseText = await res.text();
    let responseData;
    
    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch (e) {
      console.error('Failed to parse response:', responseText);
      throw new Error('Nieprawidłowa odpowiedź z serwera');
    }

    if (!res.ok) {
      const errorMessage = typeof responseData === 'string' ? responseData : responseData.message || 'Błąd podczas aktualizacji użytkownika';
      throw new Error(errorMessage);
    }

    // Refresh the users list
    await loadAfter(afterStack[afterStack.length - 1] ?? null);
    setEditingUser(null);
    setFormData({
      full_name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
    
    // Show success message
    alert('Dane użytkownika zostały zaktualizowane');
  } catch (error) {
    console.error('Error updating user:', error);
    alert(error instanceof Error ? error.message : 'Wystąpił błąd');
  } finally {
    setBusy(false);
  }
};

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
    <div className="border dark:border-gray-700 rounded bg-white dark:bg-gray-800">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="text-left p-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                ID
              </th>
              <th className="text-left p-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                Imię i nazwisko
              </th>
              <th className="text-left p-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                Email
              </th>
              <th className="text-left p-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                Rola
              </th>
              <th className="text-right p-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                Akcje
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} className="border-t dark:border-gray-700">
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
                    className="px-3 py-1.5 rounded border dark:border-gray-600 text-sm mr-2 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Szczegóły
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => handleDelete(u.id)}
                    className="px-3 py-1.5 rounded bg-red-600 dark:bg-red-700 text-white text-sm disabled:opacity-50 hover:bg-red-700 dark:hover:bg-red-800"
                  >
                    Usuń
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      setEditingUser(u);
                      setFormData({
                        full_name: u.full_name,
                        email: u.email,
                        password: '',
                        confirmPassword: ''
                      });
                      setFormErrors({});
                    }}
                    className="px-3 py-1.5 rounded border text-sm text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950 hover:bg-blue-100 dark:hover:bg-blue-900 disabled:opacity-50 ml-2"
                  >
                    Edytuj
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700">
        <div className="text-sm text-gray-600 dark:text-gray-300">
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
            className="px-3 py-1.5 rounded border dark:border-gray-600 text-sm disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-600"
          >
            Prev
          </button>
          <button
            disabled={busy || !canNext}
            onClick={() => {
              const next = nextAfter;
              if (next === null) return;
              setAfterStack([...afterStack, next]);
              loadAfter(next);
            }}
            className="px-3 py-1.5 rounded border dark:border-gray-600 text-sm disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-600"
          >
            Next
          </button>
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edytuj użytkownika</h3>
            <form onSubmit={handleEditUser}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Imię i nazwisko
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  className={`w-full p-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                    formErrors.full_name ? 'border-red-500 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {formErrors.full_name && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">{formErrors.full_name}</p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full p-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                    formErrors.email ? 'border-red-500 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                  }`}
                />
                {formErrors.email && (
                  <p className="text-red-500 dark:text-red-400 text-xs mt-1">{formErrors.email}</p>
                )}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nowe hasło (pozostaw puste, aby nie zmieniać)
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />
              </div>
              {formData.password && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Potwierdź nowe hasło
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full p-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 ${
                      formErrors.confirmPassword ? 'border-red-500 dark:border-red-600' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  />
                  {formErrors.confirmPassword && (
                    <p className="text-red-500 dark:text-red-400 text-xs mt-1">{formErrors.confirmPassword}</p>
                  )}
                </div>
              )}
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border dark:border-gray-600 rounded text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                  disabled={busy}
                >
                  Anuluj
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded text-sm disabled:opacity-50 hover:bg-blue-700 dark:hover:bg-blue-800"
                  disabled={busy}
                >
                  {busy ? 'Zapisywanie...' : 'Zapisz zmiany'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {opsFor && ops && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded p-4 w-full max-w-2xl grid gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Operacje: {opsFor.name}</h3>
              <button
                onClick={() => {
                  setOpsFor(null);
                  setOps(null);
                }}
                className="px-3 py-1.5 rounded border dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Zamknij
              </button>
            </div>
            <div className="max-h-[60vh] overflow-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="text-left p-2 text-sm text-gray-600 dark:text-gray-300 w-40">
                      Data
                    </th>
                    <th className="text-left p-2 text-sm text-gray-600 dark:text-gray-300 w-24">
                      Typ
                    </th>
                    <th className="text-left p-2 text-sm text-gray-600 dark:text-gray-300">
                      Przedmiot
                    </th>
                    <th className="text-left p-2 text-sm text-gray-600 dark:text-gray-300 w-32">
                      Ilość
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ops.map((o: any) => (
                    <tr key={o.id} className="border-t dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="p-2 text-sm align-top">
                        {new Date(o.created_at).toLocaleString()}
                      </td>
                      <td className="p-2 text-sm align-top">{o.type}</td>
                      <td className="p-2 text-sm align-top">
                        <div className="font-medium">{o.items?.name}</div>
                        {o.notes && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {o.notes}
                          </div>
                        )}
                      </td>
                      <td className="p-2 text-sm align-top">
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
