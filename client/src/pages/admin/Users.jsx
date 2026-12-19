import { useMemo, useState } from "react";
import { CalendarCheck, UserPlus, Users as UsersIcon } from "lucide-react";
import { DataState, EmptyState, PageHeader, Pagination, SearchField, Section, StatCard, StatGrid, usePagination } from "@/components/admin/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, shortId } from "@/lib/format";
import { useGetUsersQuery } from "@/services/adminApi";

const WEEK = 7 * 86_400_000;

const Initial = ({ name }) => <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ht_secondary text-sm font-semibold text-white">{name?.[0]?.toUpperCase()}</span>;
const Role = ({ role = "user" }) => (
  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${role === "admin" ? "bg-orange-50 text-orange-800 ring-orange-600/20" : "bg-gray-50 text-gray-700 ring-gray-500/20"}`}>{role}</span>
);

export default function Users() {
  const query = useGetUsersQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const [search, setSearch] = useState("");
  const users = useMemo(() => query.data || [], [query.data]);

  const matching = useMemo(() => {
    const text = search.trim().toLowerCase();
    return text ? users.filter((user) => `${user.userName} ${user.email}`.toLowerCase().includes(text)) : users;
  }, [users, search]);
  const pages = usePagination(matching, 10);

  const today = new Date().toDateString();
  const newThisWeek = users.filter((user) => Date.now() - new Date(user.createdAt) < WEEK).length;
  const joinedToday = users.filter((user) => new Date(user.createdAt).toDateString() === today).length;

  return (
    <>
      <PageHeader title="Users" description="Everyone who has an account in your store" />
      <StatGrid className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-3">
        <StatCard icon={UsersIcon} label="Total Users" value={users.length} isLoading={query.isLoading} />
        <StatCard icon={UserPlus} label="New This Week" value={newThisWeek} isLoading={query.isLoading} />
        <StatCard icon={CalendarCheck} label="Joined Today" value={joinedToday} isLoading={query.isLoading} />
      </StatGrid>

      <Section title="All Users" action={<SearchField value={search} onChange={setSearch} placeholder="Search name or email" />}>
        <DataState query={query} isEmpty={!matching.length} empty={<EmptyState icon={UsersIcon} title="No users found" text={search ? "Try a different name or email." : undefined} />}>
          <ul className="divide-y divide-gray-100 md:hidden">
            {pages.visible.map((user) => (
              <li key={user._id} className="flex items-center gap-3 p-4">
                <Initial name={user.userName} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">{user.userName}</p>
                  <p className="truncate text-xs text-gray-500">{user.email}</p>
                  <p className="text-xs text-gray-500">Joined {formatDate(user.createdAt)}</p>
                </div>
                <Role role={user.role} />
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <Table>
              <TableHeader><TableRow>{["Name", "Email", "Role", "Joined Date", "User ID"].map((name) => <TableHead key={name}>{name}</TableHead>)}</TableRow></TableHeader>
              <TableBody>
                {pages.visible.map((user) => (
                  <TableRow key={user._id}>
                    <TableCell><span className="flex items-center gap-3 font-medium"><Initial name={user.userName} /> {user.userName}</span></TableCell>
                    <TableCell className="text-gray-600">{user.email}</TableCell>
                    <TableCell><Role role={user.role} /></TableCell>
                    <TableCell className="text-gray-600">{formatDate(user.createdAt)}</TableCell>
                    <TableCell className="font-mono text-xs text-gray-500">#{shortId(user._id)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination {...pages} />
        </DataState>
      </Section>
    </>
  );
}
