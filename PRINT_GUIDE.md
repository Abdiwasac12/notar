# Print Functionality Guide

This guide explains how to use the print functionality implemented with `react-to-print` in the Notar application.

## Overview

The print functionality is implemented with a clear separation between server and client components:

- **Server Components**: Handle data fetching and rendering
- **Client Components**: Handle print interactions and browser APIs

## Components

### 1. PrintAgreement (Basic)

A simple print wrapper component that provides basic print functionality.

```tsx
import { PrintAgreement } from "@/components/PrintAgreement";

<PrintAgreement agreementRef="REF-001">
  <YourContent />
</PrintAgreement>;
```

### 2. EnhancedPrintAgreement (Advanced)

An enhanced version with additional features:

- Print preview modal
- Multiple print options
- Error handling
- Loading states

```tsx
import { EnhancedPrintAgreement } from "@/components/EnhancedPrintAgreement";

<EnhancedPrintAgreement agreementRef="REF-001" title="Vehicle Sale Agreement">
  <YourContent />
</EnhancedPrintAgreement>;
```

### 3. PrintButton (Reusable)

A standalone print button that can be used anywhere:

```tsx
import { PrintButton } from '@/components/PrintButton';

const contentRef = useRef<HTMLDivElement>(null);

<PrintButton
  contentRef={contentRef}
  documentTitle="My Document"
  showSaveAsPDF={true}
/>
<div ref={contentRef}>
  Your printable content
</div>
```

### 4. usePrint Hook

A custom hook for advanced print functionality:

```tsx
import { usePrint } from '@/hooks/usePrint';

const { printRef, print, handlePrint } = usePrint({
  documentTitle: 'My Document',
  onBeforePrint: () => console.log('Starting print...'),
  onAfterPrint: () => console.log('Print completed'),
});

<div ref={printRef}>
  Your content
</div>
<button onClick={print}>Print</button>
```

## Server/Client Separation

### Server Component (AgreementContent.tsx)

```tsx
// Server component - no client-side dependencies
export function AgreementContent({ agreement, buyers, sellers }) {
  return <div className="print-content">{/* Your agreement content */}</div>;
}
```

### Client Component (PrintAgreement.tsx)

```tsx
"use client";

// Client component - handles print interactions
export function PrintAgreement({ children, agreementRef }) {
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Agreement-${agreementRef}`,
  });

  return (
    <div>
      <Button onClick={handlePrint}>Print</Button>
      <div ref={printRef}>{children}</div>
    </div>
  );
}
```

### Page Component

```tsx
// Server component that combines both
export default async function AgreementPage({ params }) {
  const agreement = await db.agreement.findUnique({...});

  return (
    <PrintAgreement agreementRef={agreement.refNumber}>
      <AgreementContent agreement={agreement} />
    </PrintAgreement>
  );
}
```

## Print Styles

The application includes comprehensive print styles in `globals.css`:

```css
@media print {
  @page {
    margin: 20mm;
    size: A4;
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
}
```

## Features

### ✅ Implemented

- [x] Basic print functionality
- [x] Print preview modal
- [x] Save as PDF option
- [x] Custom print styles
- [x] Server/client separation
- [x] Error handling
- [x] Loading states
- [x] Reusable components
- [x] Custom hooks

### 🎯 Best Practices

- **Server Components**: Handle data fetching and static rendering
- **Client Components**: Handle user interactions and browser APIs
- **Print Styles**: Optimized for A4 paper with proper margins
- **Error Handling**: Graceful fallbacks for print failures
- **Accessibility**: Proper ARIA labels and keyboard navigation

## Usage Examples

### Basic Agreement Print

```tsx
// In your agreement page
<EnhancedPrintAgreement agreementRef={agreement.refNumber}>
  <AgreementContent agreement={agreement} />
</EnhancedPrintAgreement>
```

### Custom Print Button

```tsx
const contentRef = useRef<HTMLDivElement>(null);

<PrintButton
  contentRef={contentRef}
  documentTitle="Custom Document"
  showSaveAsPDF={true}
/>
<div ref={contentRef}>
  <h1>My Custom Document</h1>
  <p>This will be printed</p>
</div>
```

### Advanced Print Hook

```tsx
const { printRef, print } = usePrint({
  documentTitle: "Advanced Document",
  onBeforePrint: () => {
    // Show loading spinner
    setIsPrinting(true);
  },
  onAfterPrint: () => {
    // Hide loading spinner
    setIsPrinting(false);
    // Show success message
    toast.success("Document printed successfully!");
  },
});
```

## Browser Compatibility

The print functionality works in all modern browsers:

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge

## Troubleshooting

### Common Issues

1. **Print dialog doesn't open**

   - Check if the contentRef is properly set
   - Ensure the component is mounted

2. **Styles not applied in print**

   - Verify print styles are in globals.css
   - Check for conflicting CSS

3. **Images not printing**
   - Ensure images are loaded before printing
   - Check image URLs are accessible

### Debug Mode

Enable debug logging by adding console.log statements in the print hooks:

```tsx
const { handlePrint } = usePrint({
  onBeforePrint: () => console.log("Print starting..."),
  onAfterPrint: () => console.log("Print completed"),
  onPrintError: (error) => console.error("Print error:", error),
});
```

## Future Enhancements

- [ ] Print queue management
- [ ] Multiple page support
- [ ] Custom print templates
- [ ] Print history tracking
- [ ] Batch printing
- [ ] Print quality settings
