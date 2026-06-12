import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

export interface AadhaarData {
  name: string;
  dob: string;
  age?: number;
  gender: string;
  address: string;
  aadhaarNumber?: string;
  photo?: string;
  fatherName?: string;
  mobileNumber?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AadhaarQrScannerService {

  // Decode Old Aadhaar QR (XML format)
  decodeOldQR(qrData: string): AadhaarData | null {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(qrData, 'text/xml');

      const root = xmlDoc.documentElement;
      const uid = root.getAttribute('uid') || '';
      const name = root.getAttribute('name') || '';
      const dob = root.getAttribute('dob') || '';
      const gender = root.getAttribute('gender') || '';
      const co = root.getAttribute('co') || '';
      const house = root.getAttribute('house') || '';
      const street = root.getAttribute('street') || '';
      const lm = root.getAttribute('lm') || '';
      const loc = root.getAttribute('loc') || '';
      const vtc = root.getAttribute('vtc') || '';
      const po = root.getAttribute('po') || '';
      const dist = root.getAttribute('dist') || '';
      const state = root.getAttribute('state') || '';
      const pc = root.getAttribute('pc') || '';

      const address = [co, house, street, lm, loc, vtc, po, dist, state, pc]
        .filter(x => x).join(', ');

      const age = this.calculateAge(dob);

      return {
        name,
        dob,
        age,
        gender,
        address,
        aadhaarNumber: this.maskAadhaar(uid)
      };
    } catch (error) {
      console.error('Error decoding old QR:', error);
      return null;
    }
  }

