import { db } from "@/lib/db";
import { Prisma, NotaryOfficer } from "@prisma/client";
import FormContainer from "@/components/ui/FormContainer";
import TableSearch from "@/components/ui/TableSearch";
import Pagination from "@/components/ui/Pagination";
import OfficerCard from "@/components/OfficerCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Table from "@/components/ui/table";
import { Edit } from "lucide-react";

const ITEMS_PER_PAGE = 4;

const OfficersPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const params = await searchParams;
  const { page = "1", search } = params;
  const currentPage = parseInt(page);

  const query: Prisma.NotaryOfficerWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [data, count] = await db.$transaction([
    db.notaryOfficer.findMany({
      where: query,
      take: ITEMS_PER_PAGE,
      skip: ITEMS_PER_PAGE * (currentPage - 1),
      orderBy: { name: "asc" },
    }),
    db.notaryOfficer.count({ where: query }),
  ]);

  const columns = [
    { header: "Officer Name", accessor: "name" },
    { header: "Office", accessor: "office", className: "hidden lg:table-cell" },
    { header: "Actions", accessor: "actions" },
  ];

  const renderRow = (item: NotaryOfficer) => (
    <tr
      key={item.id}
      className="even:bg-gray-50 dark:even:bg-gray-800 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
    >
      <td className="p-4 font-semibold">{item.name}</td>
      <td className="hidden lg:table-cell p-4">{item.office}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <FormContainer
            table="officer"
            type="update"
            id={item.id}
            defaultValues={item}
          />
          <FormContainer table="officer" type="delete" id={item.id} />
        </div>
      </td>
    </tr>
  );

  return (
    <Card className="flex-1 bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <CardHeader>
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle className="text-xl font-semibold">
            Notary Officers
          </CardTitle>
          <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
            <TableSearch placeholder="Search by name..." />
            <FormContainer table="officer" type="create" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Mobile View - Cards */}
        <div className="grid gap-4 md:hidden">
          {data.map((item) => (
            <OfficerCard key={item.id} officer={item} />
          ))}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden overflow-x-auto md:block">
          <Table<NotaryOfficer>
            columns={columns}
            renderRow={renderRow}
            data={data}
          />
        </div>
        <Pagination count={count} itemsPerPage={ITEMS_PER_PAGE} />
      </CardContent>
    </Card>
  );
};

export default OfficersPage;
