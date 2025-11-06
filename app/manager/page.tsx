import { redirect } from "next/navigation";
import { auth } from "../../src/auth/config";
import { prisma } from "../../src/lib/db";
import UsersTable from "./UsersTable";

export default async function ManagerPage() {
  const session = await auth();
  if (!session || (session.user as any).role !== "MANAGER") redirect("/");
  const PAGE_SIZE = 3;
  const users = await prisma.users.findMany({
    include: { roles: true },
    orderBy: { id: "asc" },
    take: PAGE_SIZE,
  });
  // Calculate nextAfter for pagination
  const nextAfter = users.length === PAGE_SIZE ? users[users.length - 1].id : null;
  const operations = await prisma.operations.findMany({
    include: { users: true, items: true },
    orderBy: { created_at: "desc" },
    take: 50,
  });
  return (
    <main className="p-6 grid gap-8">
      <section>
        <h2 className="text-xl font-semibold mb-3">Pracownicy</h2>
        <UsersTable initialUsers={users as any} pageSize={PAGE_SIZE} initialNextAfter={nextAfter} />
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-3">Ostatnie operacje</h2>
        <div className="grid gap-2">
          {operations.map((op) => (
            <div
              key={op.id}
              className="border dark:border-gray-700 rounded p-3 bg-white dark:bg-gray-800"
            >
              <div className="flex justify-between items-start mb-1">
                <div className="font-medium">
                  {op.users.full_name} • {op.items.name}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {op.type} {op.quantity_before} → {op.quantity_after}
                </div>
              </div>
              {op.notes && (
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {op.notes}
                </div>
              )}
              <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {new Date(op.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
