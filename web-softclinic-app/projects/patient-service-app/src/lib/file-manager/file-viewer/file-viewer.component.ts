import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
declare let mammoth: any;
import * as pako from 'pako';
import { PdfService } from '../../services/pdf-viewer-service';

@Component({
  selector: 'psa-file-viewer',
  templateUrl: './file-viewer.component.html',
  styleUrls: ['./file-viewer.component.css']
})
export class FileViewerComponent {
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
    if (!this.base64String) return;

    // Handle images directly
    if (this.fileType.toLowerCase() === 'image') {
      this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.base64String);
      return;
    }

    // Extract base64 data (handle both data URI and plain base64)
    const processedBase64 = this.base64String.includes(',') ? 
      this.base64String.split(',')[1] : this.base64String;

    // Handle PDF files
    if (this.fileType.toLowerCase() === 'pdf') {
      try {
        const blob = this.pdfService.base64ToBlob(processedBase64, 'application/pdf');
        this.pdfSrc = URL.createObjectURL(blob);
        this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfSrc);
      } catch(error) {
        console.error('Error processing PDF:', error);
      }
      return;
    }

    // Handle DOCX files
    if (this.fileType.toLowerCase() === 'docx') {
      try {
        const blob = this.pdfService.base64ToBlob(processedBase64, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        const reader = new FileReader();
        reader.onload = async (event: any) => {
          try {
            const arrayBuffer = event.target.result;
            const docxData = await mammoth.convertToHtml({ arrayBuffer: arrayBuffer });
            this.fileUrl = this.sanitizer.bypassSecurityTrustHtml(docxData.value);
          } catch(error) {
            console.error('Error converting DOCX:', error);
          }
        };
        reader.readAsArrayBuffer(blob);
      } catch(error) {
        console.error('Error processing DOCX:', error);
      }
      return;
    }

    // Handle other file types
    const mimeType = this.fileTypeToMimeType(this.fileType);
    this.fileUrl = this.sanitizer.bypassSecurityTrustResourceUrl(`data:${mimeType};base64,${processedBase64}`);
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