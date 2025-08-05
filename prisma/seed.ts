import { PrismaClient, ParticipantRole } from "./generated/client";
import { withAccelerate } from "@prisma/extension-accelerate";

const prisma = new PrismaClient().$extends(withAccelerate());

const participantRoles: ParticipantRole[] = [
  "BUYER",
  "SELLER",
  "WITNESS",
  "SURETY",
];

async function main() {
  // Create 5 NotaryOfficers
  const notaryOfficers = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.notaryOfficer.create({
        data: {
          name: `Notary Officer ${i + 1}`,
          office: `Office ${i + 1}`,
        },
      })
    )
  );

  // Create 5 Clients
  const clients = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.client.create({
        data: {
          name: `Client ${i + 1}`,
          phone: `555-000${i + 1}`,
          address: `Address ${i + 1}`,
          email: `client${i + 1}@example.com`,
          image: null,
        },
      })
    )
  );

  // Create 5 Participants, each linked to a client
  const participants = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.participant.create({
        data: {
          name: `Participant ${i + 1}`,
          role: participantRoles[i % participantRoles.length],
          image: null,
          client: { connect: { id: clients[i].id } },
        },
      })
    )
  );

  // Create 5 Agreements, each linked to a notary officer
  const agreements = await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.agreement.create({
        data: {
          title: `Agreement ${i + 1}`,
          subject: `Subject ${i + 1}`,
          refNumber: `REF${i + 1}`,
          date: new Date(),
          transactionDetails: `Transaction details ${i + 1}`,
          vehicleType: i % 2 === 0 ? "Car" : "Truck",
          modelYear: 2020 + i,
          chassisNumber: `CHASSIS${i + 1}`,
          plateNumber: `PLATE${i + 1}`,
          notaryOfficer: { connect: { id: notaryOfficers[i].id } },
        },
      })
    )
  );

  // Create 5 AgreementParticipants, linking agreements and participants
  await Promise.all(
    Array.from({ length: 5 }).map((_, i) =>
      prisma.agreementParticipant.create({
        data: {
          agreement: { connect: { id: agreements[i].id } },
          participant: { connect: { id: participants[i].id } },
          role: participantRoles[i % participantRoles.length],
        },
      })
    )
  );

  console.log("Seeded 5 records for each model!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
