"use client";

import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { usePrint } from "@/hooks/usePrint";

interface PrintButtonProps {
  contentRef:
    | React.RefObject<HTMLDivElement>
    | React.MutableRefObject<HTMLDivElement | null>;
  documentTitle?: string;
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  showSaveAsPDF?: boolean;
  className?: string;
}

export function PrintButton({
  contentRef,
  documentTitle = "Document",
  variant = "default",
  size = "default",
  showSaveAsPDF = false,
  className = "",
}: PrintButtonProps) {
  const { handlePrint } = usePrint({
    documentTitle,
    contentRef,
    onBeforePrint: () => console.log("Preparing to print..."),
    onAfterPrint: () => console.log("Print completed"),
  });

  return (
    <div className={`flex gap-2 ${className}`}>
      <Button
        onClick={handlePrint}
        variant={variant}
        size={size}
        className="flex items-center gap-2"
      >
        <Printer className="w-4 h-4" />
        Print
      </Button>

      {showSaveAsPDF && (
        <Button
          onClick={handlePrint}
          variant="outline"
          size={size}
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Save as PDF
        </Button>
      )}
    </div>
  );
}
