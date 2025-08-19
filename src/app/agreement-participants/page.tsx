import { db } from "@/lib/db";
import { Prisma, AgreementParticipant } from "@prisma/client";
import AgreementParticipantCard from "@/components/AgreementParticipantCard";
import TableSearch from "@/components/ui/TableSearch";
import Pagination from "@/components/ui/Pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Table from "@/components/ui/table";
import FormContainer from "@/components/ui/FormContainer";

const ITEMS_PER_PAGE = 4;

type AgreementParticipantList = AgreementParticipant & {
  agreement: { id: string; subject: string };
  participant: { id: string; name: string };
};

const AgreementParticipantsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const params = await searchParams;
  const { page = "1", search } = params;
  const currentPage = parseInt(page);

  let query: Prisma.AgreementParticipantWhereInput = {};
  if (search) {
    const validRoles = ["BUYER", "SELLER", "WITNESS", "SURETY"];
    const roleMatch = validRoles.find(
      (role) => role.toLowerCase() === search.toLowerCase()
    );

    // Build the OR array step by step
    const orArray: Prisma.AgreementParticipantWhereInput[] = [
      { agreement: { subject: { contains: search, mode: "insensitive" } } },
      { participant: { name: { contains: search, mode: "insensitive" } } },
    ];
    if (roleMatch) {
      orArray.push({ role: roleMatch as any });
    }

    query = { OR: orArray };
  }

  const [data, count] = await db.$transaction([
    db.agreementParticipant.findMany({
      where: query,
      take: ITEMS_PER_PAGE,
      skip: ITEMS_PER_PAGE * (currentPage - 1),
      orderBy: { id: "desc" },
      include: {
        agreement: { select: { id: true, subject: true } },
        participant: { select: { id: true, name: true } },
      },
    }),
    db.agreementParticipant.count({ where: query }),
  ]);

  const columns = [
    { header: "Agreement", accessor: "agreement" },
    { header: "Participant", accessor: "participant" },
    { header: "Role", accessor: "role" },
    { header: "Actions", accessor: "actions" },
  ];

  const renderRow = (item: AgreementParticipantList) => (
    <tr
      key={item.id}
      className="even:bg-gray-50 dark:even:bg-gray-800 text-sm hover:bg-gray-100 dark:hover:bg-gray-700"
    >
      <td className="p-4">{item.agreement?.subject || "-"}</td>
      <td className="p-4">{item.participant?.name || "-"}</td>
      <td className="p-4">
        {item.role.charAt(0) + item.role.slice(1).toLowerCase()}
      </td>
      <td className="p-4">
        <div className="flex items-center gap-2">
          <FormContainer
            table="agreementParticipant"
            type="update"
            id={item.id}
            defaultValues={{
              id: item.id,
              agreementId: item.agreement?.id,
              participantId: item.participant?.id,
              role: item.role,
            }}
          />
          <FormContainer
            table="agreementParticipant"
            type="delete"
            id={item.id}
          />
        </div>
      </td>
    </tr>
  );

  return (
    <Card className="flex-1 bg-white p-4 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <CardHeader>
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle className="text-xl font-semibold">
            Agreement Participants
          </CardTitle>
          <div className="flex w-full flex-col items-center gap-4 md:w-auto md:flex-row">
            <TableSearch placeholder="Search by agreement, participant, or role..." />
            <FormContainer table="agreementParticipant" type="create" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Mobile View - Cards */}
        <div className="grid gap-4 md:hidden">
          {(data as AgreementParticipantList[]).map((item) => (
            <AgreementParticipantCard key={item.id} item={item} />
          ))}
        </div>

        {/* Desktop View - Table */}
        <div className="hidden overflow-x-auto md:block">
          <Table<AgreementParticipantList>
            columns={columns}
            renderRow={renderRow}
            data={data as AgreementParticipantList[]}
          />
        </div>
        <Pagination count={count} itemsPerPage={ITEMS_PER_PAGE} />
      </CardContent>
    </Card>
  );
};

export default AgreementParticipantsPage;
