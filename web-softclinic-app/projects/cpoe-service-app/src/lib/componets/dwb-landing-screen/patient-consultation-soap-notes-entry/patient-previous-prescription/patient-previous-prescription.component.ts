import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { CommonMethod } from 'pck-general-components';
import { PatientConsultationSoapNotesService } from '../../../../services/patient-consultation-soap-notes-service';

@Component({
  selector: 'cpoe-patient-previous-prescription',
  templateUrl: './patient-previous-prescription.component.html',
  styleUrls: ['./patient-previous-prescription.component.css']
})
export class PatientPreviousPrescriptionComponent implements OnInit {

  @Input() patientId;
  @Input() currentAppointmentId;
  visitList: any[] = [];
  selectedVisit: any = null;
  isLoading = false;

  constructor(
    public soapNotesService: PatientConsultationSoapNotesService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod
  ) { }

  ngOnInit(): void {
    this.loadVisits();
  }

  private loadVisits(): void {
    if (!this.patientId || this.patientId === '00000000-0000-0000-0000-000000000000') return;
    this.isLoading = true;
    this.soapNotesService.getAllVisitsByPatientId(this.patientId).then((response: any) => {
      const data = Array.isArray(response) ? response : [];
      this.visitList = data
        .filter(v => v.appointmentId !== this.currentAppointmentId)
        .map(v => ({
          ...v,
          displayDate: this.datepipe.transform(v.visitDate, this.commonmethod.datepipeFormat)
        }));
      if (this.visitList.length > 0) {
        this.selectedVisit = this.visitList[0];
      }
      this.isLoading = false;
    }).catch(() => {
      this.visitList = [];
      this.isLoading = false;
    });
  }

  selectVisit(visit: any): void {
    this.selectedVisit = visit;
  }

  parsedPortlets(portletDetails: any[]): any[] {
    if (!portletDetails?.length) return [];
    const result = [];
    for (const portlet of portletDetails) {
      let items = [];
      try {
        items = typeof portlet.dynemicPortletValue === 'string'
          ? JSON.parse(portlet.dynemicPortletValue)
          : portlet.dynemicPortletValue || [];
      } catch { continue; }
      if (!items?.length) continue;

      // Group rows by questionName
      const grouped = new Map<string, { headers: string[], rows: string[][] }>();
      for (const item of items) {
        const name = item.questionName || '';
        if (!name) continue;
        if (!grouped.has(name)) {
          grouped.set(name, { headers: item.sentenceToAppears || [], rows: [] });
        }
        const answers = Array.isArray(item.answer) ? item.answer : (item.answer ? [item.answer] : []);
        if (answers.some(a => a && a !== '' && a !== 'undefined' && a !== 'null')) {
          grouped.get(name).rows.push(answers);
        }
      }

      grouped.forEach((val, key) => {
        if (val.rows.length > 0) {
          result.push({ questionName: key, headers: val.headers, rows: val.rows });
        }
      });
    }
    return result;
  }
}
