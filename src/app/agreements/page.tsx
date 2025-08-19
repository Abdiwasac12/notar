import { db } from "@/lib/db";
import { Prisma, Agreement } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import FormContainer from "@/components/ui/FormContainer";
import TableSearch from "@/components/ui/TableSearch";
import Pagination from "@/components/ui/Pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Table from "@/components/ui/table";
import { Eye } from "lucide-react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Suspense } from "react";

const ITEMS_PER_PAGE = 4;

const statusOptions = [
  { label: "All", value: undefined },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Active", value: "ACTIVE" },
  { label: "Approved", value: "APPROVED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const AgreementsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const params = await searchParams;
  const { page = "1", search, status } = params;
  const currentPage = parseInt(page);

  const query: Prisma.AgreementWhereInput = {
    ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
    ...(status && status !== "ALL"
      ? { status: status as Agreement["status"] }
      : {}),
  };

  const [data, count] = await db.$transaction([
    db.agreement.findMany({
      where: query,
      take: ITEMS_PER_PAGE,
      skip: ITEMS_PER_PAGE * (currentPage - 1),
      orderBy: { createdAt: "desc" },
      include: {
        notaryOfficer: true,
        participants: {
          include: {
            participant: {
              include: { client: true },
            },
          },
        },
      },
    }),
    db.agreement.count({ where: query }),
  ]);

  const columns = [
    { header: "Ref #", accessor: "refNumber" },
    { header: "Title", accessor: "title" },
    { header: "Status", accessor: "status" },
    { header: "Date", accessor: "date" },
    { header: "Notary", accessor: "notary" },
    { header: "Actions", accessor: "actions" },
  ];

  const renderRow = (item: any) => (
    <tr
      key={item.id}
      className="even:bg-gray-50 dark:even:bg-gray-800 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
    >
      <td className="p-4">{item.refNumber}</td>
      <td className="p-4">{item.title}</td>
      <td className="p-4">
        <Badge>{item.status}</Badge>
      </td>
      <td className="p-4">{new Date(item.date).toLocaleDateString()}</td>
      <td className="p-4">{item.notaryOfficer?.name}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <Link
            href={`/agreements/${item.id}`}
            className="w-7 h-7 flex items-center justify-center rounded-md bg-blue-500 text-white hover:bg-blue-600 transition-colors duration-200"
            title="View agreement details"
          >
            <Eye size={16} />
          </Link>
          <FormContainer table="agreement" type="delete" id={item.id} />
        </div>
      </td>
    </tr>
  );

  return (
    <Card className="flex-1 bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <CardHeader>
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle className="text-xl font-semibold">Agreements</CardTitle>
          <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
            <TableSearch placeholder="Search by title..." />
            <form className="flex gap-2">
              {statusOptions.map((opt) => (
                <Button
                  key={opt.label}
                  type="submit"
                  variant={status === opt.value ? "default" : "outline"}
                  name="status"
                  value={opt.value || "ALL"}
                  className="text-xs px-3 py-1"
                >
                  {opt.label}
                </Button>
              ))}
            </form>
            <FormContainer table="agreement" type="create" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Mobile View - Cards */}
        <div className="grid gap-4 md:hidden">
          {data.map((item: any) => (
            <div
              key={item.id}
              className="p-4 rounded-lg shadow-md bg-gray-50 dark:bg-gray-800"
            >
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ref #: {item.refNumber}
                  </p>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Status: <Badge>{item.status}</Badge>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Date: {new Date(item.date).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Notary: {item.notaryOfficer?.name}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    title="View agreement"
                    disabled
                  >
                    <Eye size={16} />
                  </Button>
                  <FormContainer table="agreement" type="delete" id={item.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* Desktop View - Table */}
        <div className="hidden overflow-x-auto md:block">
          <Table<any> columns={columns} renderRow={renderRow} data={data} />
        </div>
        <Pagination count={count} itemsPerPage={ITEMS_PER_PAGE} />
      </CardContent>
    </Card>
  );
};

export default AgreementsPage;
