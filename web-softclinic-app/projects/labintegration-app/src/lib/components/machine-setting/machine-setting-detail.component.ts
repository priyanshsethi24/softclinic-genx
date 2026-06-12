import { MachineSettingService } from './../../services/machine-setting-service';
import { MachineSettingModel } from './../../models/machine-setting';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,
} from "pck-general-components";
import { SharedService } from '../../services/shared.service';
import { RejectedResponse } from "pck-api";

@Component({
  selector: 'lab-machine-setting-detail',
  templateUrl: './machine-setting-detail.component.html',
  styleUrls: ['./machine-setting-detail.component.scss']
})
export class MachineSettingDetailComponent implements OnInit {
  @ViewChild('MachineTypeDDL', { static: false })
  public MachineTypeDDLComponent: MatSelectComponent;



  item: MachineSettingModel = new MachineSettingModel();

  module: string = "MACHINESETTING";

  submitted = false;
  connectionTypeListData: CommonDropdownModel[] = [];
  connectionAsListData: CommonDropdownModel[] = [];
  resultTypeData: CommonDropdownModel[] = [];
  stopBitsListData: CommonDropdownModel[] = [];
  dataBitsData: CommonDropdownModel[] = [];
  baudRateData: CommonDropdownModel[] = [];
  parityData: CommonDropdownModel[] = [];
  comportData: CommonDropdownModel[] = [];
  connectionAsHide: boolean = true;
  serverPortNoHide: boolean = true;
  serverIpaddressHide: boolean = true;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private machineSettingService: MachineSettingService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService) { }

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    ResultType: new FormControl("", Validators.required),
    ProtocolType: new FormControl(""),
    Comport: new FormControl(""),
    BaudRate: new FormControl(""),
    Parity: new FormControl(""),
    StopBits: new FormControl(""),
    DataBits: new FormControl(""),
    ConnectionType: new FormControl(""),
    ConnectionAs: new FormControl(""),
    ServerPortNo: new FormControl(""),
    Status: new FormControl(null),
    ServerIpaddress: new FormControl("")

  });

  ngOnInit(): void {

    this.sharedService.getMachineTypeList("", "").then((response: any) => {
      this.MachineTypeDDLComponent.setDataSource(response.value);
    });

    this.machineSettingService.fetch_Enum("ConnectionType").then((response) => {
      this.connectionTypeListData = response;
    });

    this.machineSettingService.fetch_Enum("ConnectionAs").then((response) => {
      this.connectionAsListData = response;
    });

    this.machineSettingService.fetch_Enum("ResultType").then((response) => {
      this.resultTypeData = response;
    });

    this.machineSettingService.fetch_Enum("StopBits").then((response) => {
      this.stopBitsListData = response;
    });

    this.machineSettingService.fetch_Enum("BaudRate").then((response) => {
      this.baudRateData = response;
      this.baudRateData.forEach(element => {
        element.id = element.id.replace("A", "");
      })
    });

    this.machineSettingService.fetch_Enum("DataBits").then((response) => {

      this.dataBitsData = response;
      this.dataBitsData.forEach(element => {
        element.id = element.id.replace("A", "");
      })
    });

    this.machineSettingService.fetch_Enum("Parity").then((response) => {
      this.parityData = response;
    });


    this.machineSettingService.getSerialPorts().then((response: any) => {
      this.comportData = response;
      this.comportData.forEach(element => {
        element.displayName = element.name;
        element.id = element.name;
      });
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.machineSettingService
          .getMachineSetting(id)
          .then((response) => {
            this.item = response;
            this.item.baudRatebind = response.baudRate.toString();
            this.item.dataBitsbind = response.dataBits.toString();
            this.hideandShow();

          });
      }
      else {
        this.item = new MachineSettingModel();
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
      this.machineSettingService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.machineSettingService.create(this.item).then((response) => {
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    }

  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onDeviceTypeSelection(event) {
    this.item.machineType = event;
  }

  onResultTypeSelection(event) {
    this.item.resultType = event;
  }

  onProtocolTypeSelection(event) {
    this.item.protocolType = event;
  }

  onComportSelection(event) {
    this.item.comport = event;
  }

  onBaudRateSelection(event) {
    this.item.baudRatebind = event;
    this.item.baudRate = Number(event)
  }

  onParitySelection(event) {
    this.item.parity = event;
  }

  onStopBitsSelection(event) {
    this.item.stopBits = event;
  }

  onDataBitsSelection(event) {
    this.item.dataBitsbind = event;
    this.item.dataBits = Number(event);
  }

  onConnectionTypeSelection(event) {
    this.item.connectionType = event;
    this.hideandShow();

  }

  hideandShow() {
    if(this.item.connectionType == "LAN") {
      this.connectionAsHide = false;
      this.formGroup.controls["ConnectionAs"].setValidators([Validators.required]);
      this.formGroup.controls["ServerPortNo"].setValidators([Validators.required]);
      this.formGroup.controls["ServerIpaddress"].setValidators([Validators.required]);
    } else {
      this.formGroup.controls["ConnectionAs"].setValidators(null);
      this.formGroup.controls["ServerPortNo"].setValidators(null);
      this.formGroup.controls["ServerIpaddress"].setValidators(null);
      this.connectionAsHide = true;
    }
    this.formGroup.updateValueAndValidity();

    if(this.item.connectionType == "COM") {
      this.serverPortNoHide = false;
      this.formGroup.controls["Comport"].setValidators([Validators.required]);
      this.formGroup.controls["DataBits"].setValidators([Validators.required]);
      this.formGroup.controls["StopBits"].setValidators([Validators.required]);
      this.formGroup.controls["Parity"].setValidators([Validators.required]);
      this.formGroup.controls["BaudRate"].setValidators([Validators.required]);
      this.formGroup.updateValueAndValidity();
    } else {
      this.serverPortNoHide = true;
      this.formGroup.controls["Comport"].setValidators(null);
      this.formGroup.controls["DataBits"].setValidators(null);
      this.formGroup.controls["StopBits"].setValidators(null);
      this.formGroup.controls["Parity"].setValidators(null);
      this.formGroup.controls["BaudRate"].setValidators(null);
      this.formGroup.updateValueAndValidity();
    }
    this.formGroup.updateValueAndValidity();
  }



  onconnectionAsSelection(event) {
    this.item.connectionAs = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onBackClick() {
    this.backToList();
  }
  backToList() {
    this.router.navigate(["labintegration/machine-setting"]);
  }

}
