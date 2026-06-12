import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PdfService } from '../../services/pdf-viewer-service';
declare let mammoth: any;


@Component({
  selector: 'hr-file-viewer',
  templateUrl: './file-viewer.component.html',
  styleUrls: ['./file-viewer.component.css']
})
export class FileViewerComponent implements OnInit {

  @Input() base64String: string = ''; // Input Base64 string
  @Input() fileType: string = ''; // Can be 'image', 'pdf', 'video', etc.

  fileUrl: SafeResourceUrl = ''; // Safe URL for displaying the file
  pdfSrc: string | null = null; // PDF file URL
  compressedBase64: string | null = null; // Compressed Base64 string
  viewer: string = "google"; // Default viewer (Google Docs for DOCX files)

  constructor(
    private sanitizer: DomSanitizer,
    private pdfService: PdfService
  ) { }

  async ngOnInit() {
    const processedBase64 = this.base64String.split(',')[1]; // Clean Base64 (strip data URI part)

    // Compress Base64 (optional step)
    this.compressedBase64 = this.pdfService.compressBase64(processedBase64);
    console.log('Compressed Base64 Length:', this.compressedBase64.length);

    // Decompress Base64
    const decompressedBase64 = this.pdfService.decompressBase64(this.compressedBase64);
    console.log('Decompressed Base64 Length:', decompressedBase64.length);

    // Handle PDF file type
    if (this.fileType.toLowerCase() === 'pdf') {
      const blob = this.pdfService.base64ToBlob(decompressedBase64, 'application/pdf');
      this.pdfSrc = URL.createObjectURL(blob); // Set as PDF source
      console.log("Generated PDF Blob URL:", this.pdfSrc);
    }

    // Handle DOCX file type
    if (this.fileType.toLowerCase() === 'docx') {
      const blob = this.pdfService.base64ToBlob(processedBase64, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      const reader = new FileReader();
      reader.onload = async (event: any) => {
        const arrayBuffer = event.target.result;
        const docxData = await mammoth.convertToHtml({ arrayBuffer: arrayBuffer });
        // Set the HTML content for DOCX display
        this.fileUrl = this.sanitizer.bypassSecurityTrustHtml(docxData.value);
      };
      reader.readAsArrayBuffer(blob);
    }

    if (this.fileType.toLowerCase() === 'doc') {
      const link = document.createElement('a');
      link.href = this.fileUrl.toString(); // Use the Blob URL for the download
      link.download = 'file.doc'; // Specify the filename for download
      link.click();
    }

    // Handle XLSX, PPTX or other file types
    else if (this.fileType.toLowerCase() === 'xlsx') {
      this.viewer = 'office';
      this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfSrc);
    } else {
      // Handle other file types (image, video, etc.)
      this.fileUrl = this.sanitizeUrl(`data:${this.getMimeType(this.base64String, this.fileType)};base64,${processedBase64}`);
    }
  }

  // Get the appropriate MIME type for the file
  getMimeType(base64: string, fileType: string): string {
    return this.fileTypeToMimeType(fileType);
  }

  // Mapping file type to MIME type
  fileTypeToMimeType(fileType: string): string {
    switch (fileType.toLowerCase()) {
      case 'image':
        return 'image/png'; // Adjust accordingly (png, jpeg, etc.)
      case 'pdf':
        return 'application/pdf';
      case 'video':
        return 'video/mp4'; // Adjust accordingly (mp4, webm, etc.)
      case 'text':
        return 'text/plain';
      case 'doc':
      case 'docx':
        return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'; // Correct MIME type
      case 'xls':
      case 'xlsx':
        return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      case 'ppt':
      case 'pptx':
        return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
      default:
        return 'application/octet-stream';
    }
  }

  // Sanitize the URL for security
  sanitizeUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }
}
