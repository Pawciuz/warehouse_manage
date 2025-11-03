import { redirect } from "next/navigation";
import { auth } from "../../src/auth/config";
import { prisma } from "../../src/lib/db";
import InventoryClient from "./InventoryClient";

export default async function InventoryPage({
  searchParams,
}: {
  searchParams?: { mine?: string };
}) {
  const session = await auth();
  const mine = (await searchParams)?.mine === "1";
  if (mine && !session) redirect("/login");
  const currentUser = session?.user?.email
    ? await prisma.users.findUnique({ where: { email: session.user.email } })
    : null;
  const whereOwned =
    mine && currentUser
      ? { operations: { some: { user_id: currentUser.id, type: "ADD" } } }
      : {};
  const [items, categories] = await Promise.all([
    prisma.items.findMany({
      where: whereOwned as any,
      include: { categories: true },
    }),
    prisma.categories.findMany({ orderBy: { name: "asc" } }),
  ]);
  const ownedIds = currentUser
    ? new Set(
        (
          await prisma.operations.findMany({
            where: { user_id: currentUser.id, type: "ADD" },
            select: { item_id: true },
          })
        ).map((o) => o.item_id)
      )
    : new Set<number>();
  const itemsWithOwnership = items.map((i) => ({
    ...i,
    isOwner: ownedIds.has(i.id),
  }));
  const isManager = (session?.user as any)?.role === "MANAGER";
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Stan magazynu</h1>
      <InventoryClient
        initialItems={itemsWithOwnership as any}
        categories={categories as any}
        canCreate={!!session}
        canAct={!!session}
        isManager={isManager}
      />
    </main>
  );
}
