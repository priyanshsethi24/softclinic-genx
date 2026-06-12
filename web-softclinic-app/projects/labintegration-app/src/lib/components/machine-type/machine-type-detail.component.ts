import { MachineTypeModel } from './../../models/machine-type';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,
} from "pck-general-components";
import momentImported from 'moment';
import { RejectedResponse } from "pck-api";
import { MachineTypeService } from '../../services/machine-type-service';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge } from 'rxjs/operators';
import { SharedService } from '../../services/shared.service';


const moment = momentImported;
@Component({
  selector: 'lab-machine-type-detail',
  templateUrl: './machine-type-detail.component.html',
  styleUrls: ['./machine-type-detail.component.scss']
})
export class MachineTypeDetailComponent implements OnInit {
  @ViewChild("DeviceTypeListData", { static: true })
  private ServiceGroupListComponent: MatSelectComponent;

  item: MachineTypeModel = new MachineTypeModel();

  submitted = false;
  module: string = "MACHINETYPE";

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    DeviceType: new FormControl("", Validators.required),
    SerialNumber: new FormControl(""),
    Warranty: new FormControl(""),
    Status: new FormControl(null),
    PurchaseDate: new FormControl(null),
    Manufacturer: new FormControl(null)

  });
  deviceType: CommonDropdownModel[] = [];
  ManufacturerFetchData: CommonDropdownModel[] = [];
  manufacturerDispalyData: any;
  manufacturerData: any;



  get f() {
    return this.formGroup.controls;
  }


  constructor(private router: Router,
    private route: ActivatedRoute,
    private machineTypeService: MachineTypeService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public sharedService: SharedService) { }

  ngOnInit(): void {
    this.item.purchaseDate = moment();

    this.machineTypeService.fetch_Enum("DeviceType").then((response) => {
      this.deviceType = response;
    });


    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.machineTypeService
          .getMachineType(id)
          .then((response) => {
            this.editmanufacturerData().then(() => {
              this.item = response;
            });
          });
      }
      else {
        this.item = new MachineTypeModel();
        this.item.status = "ACTIVE";
        this.item.purchaseDate = moment();

      }
    });

  }
  onCodeChange(code) {
    this.item.code = code;
  }

  onDeviceTypeSelection(event) {
    this.item.deviceType = event;
  }
  onStatusChange(status) {
    this.item.status = status;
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
      this.machineTypeService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.machineTypeService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onDateChange(datevalue, fieldName) {
    if(fieldName === 'purchaseDate') {
      this.item.purchaseDate = datevalue;
    }

  }


  onBackClick() {
    this.backToList();
  }
  backToList() {
    this.router.navigate(["labintegration/machine-type"]);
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
              resolve(this.ManufacturerFetchData);
              return this.ManufacturerFetchData;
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
        this.sharedService.fetchOdata("vendorType eq 'MANUFACTURER' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response) {
        current.ManufacturerFetchData = response[0].value;
        resolve();
      });
    });
  }

  onmanufacturerSelection(event) {
    this.item.manufacturer = event.item.id;
    this.manufacturerDispalyData = event.item.name;
  }

  editmanufacturerData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService.fetchOdata("vendorType eq 'MANUFACTURER'", "").then((response: any) => {
        this.manufacturerData = response.value;
        var manufacturer = this.manufacturerData.find(x => x.id == this.item.manufacturer)
        if(manufacturer) {
          this.manufacturerDispalyData = manufacturer;
        } else {
          this.manufacturerDispalyData = "";
        }
      });
      resolve()
    });

  }

}
