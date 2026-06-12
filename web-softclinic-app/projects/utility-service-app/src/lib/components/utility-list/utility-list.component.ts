import { Component, ElementRef, ViewChild } from '@angular/core';
import { TableActionColumn, CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { MatTableDataSource } from '@angular/material/table';
import { HistoryModel, UtilityModel } from '../../models/utility-model';
import { UtilityService } from '../../services/utility-service';
import { DatePipe } from '@angular/common';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SharedService } from '../../services/shared.service';


@Component({
  selector: 'lib-utility-list',
  templateUrl: './utility-list.component.html',
  styleUrls: ['./utility-list.component.scss']
})
export class UtilityListComponent {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("histroyContent", { static: true }) histroyContent: ElementRef;
  datasource = new MatTableDataSource<UtilityModel>([]);
  history: HistoryModel = new HistoryModel();
  selectedNameId: string = '';
  UserData: any = [];
  changesNewValue: any = [];
  changesoldValue: any = [];
  changesKey: any = [];
  closeResult: string;
  old: any;
  new: any;
  modalReference: NgbModalRef;
  constructor(private utilityService: UtilityService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    public sharedService: SharedService) { }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.UserData || current.UserData.length == 0)
      ) {
        Promise.all<any>([
          this.sharedService.getuserlist("name", "name", ""),
        ]).then(function (response: any) {
          current.UserData = response[0];
          resolve();
        });
      }
      else {

        resolve();
      }
    });
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.View",
      // title: "View",//this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: false,
      enabled: (row: UtilityModel) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Histroy",//this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToHistory(row);
      },
      checkActionEnabled: false,
      enabled: (row: UtilityModel) => {
        return true;
      },
    },
  ];
  redirectToHistory(row) {
    this.openHistroyContact(this.histroyContent, row)
  }
  redirectToView(row: UtilityModel) {
    if(row.action === "Added") {
      this.history.newObj = JSON.parse(row.newObject);
      this.history.tableName = row.tableName;
      this.history.name = row.name;
    }
    else {
      this.history.newObj = JSON.parse(row.newObject);
      this.history.oldObj = JSON.parse(row.oldObject);
      this.history.tableName = row.tableName;
      this.history.userName = row.userName;
      this.history.name = row.name;
    }
    this.openContact(this.content, this.history)
  }
  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content, history: HistoryModel) {
    this.history = history;
    this.old = history.oldObj;
    this.new = history.newObj;
    this.different(this.old, this.new);
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => {
      console.log('When user closes');
    }, () => {
    });
  }
  public openHistroyContact(histroyContent, histroyData: UtilityModel) {
    // this.prepareHistroyDataSource(histroyData)
    this.modalReference = this.modalService.open(histroyContent, {
      size: "xl",
    });
    this.modalReference.result.then(() => {
      console.log('When user closes');
    }, () => {
    });
  }
  public different(oldObj, newObj) {
    var keyObj1 = Object.keys(oldObj);
    var keyObj2 = Object.keys(newObj);

    // find values
    var valueObj1 = Object.values(oldObj);
    var valueObj2 = Object.values(newObj);

    // find max length to iterate
    if(keyObj1.length > keyObj2.length) {
      var biggestKey = keyObj1.length;
    } else {
      var biggestKey = keyObj2.length;
    }

    // now compare their keys and values
    for(var i = 0; i < biggestKey; i++) {
      if (!(keyObj1[i] == keyObj2[i] && valueObj1[i] == valueObj2[i])) {
        // it prints keys have different values
        console.log(keyObj2[i] + ':' + valueObj2[i]);
        this.changesNewValue.push(valueObj2[i]);
        this.changesoldValue.push(valueObj1[i]);
        this.changesKey.push(keyObj1[i]);
      }
    }
  }
}
