import { useRef } from "react";
import { useReactToPrint } from "react-to-print";

interface UsePrintOptions {
  documentTitle?: string;
  onBeforePrint?: () => void;
  onAfterPrint?: () => void;
  onPrintError?: (error: any) => void;
}

export function usePrint(options: UsePrintOptions = {}) {
  const printRef = useRef<HTMLDivElement>(null);

  const {
    documentTitle = "Document",
    onBeforePrint,
    onAfterPrint,
    onPrintError,
  } = options;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle,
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

  const print = () => {
    if (onBeforePrint) onBeforePrint();
    handlePrint();
    if (onAfterPrint) onAfterPrint();
  };

  return {
    printRef,
    print,
    handlePrint,
  };
}