  // Decode New Secure QR (Encrypted format)
  decodeSecureQR(qrData: string): AadhaarData | null {
    try {
      // Try to parse as pipe-delimited format first
      const fields = qrData.split('|');

      if (fields.length >= 3) {
        // Format: version|data or direct pipe-delimited
        let dataFields = fields;

        // If first field is a number, it's version
        if (!isNaN(parseInt(fields[0])) && fields[0].length < 5) {
          // Try to decode base64 data
          try {
            const encodedData = fields[1];
            const decodedBytes = atob(encodedData);
            const byteArray = new Uint8Array(decodedBytes.length);
            for (let i = 0; i < decodedBytes.length; i++) {
              byteArray[i] = decodedBytes.charCodeAt(i);
            }
            const dataString = new TextDecoder().decode(byteArray);
            dataFields = dataString.split('|');
          } catch (e) {
            console.log('Not base64, using direct fields');
          }
        }

        // Extract data from fields
        let name = '', dob = '', gender = '', address = '';

        // Try different field positions
        for (let i = 0; i < dataFields.length; i++) {
          const field = dataFields[i].trim();

          // Detect DOB (DD-MM-YYYY or DD/MM/YYYY)
          if (/\d{2}[-\/]\d{2}[-\/]\d{4}/.test(field)) {
            dob = field;
          }
          // Detect Gender (M/F/MALE/FEMALE)
          else if (/^(M|F|MALE|FEMALE)$/i.test(field)) {
            gender = field.toUpperCase();
          }
          // Detect Name (alphabetic with spaces)
          else if (/^[A-Za-z\s]{3,}$/.test(field) && !name) {
            name = field;
          }
          // Address (longer text)
          else if (field.length > 10 && !address) {
            address = field;
          }
        }

        // If still no data, try positional extraction
        if (!name && dataFields.length > 2) name = dataFields[2];
        if (!dob && dataFields.length > 3) dob = dataFields[3];
        if (!gender && dataFields.length > 4) gender = dataFields[4];
        if (!address && dataFields.length > 5) address = dataFields.slice(5).join(', ');
        if (name || dob) {
          return {
            name,
            dob,
            age: this.calculateAge(dob),
            gender,
            address
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error decoding secure QR:', error);
      return null;
    }
  }

  // Auto-detect and decode
  decodeAadhaarQR(qrData: string): AadhaarData | null {
    if (!qrData) return null;

    // Check if it's old XML format
    if (qrData.includes('<PrintLetterBarcodeData') || qrData.includes('<?xml')) {
      return this.decodeOldQR(qrData);
    }

    // Check if it's Secure QR (contains pipe delimiter)
    if (qrData.includes('|')) {
      return this.decodeSecureQR(qrData);
    }

    // Try as plain text with line breaks
    if (qrData.includes('\n') || qrData.includes('\r')) {
      return this.decodeTextFormat(qrData);
    }
    return null;
  }

  // Decode plain text format
  private decodeTextFormat(qrData: string): AadhaarData | null {
    try {
      const lines = qrData.split(/[\r\n]+/).map(l => l.trim()).filter(l => l);

      let name = '', dob = '', gender = '', address = '';

      for (const line of lines) {
        // Detect DOB
        if (/\d{2}[-\/]\d{2}[-\/]\d{4}/.test(line)) {
          dob = line.match(/\d{2}[-\/]\d{2}[-\/]\d{4}/)[0];
        }
        // Detect Gender
        else if (/^(M|F|MALE|FEMALE)$/i.test(line)) {
          gender = line.toUpperCase();
        }
        // Detect Name (first alphabetic line)
        else if (/^[A-Za-z\s]{3,}$/.test(line) && !name) {
          name = line;
        }
        // Address (longer lines)
        else if (line.length > 15 && !address) {
          address = line;
        }
      }

      if (name || dob) {
        return {
          name,
          dob,
          age: this.calculateAge(dob),
          gender,
          address
        };
      }

      return null;
    } catch (error) {
      console.error('Error decoding text format:', error);
      return null;
    }
  }

  private calculateAge(dob: string): number {
    if (!dob) return 0;

    // Handle different date formats
    let birthDate: Date;

    if (dob.includes('-')) {
      // Format: DD-MM-YYYY or YYYY-MM-DD
      const parts = dob.split('-');
      if (parts[0].length === 4) {
        birthDate = new Date(dob);
      } else {
        birthDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      }
    } else if (dob.includes('/')) {
      // Format: DD/MM/YYYY
      const parts = dob.split('/');
      birthDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    } else {
      birthDate = new Date(dob);
    }

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  private maskAadhaar(aadhaar: string): string {
    if (!aadhaar || aadhaar.length < 12) return aadhaar;
    return 'XXXX-XXXX-' + aadhaar.slice(-4);
  }

  // Detect if OCR text is from Aadhaar front image
  isAadhaarFrontImage(ocrText: string): boolean {
    if (!ocrText) return false;

    const lowerText = ocrText.toLowerCase();

    // Check for "Government of India" - strong indicator of front image
    const hasGovernmentOfIndia = lowerText.includes('government of india') ||
      lowerText.includes('govt of india') ||
      lowerText.includes('government') && lowerText.includes('india');

    // Check for other front image keywords
    const frontKeywords = [
      'dob', 'date of birth', 'male', 'female', 'gender',
      'aadhaar', 'unique identification', 'uid'
    ];

    const frontKeywordCount = frontKeywords.filter(keyword =>
      lowerText.includes(keyword)
    ).length;

    // If "Government of India" found, it's definitely front image
    if (hasGovernmentOfIndia) {
      return true;
    }

    // If multiple front keywords found, likely front image
    if (frontKeywordCount >= 2) {
      return true;
    }
    return false;
  }

  // Extract specific data from Aadhaar images and store in object
  extractAadhaarData(ocrText: string, imageType: 'front' | 'back'): any {

    const extractedData: any = {};
    const lines = ocrText.split('\n').filter(line => line.trim().length > 1);

    if (imageType === 'front') {
      // Extract from Front Image: Name, DOB, Gender, Aadhaar Number

      // 1. Extract Name: SONU KUMAR
      for (const line of lines) {
        const trimmedLine = line.trim();
        // Skip headers and Hindi text
        if (trimmedLine.toLowerCase().includes('government') ||
          trimmedLine.toLowerCase().includes('india') ||
          trimmedLine.toLowerCase().includes('aadhaar') ||
          trimmedLine.includes('भारत') ||
          trimmedLine.length < 4) {
          continue;
        }

        // Look for name pattern (only English letters and spaces)
        const nameMatch = trimmedLine.match(/^([A-Z][A-Za-z\s]{3,})$/);
        if (nameMatch && !extractedData.name) {
          let name = nameMatch[1].trim();
          // Fix OCR errors
          name = name.replace(/KUNMAR/gi, 'KUMAR');
          extractedData.name = name;

          // Split into first and last name
          const nameParts = name.split(' ');
          extractedData.firstName = nameParts[0] || '';
          extractedData.lastName = nameParts[nameParts.length - 1] || '';
          break;
        }
      }

      // 2. Extract DOB: 10/01/1998
      const dobMatch = ocrText.match(/DOB\s*[:\s]\s*(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/i);
      if (dobMatch) {
        extractedData.dob = `${dobMatch[1]}/${dobMatch[2]}/${dobMatch[3]}`;
      }

      // 3. Extract Gender: MALE
      if (ocrText.toLowerCase().includes('male') && !ocrText.toLowerCase().includes('female')) {
        extractedData.gender = 'MALE';
      } else if (ocrText.toLowerCase().includes('female')) {
        extractedData.gender = 'FEMALE';
      }

      // 4. Extract Aadhaar Number: 4637 0601 6721
      const aadhaarMatch = ocrText.match(/(\d{4})\s*(\d{4})\s*(\d{4})/);
      if (aadhaarMatch) {
        extractedData.aadhaarNumber = `${aadhaarMatch[1]} ${aadhaarMatch[2]} ${aadhaarMatch[3]}`;
      }

    } else if (imageType === 'back') {
      // Extract from Back Image: Address, Pincode

      let addressLines = [];

      // 1. Extract Address: S/O. Sri Raj Kumar Sahani, SHIVAJINAGAR, ALBAGH, BASANTGANJ, ward no 22, Darbhanga, Darbhanga, Bihar
      for (const line of lines) {
        const trimmedLine = line.trim();
        const lowerLine = trimmedLine.toLowerCase();

        // Skip headers and unwanted lines
        if (lowerLine.includes('government') ||
          lowerLine.includes('india') ||
          lowerLine.includes('aadhaar') ||
          lowerLine.includes('unique') ||
          lowerLine.includes('identification') ||
          lowerLine.includes('authority') ||
          trimmedLine.length < 5) {
          continue;
        }

        // Collect meaningful address lines
        if (trimmedLine.length >= 5 && trimmedLine.length <= 100) {
          // Check if line contains mostly English characters
          const englishChars = trimmedLine.match(/[A-Za-z0-9\s,.-]/g);
          if (englishChars && englishChars.length / trimmedLine.length > 0.6) {
            addressLines.push(trimmedLine);
          }
        }
      }

      // Combine address lines
      if (addressLines.length > 0) {
        extractedData.address = addressLines.slice(0, 4).join(', '); // Take max 4 lines
      }

      // 2. Extract Pincode: 846004
      const pincodeMatch = ocrText.match(/\b(\d{6})\b/);
      if (pincodeMatch) {
        extractedData.pincode = pincodeMatch[1];
      }
    }
    return extractedData;
  }

  // Extract Name, DOB, Gender & Address from Aadhaar OCR text
  extractAadhaarOcrData(ocrText: string): { name: string; dob: string; gender: string; address: string; pincode: string; aadhaarNumber: string } {
    const result = { name: '', dob: '', gender: '', address: '', pincode: '', aadhaarNumber: '' };
    if (!ocrText) return result;

    const lines = ocrText.split('\n').map(l => l.trim()).filter(l => l.length > 1);
    const fullText = ocrText.toLowerCase();

    // Extract DOB
    const dobMatch = ocrText.match(/(?:DOB|Date\s*of\s*Birth|Birth|जन्म\s*तिथि)\s*[:\s]*\s*(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/i)
      || ocrText.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
    if (dobMatch) {
      result.dob = `${dobMatch[1]}/${dobMatch[2]}/${dobMatch[3]}`;
    }

    // Fallback: if DOB not found, find line with DOB keyword and extract digits
    if (!result.dob) {
      for (const line of lines) {
        const lower = line.toLowerCase();
        if (lower.includes('dob') || lower.includes('date of birth') || line.includes('जन्म')) {
          const digits = line.replace(/\D/g, '');
          // 8 digits = DDMMYYYY
          if (digits.length >= 8) {
            const dd = digits.substring(0, 2);
            const mm = digits.substring(2, 4);
            const yyyy = digits.substring(4, 8);
            const day = parseInt(dd), month = parseInt(mm), year = parseInt(yyyy);
            if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2099) {
              result.dob = `${dd}/${mm}/${yyyy}`;
              break;
            }
          }
        }
      }
    }

    // Extract Gender
    if (fullText.includes('female') || fullText.includes('महिला')) {
      result.gender = 'FEMALE';
    } else if (fullText.includes('male') || fullText.includes('पुरुष')) {
      result.gender = 'MALE';
    } else if (/\btransgender\b/i.test(ocrText)) {
      result.gender = 'OTHER';
    }

    // Extract Name - find English name between "Government of India" and DOB line
    let govLineIdx = -1;
    let dobLineIdx = -1;
    for (let i = 0; i < lines.length; i++) {
      const lower = lines[i].toLowerCase();
      if (govLineIdx === -1 && (lower.includes('government') || lower.includes('india'))) {
        govLineIdx = i;
      }
      if (dobLineIdx === -1 && (lower.includes('dob') || /\d{1,2}[:\/-]\d{1,2}[:\/-]\d{2,4}/.test(lines[i]))) {
        dobLineIdx = i;
      }
    }

    // Name is the English line between govLine and dobLine (skip Hindi/garbage)
    const endIdx = dobLineIdx > govLineIdx ? dobLineIdx : lines.length;
    if (govLineIdx >= 0) {
      for (let i = govLineIdx + 1; i < endIdx; i++) {
        const trimmed = lines[i].trim();
        console.log('callllllllllllll', trimmed)
        if (trimmed.length < 3) continue;
        if (/^[\u0900-\u097F\s]+$/.test(trimmed)) continue; // skip pure Hindi
        // Extract 2+ English capital words (e.g. "SONU KUMAR")
        const nameMatch = trimmed.match(/([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)+)/);
        if (nameMatch && nameMatch[1].length >= 4) {
          result.name = this.fixNameOcrErrors(nameMatch[1].trim());
          break;
        }
      }
    }

    // Fallback: if name not found, take the line just before DOB line and extract English text
    if (!result.name && dobLineIdx > 0) {
      const prevLine = lines[dobLineIdx - 1].trim();
      const englishParts = prevLine.match(/[A-Za-z]+/g);
      if (englishParts) {
        // let str: any = englishParts;
        // str = str.trim().slice(2, -2).trim();
        let str = englishParts.filter(word => word.length > 2);
        result.name = this.fixNameOcrErrors(str.join(' ').toUpperCase());
      }
    }

    // Extract Address - collect lines from back side
    const addressLines: string[] = [];
    let addressStarted = false;
    for (const line of lines) {
      const lower = line.toLowerCase();
      if (lower.includes('address') || lower.includes('पता') || lower.includes('s/o') || lower.includes('d/o') || lower.includes('w/o') || lower.includes('c/o')) {
        addressStarted = true;
        const afterColon = line.replace(/^.*?[:\s]+(.*)/i, '$1').trim();
        if (afterColon.length > 3) addressLines.push(afterColon);
        continue;
      }
      if (addressStarted && line.length >= 5 && line.length <= 100) {
        const englishRatio = (line.match(/[A-Za-z0-9\s,.-]/g) || []).length / line.length;
        if (englishRatio > 0.5) addressLines.push(line);
      }
    }
    if (addressLines.length > 0) {
      result.address = addressLines.slice(0, 5).join(', ');
    }

    // Extract Pincode
    const pincodeMatch = ocrText.match(/\b(\d{6})\b/);
    if (pincodeMatch) result.pincode = pincodeMatch[1];

    // Extract Aadhaar Number
    const aadhaarMatch = ocrText.match(/(\d{4})\s+(\d{4})\s+(\d{4})/);
    if (aadhaarMatch) result.aadhaarNumber = `${aadhaarMatch[1]} ${aadhaarMatch[2]} ${aadhaarMatch[3]}`;

    return result;
  }

  // Fix common OCR errors in names
  private fixNameOcrErrors(name: string): string {
    const corrections = {
      'KUNMAR': 'KUMAR',
      'KUNARI': 'KUMARI',
      'SINCH': 'SINGH',
      'SHARNA': 'SHARMA',
      'CUPTA': 'GUPTA',
      'AGARVAL': 'AGARWAL',
      'JAIN': 'JAIN',
      'YADAV': 'YADAV',
      'PANDEY': 'PANDEY',
      'TIWARI': 'TIWARI',
      'MISHRA': 'MISHRA'
    };

    let correctedName = name;

    // Apply corrections
    Object.keys(corrections).forEach(error => {
      const correction = corrections[error];
      correctedName = correctedName.replace(new RegExp(error, 'gi'), correction);
    });
    return correctedName;
  }
}
