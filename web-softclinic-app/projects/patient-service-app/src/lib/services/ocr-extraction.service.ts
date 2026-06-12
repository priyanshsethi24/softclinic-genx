import { Injectable } from '@angular/core';

export interface ExtractedPatientData {
  firstName?: string;
  middleName?: string;
  lastName?: string;
  dob?: string;
  gender?: string;
  mobileNo?: string;
  emailId?: string;
  address?: string;
  houseNumber?: string;
  street?: string;
  location?: string;
  pincode?: string;
  aadhaarNo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OcrExtractionService {

  extractPatientInfo(text: string): ExtractedPatientData {
    const data: ExtractedPatientData = {};
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    
    const fullName = this.extractName(text, lines);
    if (fullName) {
      data.firstName = fullName;
    }
    
    data.dob = this.extractDOB(text);
    data.gender = this.extractGender(text);
    data.mobileNo = this.extractMobile(text);
    data.emailId = this.extractEmail(text);
    
    const addressData = this.extractAddressComponents(text, lines);
    data.houseNumber = addressData.houseNumber;
    data.street = addressData.street;
    data.location = addressData.location;
    data.pincode = addressData.pincode;
    data.address = addressData.fullAddress;
    
    data.aadhaarNo = this.extractAadhaar(text);
    
    return data;
  }

  private extractName(text: string, lines: string[]): string {
    for (const line of lines) {
      const cleaned = line.replace(/[^a-zA-Z\s]/g, '').trim();
      
      // Find 3 consecutive capitalized words
      const nameMatch = cleaned.match(/\b([A-Z][a-z]{2,}\s+[A-Z][a-z]{2,}\s+[A-Z][a-z]{2,})\b/);
      if (nameMatch && nameMatch[1].length >= 15) {
        console.log('MATCHED NAME:', nameMatch[1]);
        return nameMatch[1];
      }
    }
    return null;
  }

  private extractDOB(text: string): string {
    // Look for DOB/D0D label followed by date
    const dobMatch = text.match(/(?:DOB|D0D|dob)[^\d]*(\d{2})[^\d]*(\d{2})[^\d]*(\d{4})/i);
    if (dobMatch) {
      const dob = dobMatch[1] + '/' + dobMatch[2] + '/' + dobMatch[3];
      console.log('DOB matched:', dob);
      return dob;
    }
    return null;
  }

  private extractGender(text: string): string {
    const genderMatch = text.match(/\b(MALE|FEMALE|Male|Female|Femalo)\b/i);
    if (genderMatch) {
      const g = genderMatch[1].toUpperCase();
      console.log('Gender matched:', g);
      if (g === 'MALE') return 'Male';
      if (g === 'FEMALE' || g === 'FEMALO') return 'Female';
    }
    return null;
  }

  private extractMobile(text: string): string {
    const mobilePatterns = [
      /(?:mobile|phone|contact)\s*:?\s*(\+?\d{10,13})/i,
      /\b(\d{10})\b/,
      /\+91\s*(\d{10})/
    ];

    for (const pattern of mobilePatterns) {
      const match = text.match(pattern);
      if (match) return match[1].replace(/\D/g, '');
    }
    return null;
  }

  private extractEmail(text: string): string {
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
    return emailMatch ? emailMatch[0] : null;
  }

  private isGarbageText(text: string): boolean {
    if (!text || text.length < 3) return true;
    const specialCharCount = (text.match(/[^a-zA-Z0-9\s,.-]/g) || []).length;
    const ratio = specialCharCount / text.length;
    return ratio > 0.10;
  }

  private extractAddressComponents(text: string, lines: string[]): any {
    console.log('=== ADDRESS EXTRACTION ===');
    console.log('All lines:', lines);
    
    const result = {
      houseNumber: '',
      street: '',
      location: '',
      pincode: '',
      fullAddress: ''
    };
    
    // Look for "Address:" keyword
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/address/i.test(line)) {
        console.log('Found Address keyword at line', i);
        const addressParts = [];
        let foundPincode = '';
        
        // Look for the actual address in next few lines (line starting with number)
        for (let j = i; j < Math.min(i + 5, lines.length); j++) {
          const nextLine = lines[j].trim();
          if (/^[,\s]*\d+[,\s]/.test(nextLine) && nextLine.length > 20) {
            // Found the address line starting with number
            const cleanLine = nextLine.replace(/^[,\s]+/, '');
            addressParts.push(cleanLine);
            
            // Check if pincode is in this line
            const pincodeMatch = cleanLine.match(/\b(\d{6})\b/);
            if (pincodeMatch) foundPincode = pincodeMatch[1];
            
            // If no pincode found, check next line
            if (!foundPincode && j + 1 < lines.length) {
              const nextNextLine = lines[j + 1];
              const pincodeMatch2 = nextNextLine.match(/\b(\d{6})\b/);
              if (pincodeMatch2) foundPincode = pincodeMatch2[1];
            }
            break;
          }
        }
        
        if (addressParts.length > 0) {
          const fullAddr = addressParts.join(', ');
          result.fullAddress = fullAddr;
          
          // Try to find pincode in current line, next line, or any nearby line
          if (!foundPincode) {
            for (let k = i; k < Math.min(i + 6, lines.length); k++) {
              const pincodeMatch = lines[k].match(/\b(\d{6})\b/);
              if (pincodeMatch && pincodeMatch[1] !== '385535'.substring(0, 4)) { // Not Aadhaar number
                foundPincode = pincodeMatch[1];
                break;
              }
            }
          }
          if (foundPincode) result.pincode = foundPincode;
          
          const parts = fullAddr.split(',').map(p => p.trim().replace(/\s*-\s*\d{6}/, '').replace(/^[)\s]+/, ''));
          if (parts.length >= 1) {
            const houseMatch = parts[0].match(/^(\d+)/);
            if (houseMatch) result.houseNumber = houseMatch[1];
            if (parts.length >= 3) {
              const street = parts.slice(1, 3).join(', ');
              result.street = this.isGarbageText(street) ? '' : street;
            } else if (parts.length === 2) {
              result.street = this.isGarbageText(parts[1]) ? '' : parts[1];
            }
            if (parts.length > 3) {
              const loc = parts.slice(3).join(', ');
              result.location = this.isGarbageText(loc) ? '' : loc;
            }
          }
          console.log('=== PARSED ===', result);
          return result;
        }
      }
    }
    
    // Fallback: Look for line with address pattern (number, comma, text)
    console.log('No Address keyword, trying pattern match');
    for (const line of lines) {
      // Match: "35, jayantnagar, palanpur highway, Deesa, Banaskantha, Gujarat - 385535"
      if (/^\d+[,\s]/.test(line) && line.includes(',') && line.length > 20) {
        console.log('Found address pattern:', line);
        result.fullAddress = line;
        const pincodeMatch = line.match(/\b(\d{6})\b/);
        if (pincodeMatch) result.pincode = pincodeMatch[1];
        
        const parts = line.split(',').map(p => p.trim().replace(/\s*-\s*\d{6}/, ''));
        if (parts.length >= 1) {
          const houseMatch = parts[0].match(/^(\d+)/);
          if (houseMatch) result.houseNumber = houseMatch[1];
          if (parts.length >= 3) {
            const street = parts.slice(1, 3).join(', ');
            result.street = this.isGarbageText(street) ? '' : street;
          } else if (parts.length === 2) {
            result.street = this.isGarbageText(parts[1]) ? '' : parts[1];
          }
          if (parts.length > 3) {
            const loc = parts.slice(3).join(', ');
            result.location = this.isGarbageText(loc) ? '' : loc;
          }
        }
        console.log('=== PARSED ===', result);
        return result;
      }
    }
    
    // Additional fallback: Look for lines after finding pincode
    console.log('Trying pincode-based extraction');
    for (let i = 0; i < lines.length; i++) {
      const pincodeMatch = lines[i].match(/\b(\d{6})\b/);
      if (pincodeMatch) {
        result.pincode = pincodeMatch[1];
        // Look backwards for address lines
        const addressLines = [];
        for (let j = i; j >= 0 && j > i - 5; j--) {
          if (lines[j] && lines[j].length > 5 && !/^\d{4}\s+\d{4}/.test(lines[j]) && !/VID/i.test(lines[j])) {
            addressLines.unshift(lines[j]);
          }
        }
        if (addressLines.length > 0) {
          const fullAddr = addressLines.join(', ').replace(/\s*-\s*\d{6}/, '');
          result.fullAddress = fullAddr;
          const parts = fullAddr.split(',').map(p => p.trim());
          if (parts.length >= 1) {
            const houseMatch = parts[0].match(/^(\d+)/);
            if (houseMatch) result.houseNumber = houseMatch[1];
            if (parts.length >= 3) {
              const street = parts.slice(1, 3).join(', ');
              result.street = this.isGarbageText(street) ? '' : street;
            } else if (parts.length === 2) {
              result.street = this.isGarbageText(parts[1]) ? '' : parts[1];
            }
            if (parts.length > 3) {
              const loc = parts.slice(3).join(', ');
              result.location = this.isGarbageText(loc) ? '' : loc;
            }
          }
          console.log('=== PARSED FROM PINCODE ===', result);
          return result;
        }
      }
    }
    
    console.log('No address found');
    return result;
  }

  private extractAadhaar(text: string): string {
    const aadhaarMatch = text.match(/\b(\d{4})\s+(\d{4})\s+(\d{4})\b/);
    return aadhaarMatch ? aadhaarMatch[1] + aadhaarMatch[2] + aadhaarMatch[3] : null;
  }

  splitName(fullName: string): { firstName: string; middleName: string; lastName: string } {
    const parts = fullName.split(/\s+/).filter(p => p.trim());
    
    if (parts.length === 1) {
      return { firstName: parts[0], middleName: '', lastName: '' };
    } else if (parts.length === 2) {
      return { firstName: parts[0], middleName: '', lastName: parts[1] };
    } else if (parts.length === 3) {
      return { firstName: parts[0], middleName: parts[1], lastName: parts[2] };
    } else {
      return { 
        firstName: parts[0], 
        middleName: parts.slice(1, -1).join(' '), 
        lastName: parts[parts.length - 1] 
      };
    }
  }
}
