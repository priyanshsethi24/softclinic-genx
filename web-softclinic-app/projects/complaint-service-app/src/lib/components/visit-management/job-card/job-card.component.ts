import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ComplaintService } from '../../../services/complaint.service';
import { SharedService } from '../../../services/shared.service';
import { CommonMethod } from 'pck-general-components';
import Swal from 'sweetalert2';


@Component({
  selector: 'app-job-card',
  templateUrl: './job-card.component.html',
  styleUrls: ['./job-card.component.css']
})
export class JobCardComponent implements OnInit {
  @Input() data: any;
  userId = '';
  facilityId = '';
  base64LogoString: string;
  logoUrl: string;
  facilityDetail: any;

  constructor(
    public activeModal: NgbActiveModal,
    private complaintService: ComplaintService,
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
  ) { }

  async ngOnInit(): Promise<void> {
    this.userId = this.commonmethod.getTokenValue("UserId");

    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.getFacility()
      }
    }
    this.getAssignmentById();
  }

  getFacility() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    this.sharedService.getFacility(this.facilityId)
      .then((facilityResponse: any) => {
        const countryPromise = this.sharedService.getCountryList(`id eq ${facilityResponse?.facilityAddress?.country}`, "");
        const statePromise = this.sharedService.getStateList(`id eq ${facilityResponse?.facilityAddress?.state}`, "");
        const cityPromise = this.sharedService.getStatetViseCityList(`id eq ${facilityResponse?.facilityAddress?.city}`, "");
        Promise.all([countryPromise, statePromise, cityPromise]).then(([countryResponse, stateResponse, cityResponse]: any[]) => {
          this.base64LogoString = facilityResponse?.base64LogoString;
          this.facilityDetail = {
            ...facilityResponse?.facilityAddress,
            displayName: facilityResponse?.displayName,
            country: countryResponse?.value[0]?.displayName,
            state: stateResponse?.value[0]?.displayName,
            city: cityResponse?.value[0]?.displayName,
          }
          if (this.base64LogoString) {
            if (this.base64LogoString.includes('base64,')) {
              const base64Data = this.base64LogoString.split('base64,')[1];
              this.logoUrl = `data:image/jpeg;base64,${base64Data}`;
            } else {
              this.logoUrl = this.base64LogoString;
            }
          }
        });
        Swal.close();
      }).catch(err => {
        Swal.close();
      });
  }

  getAssignmentById() {
    if (!this.data?.assignmentId && this.data.complaintId) return;

    const complaintPromise = this.data.complaintId ?
      this.complaintService.getComplaintById(this.data.complaintId) :
      Promise.resolve(null);

    const assignmentPromise = this.complaintService.getComplaintAssignmentById(this.data.assignmentId);
    const getLocationList = this.sharedService.getLocationLists("locationTypeId eq 'SPECIFICAREA'", "id,name,displayName,code")

    Promise.all([complaintPromise, assignmentPromise, getLocationList]).then(([complaintResponse, assignmentResponse, locationList]: any[]) => {
      this.data = {
        ...this.data,
        ...(complaintResponse?.body || {}),
        ...(assignmentResponse?.body || {})
      };
      this.data.jobId = assignmentResponse?.body?.code;
      const findLocation = locationList?.value?.find(location => location.id === this.data.locationId);
      this.data.locationName = findLocation ? findLocation.displayName : '';
    });
  }

  onClose(): void {
    this.activeModal.close();
  }

  onPrint(): void {
    const element = document.querySelector('.job-card') as HTMLElement;

    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=600');

    printWindow.document.write(`
      <html>
        <head>
          <title>Job Card</title>
          <style>
            body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
            .job-card { max-width: 800px; margin: 0 auto; background: white; border: 2px solid #ddd; }
            .header { display: flex; justify-content: space-between; align-items: center; padding: 20px; border-bottom: 2px solid #333; }
            .company-logo { font-size: 24px; font-weight: bold; }
            .company-logo img { max-height: 60px; width: auto; }
            .soft { color: #2196F3; } .clinic { color: #4CAF50; } .genx { color: #666; font-size: 14px; }
            .document-info { text-align: right; }
            .document-info h1 { margin: 0; font-size: 28px; font-weight: bold; color: #333; }
            .document-info p { margin: 5px 0 0 0; color: #666; }
            .content { padding: 20px; min-height: calc(100vh - 200px); }
            .section { margin-bottom: 25px; }
            .section h3 { background: #f5f5f5; padding: 8px 12px; margin: 0 0 15px 0; font-size: 14px; color: #666; text-transform: uppercase; letter-spacing: 1px; }
            .section-row { display: flex; gap: 30px; }
            .customer-complaint, .asset-details { flex: 1; }
            .field-group { display: flex; flex-direction: column; gap: 12px; }
            .field { display: flex; align-items: center; }
            .field label { min-width: 120px; font-weight: 600; color: #666; font-size: 14px; }
            .field span { color: #333; font-weight: 500; }
            .tech-row { display: flex; gap: 40px; background: #f9f9f9; padding: 15px; border-radius: 4px; }
            .tech-field { display: flex; flex-direction: column; gap: 5px; }
            .tech-field label { font-size: 12px; color: #666; font-weight: 600; text-transform: uppercase; }
            .tech-field span { font-size: 16px; font-weight: 600; color: #333; }
            .status { background: #e0e0e0; padding: 4px 12px; border-radius: 4px; font-size: 14px !important; }
            .description-box, .notes-box { border: 1px solid #ddd; min-height: 80px; padding: 15px; background: #fafafa; }
            .description-box p { margin: 0; font-style: italic; color: #555; }
            .signature-section { display: flex; gap: 40px; margin-top: 40px; position: absolute; bottom: 40px; width: calc(100% - 80px); }
            .signature-box { flex: 1; }
            .signature-line { border-top: 2px solid #333; padding-bottom: 40px; text-align: center; }
            .signature-line strong { display: block; margin-top: 10px; font-size: 14px; }
            .date-line { margin-top: 10px; font-size: 12px; color: #666; }
            .no-print { display: none !important; }
            @page { size: A4; margin: 0.5in; }
          </style>
        </head>
        <body>
          ${element.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}