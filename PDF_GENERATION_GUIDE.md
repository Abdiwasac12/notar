# PDF Generation Guide

This guide explains how to use the PDF generation functionality in your notary application.

## Overview

The application uses `@react-pdf/renderer` to generate PDF documents for vehicle sale agreements. The PDF generation can be done in two environments:

1. **Web Environment**: For downloading PDFs in the browser
2. **Server Environment**: For saving PDFs to the file system

## Components

### 1. AgreementPDF Component (`src/components/AgreementPDF.tsx`)

This is the main PDF document component that defines the layout and content of the agreement PDF.

**Features:**

- Professional layout with proper styling
- Includes all agreement details (parties, vehicle info, signatures, etc.)
- Responsive design for different content lengths
- Custom fonts and styling

### 2. DownloadPDFButton Component (`src/components/DownloadPDFButton.tsx`)

A client-side component that handles PDF download functionality.

**Usage:**

```tsx
<DownloadPDFButton agreementId="agreement-id" />
```

### 3. PDF Utilities (`src/lib/pdfUtils.tsx`)

Utility functions for PDF generation:

- `generatePDFBuffer()`: Creates PDF buffer for API responses
- `savePDFToFile()`: Saves PDF to the file system

## API Endpoints

### GET `/api/agreements/[id]/pdf`

Generates and returns a PDF file for download.

**Response:**

- Content-Type: `application/pdf`
- Content-Disposition: `attachment; filename="agreement-{refNumber}.pdf"`

## Usage Examples

### 1. Download PDF in Browser

The agreement page automatically includes a download button that triggers PDF generation:

```tsx
// In src/app/agreements/[id]/page.tsx
<DownloadPDFButton agreementId={id} />
```

### 2. Save PDF to File System

Use the utility function to save PDFs to the server:

```typescript
import { savePDFToFile } from "@/lib/pdfUtils";

const result = await savePDFToFile({
  agreement,
  buyers,
  sellers,
  witnesses,
  sureties,
  outputPath: "./public/pdfs",
  filename: `agreement-${agreement.refNumber}.pdf`,
});

if (result.success) {
  console.log(`PDF saved to: ${result.path}`);
}
```

### 3. Generate PDF Buffer

For API responses or streaming:

```typescript
import { generatePDFBuffer } from "@/lib/pdfUtils";

const result = await generatePDFBuffer({
  agreement,
  buyers,
  sellers,
  witnesses,
  sureties,
});

if (result.success) {
  const pdfBuffer = result.buffer;
  // Use buffer for API response or further processing
}
```

### 4. Example Script

Run the example script to test PDF generation:

```bash
npx tsx scripts/generate-pdf-example.ts
```

## File Structure

```
src/
├── components/
│   ├── AgreementPDF.tsx          # PDF document component
│   └── DownloadPDFButton.tsx     # Download button component
├── lib/
│   └── pdfUtils.tsx              # PDF utility functions
├── app/
│   ├── agreements/[id]/
│   │   └── page.tsx              # Agreement view page
│   └── api/agreements/[id]/pdf/
│       └── route.ts              # PDF generation API
└── scripts/
    └── generate-pdf-example.ts   # Example script
```

## Customization

### Styling

Modify the styles in `AgreementPDF.tsx` to customize the PDF appearance:

```typescript
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: "#ffffff",
    padding: 40,
    fontFamily: "Inter",
  },
  // Add more styles...
});
```

### Content

Update the content structure in `AgreementPDF.tsx` to include additional fields or modify the layout.

### Fonts

Register custom fonts in `AgreementPDF.tsx`:

```typescript
Font.register({
  family: "CustomFont",
  src: "/path/to/font.ttf",
});
```

## Error Handling

The PDF generation includes comprehensive error handling:

- Database connection errors
- PDF generation failures
- File system errors
- Network errors for downloads

## Performance Considerations

- PDF generation is CPU-intensive, consider caching for frequently accessed documents
- Large documents may take time to generate
- Consider implementing progress indicators for better UX

## Troubleshooting

### Common Issues

1. **Font Loading Errors**: Ensure font files are accessible and properly registered
2. **Memory Issues**: Large documents may require more memory allocation
3. **File System Permissions**: Ensure write permissions for saving PDFs

### Debug Mode

Enable debug logging by checking console output for detailed error messages.

## Dependencies

- `@react-pdf/renderer`: Core PDF generation library
- `fs`: File system operations (Node.js)
- `path`: Path manipulation utilities

## Security Considerations

- Validate all input data before generating PDFs
- Implement proper authentication for PDF generation endpoints
- Sanitize file names and paths to prevent directory traversal attacks
- Consider rate limiting for PDF generation endpoints
