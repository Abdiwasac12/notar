import { db } from "@/lib/db";
import { Prisma, Participant } from "@prisma/client";
import Image from "next/image";
import FormContainer from "@/components/ui/FormContainer";
import TableSearch from "@/components/ui/TableSearch";
import Pagination from "@/components/ui/Pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Table from "@/components/ui/table";

type ParticipantList = Participant & {
  client: { id: string; name: string };
};
const ITEMS_PER_PAGE = 4;

const ParticipantsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const params = await searchParams;
  const { page = "1", search } = params;
  const currentPage = parseInt(page);

  const query: Prisma.ParticipantWhereInput = search
    ? { name: { contains: search, mode: "insensitive" } }
    : {};

  const [data, count, clients] = await db.$transaction([
    db.participant.findMany({
      where: query,
      take: ITEMS_PER_PAGE,
      skip: ITEMS_PER_PAGE * (currentPage - 1),
      orderBy: { id: "desc" },
      include: { client: true },
    }),
    db.participant.count({ where: query }),
    db.client.findMany({ select: { id: true, name: true } }),
  ]);

  const columns = [
    { header: "Participant Info", accessor: "info" },
    { header: "Role", accessor: "role" },
    { header: "Client", accessor: "client" },
    { header: "Actions", accessor: "actions" },
  ];

  const renderRow = (item: ParticipantList) => (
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
        </div>
      </td>
      <td className="p-4">
        {item.role.charAt(0) + item.role.slice(1).toLowerCase()}
      </td>
      <td className="p-4">{item.client?.name || "-"}</td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <FormContainer
            table="participant"
            type="update"
            id={item.id}
            defaultValues={{
              id: item.id,
              name: item.name,
              role: item.role,
              image: item.image,
              clientId: item.clientId,
            }}
          />
          <FormContainer table="participant" type="delete" id={item.id} />
        </div>
      </td>
    </tr>
  );

  return (
    <Card className="flex-1 bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <CardHeader>
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle className="text-xl font-semibold">Participants</CardTitle>
          <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
            <TableSearch placeholder="Search by name..." />
            <FormContainer table="participant" type="create" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table<Participant & { client: { id: string; name: string } }>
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

export default ParticipantsPage;
