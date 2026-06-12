import { Component, OnInit, ViewChild } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardModel } from '../../model/dashboard-model';
import { WidgetTypes, Widget } from '../../model/widget';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { Subject } from 'rxjs';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonMethod, ResourceTranslationService, SharedService as PckSharedService } from 'pck-general-components';
import { AppointmentCalendarComponent } from 'cpoe-service-app';
import { FormControl, FormGroup } from '@angular/forms';
import { SharedService } from '../../services/shared.service';
import { faPlus } from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'widget-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  constructor(private dashboardService: DashboardService,
    public modalService: NgbModal,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    public commonmethod: CommonMethod,
    private pckSharedService: PckSharedService) {
    localStorage.setItem('pageHeader', this.translationService.translate(""));
  }
  @ViewChild('appointmentCalendar', { static: false }) appointmentCalendar: AppointmentCalendarComponent;
  faPlus = faPlus;
  modalReference: NgbModalRef;
  GetAllWidgetData: DashboardModel[] = [];
  view = CalendarView.Day;
  CalendarView = CalendarView;
  viewDate: Date = new Date();
  refresh: Subject<any> = new Subject();
  events: CalendarEvent[] = new Array<CalendarEvent>();
  showColumnList: string[] = [];
  resetPatientComponent: Subject<boolean> = new Subject<boolean>();
  dashboardAppointmentChanges: boolean;
  ngOnInit(): void {
    this.showColumnList.push("displayName");
    this.showColumnList.push("gender");
    // this.showColumnList.push("code");
    ///this.showColumnList.push("registrationtype");

    this.dashboardService.getAlllist().then((response: any) => {
      let response1 = response;

      for(let index = 0; index < response1.length; index++) {
        this.GetAllWidgetData.push(response1[index]);
      }
      this.prepareWidgets();
    });

    let userId = this.commonmethod.getTokenValue("UserId");
    let employeeId = this.commonmethod.getTokenValue("employeeId");
    if(userId) {
      this.getFacility(userId);
      this.sharedService.getSystemSetting(userId).then((response) => {
        if(response) {
          this.pckSharedService.preferenceSubject.next(response)

          if(response.facilityId) {
            this.getDepartment(response.facilityId);
          }
          if(response.departmentId) {
            this.getClinic(response.departmentId);
          }
        }
      });
    }
  }

  childComponentRefresh(event) {
    this.dashboardAppointmentChanges = !this.dashboardAppointmentChanges;
  }

  retDashboard0: DashboardModel[] = [];
  retDashboard1: DashboardModel[] = [];
  retDashboard2: DashboardModel[] = [];
  retDashboard3: DashboardModel[] = [];
  retDashboard4: DashboardModel[] = [];
  page: DashboardModel[] = [];
  childwidget: Widget[] = [];
  enumType = WidgetTypes;
  private prepareWidgets() {
    for(let Outindex = 0; Outindex < this.GetAllWidgetData.length; Outindex++) {
      /* Sales */
      let retDashboard = new DashboardModel();

      let dashboard: DashboardModel;

      if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.Sales) {
        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        //this.retDashboard0.push(retDashboard)
        this.page.push(retDashboard);
        ;
      }
      /* Line */
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.line) {
        retDashboard = new DashboardModel();
        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];

        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard1.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.Pie) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard1.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.Column) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard2.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.Mixed) {
        let retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }

        this.retDashboard2.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.TimeLine) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard3.push(retDashboard);
        this.page.push(retDashboard);
      }

      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.TaskList) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard3.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.PolarArea) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard4.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.ChatBox) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard4.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.Calendar) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard4.push(retDashboard);
        this.page.push(retDashboard);
      }
      else if(this.GetAllWidgetData[Outindex]['returnResult'] == WidgetTypes.Appointment) {
        retDashboard = new DashboardModel();

        dashboard = this.GetAllWidgetData[Outindex];
        retDashboard.Widget = dashboard['widget'];
        for(let index = 0; index < retDashboard.Widget.length; index++) {
          retDashboard.Widget[index].data = JSON.parse(retDashboard.Widget[index].data);
          retDashboard.Widget[index].style = JSON.parse(retDashboard.Widget[index].style);
        }
        this.retDashboard4.push(retDashboard);
        this.page.push(retDashboard);
      }
    }
  }

  public addPatientOnClick(content) {
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });
  }

  addAppointmentOnClick() {
    this.appointmentCalendar.setAppointmentDate(new Date());
  }

  modalClose(content, action) {
    this.modalReference.close();
  }

  onVisitNumberchange(event) {
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
    this.resetPatientComponent.next(true);
  }

  CallBackOnSubmit(event) {
    this.modalReference.close();
    this.resetPatientComponent.next(true);
    window.location.reload();
  }

  getDepartment(facilityId) {
    this.commonmethod.getDepartment(facilityId).then((response: any) => {
      this.pckSharedService.DeptListSubject.next(response.value)
    });
  }

  getClinic(departmentId) {
    this.commonmethod.getClinic(departmentId).then((response: any) => {
      response.value = response.value.filter((thing, i, arr) => arr.findIndex(t => t.clinicId === thing.clinicId && t.departmentId == thing.departmentId && t.name) === i);
      // // response.value.forEach(element => {
      // //   if (element.clinicId != "00000000-0000-0000-0000-000000000000" && this.cliniDisplayData.length > 0) {
      // //     var data = this.cliniDisplayData.find(x => x.id == element.clinicId) ? this.cliniDisplayData.find(x => x.id == element.clinicId).displayName : "";
      // //     if(data) {
      // //       element.displayName = data;
      // //       element.name = data;
      // //     }
      // //   }
      // // });

      this.pckSharedService.ClinicListSubject.next(response.value)
    });
  }

  getFacility(userId) {
    this.commonmethod.getFacilityUserRole(userId).then((response: any) => {
      response.value;
    });
  }

  // // getAllClinic() {
  // //   this.sharedService.getClinicList("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
  // //     response.value;
  // //   });
  // // }

  // // getAllDoctor() {
  // //   this.sharedService.geConsultingDoctorList().then((response: any) => { });
  // // }
}
