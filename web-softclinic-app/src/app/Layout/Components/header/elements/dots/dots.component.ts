import { AfterViewChecked, Component, OnInit } from '@angular/core';
import { CommonMethod, Filter, LanguageModel, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../../Service/shared.service';


@Component({
  selector: 'app-dots',
  templateUrl: './dots.component.html',
})
export class DotsComponent implements OnInit {
  public currentLanguage: LanguageModel = new LanguageModel();
  constructor(public translation: ResourceTranslationService,
    public common: CommonMethod,
    private sharedService: SharedService) { }

  notifications = [];
  totalNotificaton: number = 0;
  allIds = [];
  notificationlimit: number = 20;
  notificationContent: any;
  isNotification: boolean = false;

  ngOnInit() {
    var filter = new Filter();
    filter.perPage = 20;
    var selectedId = this.common.getTokenValue("UserId");
    this.sharedService.getUserNotification(filter, selectedId).then((response) => {
      this.notifications = response.item1;
      if(response.item2 > 0) {
        this.totalNotificaton = response.item2;
      }
    });
  }

  getCurrentLanguage(event: any) {
    this.currentLanguage = event;
  }

  getNotifications() {
    var filter = new Filter();
    filter.perPage = 20;
    var selectedId = this.common.getTokenValue("UserId");
    this.sharedService.getUserNotification(filter, selectedId).then((response) => {
      this.notifications = response.item1;
      this.notificationContent = this.notifications;
      if(this.notificationContent && this.notificationContent.length > 0) {
        this.isNotification = false;
      } else {
        this.isNotification = true;
      }
      if(response.item2 > 0) {
        this.totalNotificaton = response.item2;
      }
    });
    // if(this.notificationContent.length > 0) {
    //   //this.totalNotificaton = this.notifications.length;
    // }

    // this.notificationContent.forEach((value, index) => {
    //   this.allIds[index] = value.id;
    // });

    /*var localData = JSON.parse(sessionStorage.getItem('notification'));
    if(localData) {
      var checkUser = localData.find(({ userid }) => userid === currentUserId);
      this.notifications = checkUser.info;
      this.totalNotificaton = parseInt(checkUser.info.length);
    }*/
  }

  deleteNotification(event) {
    if(this.notificationContent.length > 0) {
      this.isNotification = true;
      this.notificationContent.forEach((value, index) => {
        this.allIds[index] = value.id;
      });
    }
    this.sharedService.deleteNotification(this.allIds);
    this.notifications.length = 0;
    this.totalNotificaton = 0;
  }

}
