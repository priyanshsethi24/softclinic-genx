# CPOE Medication Order Component

## Overview
The `cpoe-medicationorder` component implements a comprehensive medicine order interface for the CPOE (Computerized Physician Order Entry) system.

## Component Structure

### Files Created
1. `cpoe-medicationorder.component.ts` - Component logic
2. `cpoe-medicationorder.component.html` - Template
3. `cpoe-medicationorder.component.scss` - Styles
4. `cpoe-medicationorder.component.spec.ts` - Unit tests

## Features Implemented

### 1. Patient Details Section
- Patient avatar with initial
- Patient name, doctor name
- UHID, IPD No, REF, DOA
- Ward name
- Contact information

### 2. Tabbed Interface
- **Lab Order** tab
- **Pharmacy Order** tab (main functionality)
- **Medicine Return** tab
- **Service Indent** tab

### 3. Pharmacy Order Features
- Pharmacy selection dropdown
- Doctor selection dropdown
- Urgent Order checkbox
- Save As Template button
- Save & Print button

### 4. Medicine Order Table
Displays medicine orders with:
- Serial number
- Medicine type (TABLET, etc.)
- Medicine name with generic name
- Stock quantity badges (color-coded)
- Quantity input
- Notes textarea
- Remove action button

### 5. Order List Section
- Search by status filter
- Expandable order rows
- Order details with:
  - Order number
  - Doctor name
  - Ordered by
  - Order date/time
  - Status badges
  - Action buttons (edit, verify, copy)
- Nested medicine details table

## Usage

```typescript
import { CpoeMedicationorderComponent } from './componets/cpoe-medicationorder/cpoe-medicationorder.component';

// In your component
<cpoe-medicationorder 
  [soapNoteData]="soapNoteData"
  [patientData]="patientData">
</cpoe-medicationorder>
```

## Input Properties

- `soapNoteData`: PatientConsultationSoapNotesModel - Contains patient and appointment information
- `patientData`: any - Additional patient details (DOB, gender, ward, etc.)

## Styling

The component uses:
- Bootstrap grid system
- Material Design tabs
- Custom SCSS with responsive design
- Color-coded badges for stock status:
  - Red (danger): Low stock
  - Green (success): Good stock
  - Yellow (warning): Editable fields

## Integration

The component is registered in `cpoe-service-app.module.ts` and can be used throughout the CPOE service application.

## Dependencies

- Angular Material (mat-tab-group)
- Bootstrap 4
- Font Awesome icons
- FormsModule (for ngModel)

## Notes

- The component follows the existing pattern from `order-item-detail` and `patientorderdetails`
- No existing functionality is affected
- The component is self-contained and can be extended with additional features
- Currently displays static data - connect to services for dynamic data
