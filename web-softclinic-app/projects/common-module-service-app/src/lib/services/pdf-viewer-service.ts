import { Injectable } from '@angular/core';
import * as pako from 'pako';

@Injectable({
    providedIn: 'root'
})
export class PdfService {

    // compress Base64 PDF
    compressBase64(base64: string): string {
        const binaryData = Uint8Array.from(atob(base64), c => c.charCodeAt(0)); // Convert Base64 to binary
        const compressed = pako.deflate(binaryData, { level: 9 }); // Compress
        return this.arrayBufferToBase64(compressed);
    }

    // Decompress Base64 PDF
    decompressBase64(compressedBase64: string): string {
        const compressedData = this.base64ToArrayBuffer(compressedBase64); // Convert back to Uint8Array
        const decompressed = pako.inflate(compressedData); // Decompress
        return this.arrayBufferToBase64(decompressed);
    }

    // Convert Base64 to Blob (for PDF Viewer)
    /*   base64ToBlob(base64: string, contentType: string): Blob {
          const byteCharacters = atob(base64);
          const byteNumbers = new Array(byteCharacters.length).fill(0).map((_, i) => byteCharacters.charCodeAt(i));
          const byteArray = new Uint8Array(byteNumbers);
          return new Blob([byteArray], { type: contentType });
      } */


    base64ToBlob(base64: string, contentType: string): Blob {
        const byteCharacters = atob(base64);  // Decode the Base64 string
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);  // Convert each character to a byte
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: contentType });  // Return as a Blob with MIME type
    }

    // Helper to convert ArrayBuffer to Base64
    private arrayBufferToBase64(buffer: Uint8Array): string {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    // Helper to convert Base64 back to ArrayBuffer
    private base64ToArrayBuffer(base64: string): Uint8Array {
        const binary = atob(base64);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes;
    }


}

