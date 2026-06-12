import { Component, OnInit } from '@angular/core';
import { CommonMethod, SharedService as PckSharedService } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'widget-home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss']
})
export class HomePageComponent implements OnInit {
  constructor(
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    private pckSharedService: PckSharedService
  ) { }

  ngOnInit(): void {
    var userId = this.commonmethod.getTokenValue("UserId");
    if(userId) {
      this.sharedservice.getSystemSetting(userId).then((response) => {
        if(response) {
          this.pckSharedService.preferenceSubject.next(response);
          if(response.facilityId) {
            this.commonmethod.getDepartment(response.facilityId).then((depResponse) => {
              this.pckSharedService.DeptListSubject.next(depResponse.value);
            });
          }
          if(response.departmentId) {
            this.commonmethod.getClinic(response.departmentId).then((ClinicResponse) => {
              this.pckSharedService.ClinicListSubject.next(ClinicResponse.value);
            });
          }
        }
      });
    }
  }

}
