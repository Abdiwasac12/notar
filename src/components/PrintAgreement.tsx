"use client";

import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";

interface PrintAgreementProps {
  children: React.ReactNode;
  agreementRef?: string;
}

export function PrintAgreement({
  children,
  agreementRef,
}: PrintAgreementProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Agreement-${agreementRef || "Document"}`,
    pageStyle: `
      @media print {
        @page {
          margin: 20mm;
          size: A4;
        }
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .no-print {
          display: none !important;
        }
      }
    `,
  });

  return (
    <div className="space-y-4">
      {/* Print Controls */}
      <div className="flex gap-2 no-print">
        <Button onClick={handlePrint} className="flex items-center gap-2">
          <Printer className="w-4 h-4" />
          Print Agreement
        </Button>
        <Button
          variant="outline"
          onClick={handlePrint}
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Save as PDF
        </Button>
      </div>

      {/* Printable Content */}
      <div ref={printRef} className="print-content">
        {children}
      </div>
    </div>
  );
}
