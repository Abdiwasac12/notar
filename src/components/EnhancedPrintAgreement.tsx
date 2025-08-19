"use client";

import { useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/button";
import { Printer, Download, Eye, FileText, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EnhancedPrintAgreementProps {
  children: React.ReactNode;
  agreementRef?: string;
  title?: string;
}

export function EnhancedPrintAgreement({
  children,
  agreementRef,
  title = "Agreement",
}: EnhancedPrintAgreementProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${title}-${agreementRef || "Document"}`,
    onBeforePrint: async () => {
      setIsPrinting(true);
      console.log("Preparing to print...");
    },
    onAfterPrint: () => {
      setIsPrinting(false);
      console.log("Print completed");
    },
    onPrintError: (error: any) => {
      setIsPrinting(false);
      console.error("Print error:", error);
      alert("Print failed. Please try again.");
    },
    pageStyle: `
      @media print {
        @page {
          margin: 20mm;
          size: A4;
        }
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          font-size: 12pt;
          line-height: 1.4;
        }
        .no-print {
          display: none !important;
        }
        .print-content {
          background: white !important;
          color: black !important;
        }
        img {
          max-width: 100% !important;
          height: auto !important;
        }
        * {
          box-shadow: none !important;
        }
      }
    `,
  });

  const handleSaveAsPDF = () => {
    // This will trigger the browser's "Save as PDF" option
    handlePrint();
  };

  const handlePrintPreview = () => {
    setShowPreview(!showPreview);
  };

  return (
    <div className="space-y-4">
      {/* Enhanced Print Controls */}
      <div className="flex gap-2 no-print">
        <Button
          onClick={handlePrint}
          disabled={isPrinting}
          className="flex items-center gap-2"
        >
          <Printer className="w-4 h-4" />
          {isPrinting ? "Printing..." : "Print Agreement"}
        </Button>

        <Button
          variant="outline"
          onClick={handleSaveAsPDF}
          disabled={isPrinting}
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Save as PDF
        </Button>

        <Button
          variant="outline"
          onClick={handlePrintPreview}
          className="flex items-center gap-2"
        >
          <Eye className="w-4 h-4" />
          {showPreview ? "Hide Preview" : "Print Preview"}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Options
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" />
              Print Now
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSaveAsPDF}>
              <FileText className="w-4 h-4 mr-2" />
              Save as PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handlePrintPreview}>
              <Eye className="w-4 h-4 mr-2" />
              Print Preview
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Print Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold">Print Preview</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPreview(false)}
              >
                Close
              </Button>
            </div>
            <div className="p-4 overflow-auto max-h-[calc(90vh-80px)]">
              <div className="bg-white border rounded-lg p-8 shadow-sm">
                {children}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Content */}
      <div ref={printRef} className="print-content">
        {children}
      </div>
    </div>
  );
}
