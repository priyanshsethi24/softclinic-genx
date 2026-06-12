import { map, filter } from 'rxjs/operators';
import { MachineTypeMappingService } from './../../services/machine-type-mapping-service';
import { MachineTypeMappingModel } from './../../models/machine-type-mapping';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { SharedService } from '../../services/shared.service';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge } from 'rxjs/operators';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';

import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,

} from "pck-general-components";
import { RejectedResponse } from "pck-api";


@Component({
  selector: 'lab-machine-type-mapping-detail',
  templateUrl: './machine-type-mapping-detail.component.html',
  styleUrls: ['./machine-type-mapping-detail.component.scss']
})
export class MachineTypeMappingDetailComponent implements OnInit {
  @ViewChild('ConnectionTypeListData', { static: false })
  public ConnectionTypeListDataComponent: MatSelectComponent;

  @ViewChild('MachineTypeDDL', { static: false })
  public MachineTypeDDLComponent: MatSelectComponent;


  hide: boolean = true

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;

  investigationsFetchData: CommonDropdownModel[] = [];
  submitted = false;
  softwareTestId: any;
  SoftwareTestIdData: any;
  softwareTestIdDispaly: any;

  constructor(private router: Router,
    private sharedService: SharedService,
    public machineTypeMappingService: MachineTypeMappingService,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService) { }

  item: MachineTypeMappingModel = new MachineTypeMappingModel();

  module: string = "MACHINETESTMAPPING";

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    // MachineSettingId: new FormControl("", Validators.required),
    MachineTestId: new FormControl(""),
    Name: new FormControl("", Validators.required),
    SoftwareTestId: new FormControl(""),
    Status: new FormControl(null),
    Software: new FormControl(""),
    Machine: new FormControl("")
  });

  ngOnInit(): void {
    // this.sharedService.machineSettingfetchodata("", "id,MachineType").then((Response: any) => {
    //   var typeId = Response.map(x => x.MachineType);
    //   this.sharedService.getMachineTypeList("id in (" + typeId + ")", "").then((response: any) => {
    //     response.value.forEach(element => {
    //       element.id = Response.find(x => x.MachineType == element.id).Id;
    //     });
    //     this.MachineTypeDDLComponent.setDataSource(response.value);
    //   });
    // });

    // this.sharedService.investigationsFetchOdata("", "").then((response: any) => {
    //   this.ConnectionTypeListDataComponent.setDataSource(response.value);
    // });

    this.sharedService.getMachineTypeList("", "").then((response: any) => {
      this.MachineTypeDDLComponent.setDataSource(response.value);
    });


    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.machineTypeMappingService
          .getMachinetypemapping(id)
          .then((response) => {
            this.editsoftwareTestIdData().then(() => {
              this.item = response;
            });
          });
      }
      else {
        this.item = new MachineTypeMappingModel();
        this.item.status = "ACTIVE";
      }
    });

  }


  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.controls["Code"].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;

    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.machineTypeMappingService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.machineTypeMappingService.create(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    }
  }

  onBackClick() {
    this.backToList();
  }
  backToList() {
    this.router.navigate(["labintegration/machine-type-mapping"]);
  }
  onMachineTestIdSelection(event) {
    this.item.machineTestId = event;

  }
  onSoftwareTestIdSelection(event) {
    this.item.softwareTestId = event.item.id;
    this.softwareTestIdDispaly = event.item.name;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;

  }
  // onMachineSettingIdSelection(event) {
  //   this.item.machineSettingId = event;

  // }
  onStatusChange(status) {
    this.item.status = status;

  }
  onCodeChange(code) {
    this.item.code = code;
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
  }


  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterData(term)
            .then(() => {
              resolve(this.investigationsFetchData);
              return this.investigationsFetchData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );


  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.investigationsFetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.investigationsFetchData = response[0].value;
        resolve();
      });
    });
  }

  editsoftwareTestIdData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService.investigationsFetchOdata("", "").then((response: any) => {
        this.SoftwareTestIdData = response.value;
        var softwareTestId = this.SoftwareTestIdData.find(x => x.id == this.item.softwareTestId)
        if(softwareTestId) {
          this.softwareTestIdDispaly = softwareTestId;
        } else {
          this.softwareTestIdDispaly = "";
        }
      });
      resolve()
    });

  }

  onSoftwareSelection(event) {
    this.item.software = event;

  }

  onMachineSelection(event) {
    this.item.machine = event;
  }

}
