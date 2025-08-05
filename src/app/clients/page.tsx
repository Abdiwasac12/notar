import { db } from "@/lib/db";
import { Prisma, Client } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import FormContainer from "@/components/ui/FormContainer";
import TableSearch from "@/components/ui/TableSearch";
import Pagination from "@/components/ui/Pagination";
import ClientCard from "@/components/ClientCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Table from "@/components/ui/table";
import { Eye } from "lucide-react";

const ITEMS_PER_PAGE = 4;

const ClientsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const params = await searchParams;
  const { page = "1", search } = params;
  const currentPage = parseInt(page);

  const query: Prisma.ClientWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [data, count] = await db.$transaction([
    db.client.findMany({
      where: query,
      take: ITEMS_PER_PAGE,
      skip: ITEMS_PER_PAGE * (currentPage - 1),
      orderBy: { createdAt: "desc" },
    }),
    db.client.count({ where: query }),
  ]);

  const columns = [
    { header: "Client Info", accessor: "info" },
    { header: "Phone", accessor: "phone", className: "hidden lg:table-cell" },
    {
      header: "Address",
      accessor: "address",
      className: "hidden xl:table-cell",
    },
    { header: "Actions", accessor: "actions" },
  ];

  const renderRow = (item: Client) => (
    <tr
      key={item.id}
      className="even:bg-gray-50 dark:even:bg-gray-800 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
    >
      <td className="flex items-center gap-4 p-4">
        <Image
          src={item.image || "/noAvatar.png"}
          alt={`${item.name}'s avatar`}
          width={40}
          height={40}
          className="h-10 w-10 rounded-full object-cover"
        />
        <div>
          <h3 className="font-semibold">{item.name}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {item.email}
          </p>
        </div>
      </td>
      <td className="hidden lg:table-cell p-4">{item.phone}</td>
      <td className="hidden xl:table-cell p-4">{item.address}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <Link
            href={`/clients/${item.id}`}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200"
            title="View client details"
          >
            <Eye size={14} />
          </Link>
          <FormContainer table="client" type="delete" id={item.id} />
        </div>
      </td>
    </tr>
  );

  return (
    <Card className="flex-1 bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <CardHeader>
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle className="text-xl font-semibold">Clients</CardTitle>
          <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
            <TableSearch placeholder="Search by name..." />
            <FormContainer table="client" type="create" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Mobile View - Cards */}
        <div className="grid gap-4 md:hidden">
          {data.map((item) => (
            <ClientCard key={item.id} client={item} />
          ))}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden overflow-x-auto md:block">
          <Table<Client> columns={columns} renderRow={renderRow} data={data} />
        </div>
        <Pagination count={count} itemsPerPage={ITEMS_PER_PAGE} />
      </CardContent>
    </Card>
  );
};

export default ClientsPage;
