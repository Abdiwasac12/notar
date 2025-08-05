import Image from "next/image";

interface AgreementContentProps {
  agreement: any;
  buyers: any[];
  sellers: any[];
  witnesses: any[];
  sureties: any[];
}

export function AgreementContent({
  agreement,
  buyers,
  sellers,
  witnesses,
  sureties,
}: AgreementContentProps) {
  function formatDate(date: Date | string) {
    return new Date(date).toLocaleDateString();
  }

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-900 p-8 rounded shadow mt-8 print:bg-white print:text-black print:shadow-none">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-center flex-1">
          VEHICLE SALE AGREEMENT
        </h2>
      </div>

      <div data-agreement-content>
        <p>
          <strong>Ref:</strong> {agreement.refNumber}
        </p>
        <p>
          <strong>Date:</strong> {formatDate(agreement.date)}
        </p>
        <p>
          <strong>Notary Office:</strong> {agreement.notaryOfficer?.name}{" "}
          {agreement.notaryOfficer?.office &&
            `(${agreement.notaryOfficer.office})`}
        </p>

        <h3 className="text-lg font-semibold mt-6 mb-2">
          Subject: {agreement.subject}
        </h3>

        <h4 className="font-semibold mt-6 mb-2">Parties Involved</h4>
        <div className="flex flex-wrap gap-6 mb-2">
          <div>
            <div className="font-semibold">Seller(s):</div>
            {sellers.length === 0 ? (
              <p className="text-sm text-gray-500">None</p>
            ) : (
              sellers.map((s: any) => (
                <div key={s.id} className="flex items-center gap-2">
                  <Image
                    src={s.participant.image || "/noAvatar.png"}
                    alt={s.participant.name}
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span>{s.participant.client.name}</span>
                </div>
              ))
            )}
          </div>

          <div>
            <div className="font-semibold">Buyer(s):</div>
            {buyers.length === 0 ? (
              <p className="text-sm text-gray-500">None</p>
            ) : (
              buyers.map((b: any) => (
                <div key={b.id} className="flex items-center gap-2">
                  <Image
                    src={b.participant.image || "/noAvatar.png"}
                    alt={b.participant.name}
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span>{b.participant.client.name}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <h4 className="font-semibold mt-6 mb-2">Transaction Details</h4>
        <p>The vehicle is sold. Full payment received.</p>

        <h4 className="font-semibold mt-6 mb-2">Seller Declaration</h4>
        <p>
          I, {sellers.map((s: any) => s.participant.client.name).join(", ")},
          the legal owner(s), confirm selling the vehicle to{" "}
          {buyers.map((b: any) => b.participant.client.name).join(", ")}.
          Ownership and responsibility are transferred.
        </p>

        <h4 className="font-semibold mt-6 mb-2">Buyer Declaration</h4>
        <p>
          I, {buyers.map((b: any) => b.participant.client.name).join(", ")},
          accept full ownership and responsibility of the vehicle.
        </p>

        <h4 className="font-semibold mt-6 mb-2">Vehicle Details</h4>
        <ul className="list-disc pl-6">
          <li>Vehicle Type: {agreement.vehicleType || "-"}</li>
          <li>Model Year: {agreement.modelYear || "-"}</li>
          <li>Chassis Number: {agreement.chassisNumber || "-"}</li>
          <li>Plate Number: {agreement.plateNumber || "-"}</li>
        </ul>

        <h4 className="font-semibold mt-6 mb-2">Signatures</h4>
        {sellers.map((s: any) => (
          <p key={s.id}>
            Seller: {s.participant.client.name} – ______________________
          </p>
        ))}
        {buyers.map((b: any) => (
          <p key={b.id}>
            Buyer: {b.participant.client.name} – ______________________
          </p>
        ))}

        <h4 className="font-semibold mt-6 mb-2">Witness(es)</h4>
        {witnesses.length === 0 ? (
          <p>No witnesses listed.</p>
        ) : (
          witnesses.map((w: any) => (
            <div key={w.id} className="flex items-center gap-2">
              <Image
                src={w.participant.image || "/noAvatar.png"}
                alt={w.participant.name}
                width={32}
                height={32}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span>{w.participant.client.name} – ______________________</span>
            </div>
          ))
        )}

        <h4 className="font-semibold mt-6 mb-2">Notary Public Confirmation</h4>
        <p>
          On {formatDate(agreement.date)}, this agreement was signed before
          Notary Officer: {agreement.notaryOfficer?.name}
        </p>
        <p className="mt-4">Signature & Stamp: ______________________</p>
      </div>
    </div>
  );
}
