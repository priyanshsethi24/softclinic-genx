import { Component, OnInit } from '@angular/core';
import { PatientConsultationSoapNotesService } from '../../services/patient-consultation-soap-notes-service';

@Component({
  selector: 'cpoe-portlate-details',
  templateUrl: './portlate-details.component.html',
  styleUrls: ['./portlate-details.component.css']
})
export class PortlateDetailsComponent implements OnInit {

  constructor(private patientConsultationSoapNotesService: PatientConsultationSoapNotesService) { }

  ngOnInit(): void {
    this.patientConsultationSoapNotesService.getportlateDetails().then((response: any) => {
      console.log(response);
      response.forEach(element => {
        var dynamic: any;
        if (this.IsJsonString(element.dynemicPortletValue)) {
          dynamic = JSON.parse(element.dynemicPortletValue);
        }
        if (this.IsJsonString(dynamic)) {
          dynamic = JSON.parse(dynamic);
        }
        if (this.IsJsonString(dynamic)) {
          dynamic = JSON.parse(dynamic);
        }
        if(dynamic.length > 0) {
          for(let index = 0; index < dynamic.length; index++) {
            if (this.IsJsonString(dynamic[index])) {
              dynamic[index] = JSON.parse(dynamic[index]);
            }
          }
        }
        element.dynemicPortletValue = JSON.stringify(dynamic);
        this.patientConsultationSoapNotesService.updateportlateDetails(element).then((updatedResponse: any) => {
          console.log(updatedResponse);
        });
      });
    });
  }

  IsJsonString(str) {
    try {
      JSON.parse(str);
    } catch(e) {
      return false;
    }
    return true;
  }
}
