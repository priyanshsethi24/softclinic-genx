import {
  Component,
  OnInit,
  Input,
  ElementRef,
  Renderer2,
  ViewChild,
  EventEmitter,
  Output,
} from "@angular/core";
import { PatientrefferealdetailModel } from "../../../models/patientrefferealdetail-model";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  GeneralPageTitleComponent,
} from "pck-general-components";
import { PatientregistrationService } from "../../../services/patientregistration-service";
import { NgbModal, ModalDismissReasons, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { FormControl, FormGroup } from "@angular/forms";
import { SharedService } from '../../../services/shared.service';
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import momentImported from 'moment';
const moment = momentImported;
@Component({
  selector: "psa-refferealdetails",
  templateUrl: "./refferealdetails.component.html",
  styleUrls: ["./refferealdetails.component.scss"],
})
export class RefferealdetailsComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("autolen", { static: true }) autolen: ElementRef;
  @ViewChild('autosize', { static: false }) autosize: CdkTextareaAutosize;

  @Input() item: PatientrefferealdetailModel;
  @Input() submitted: boolean;
  @Input() refferealDetailFormGroup: FormGroup;

  public ReferredByName: string;
  closeResult: string;

  referredToData: CommonDropdownModel[] = [];
  referredByData: CommonDropdownModel[] = [];
  ReferredByDoctorNameData: CommonDropdownModel[] = [];
  ReferredByHospitalNameData: CommonDropdownModel[] = [];
  ReferredByOtherNameData: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;

  constructor(private modalService: NgbModal,
    private renderer: Renderer2,
    private patientregistrationservice: PatientregistrationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService) { }

  async ngOnInit() {
    this.item.referringDate = moment();
    await this.sharedService
      .getReferralss("", "name,displayName,id,referredBy")
      .then((response: any) => {
        this.referredByData = response.value;
        this.referredByData.forEach(element => {
          element.displayName = element.name;
        });

        this.ReferredByDoctorNameData = response.value.filter(
          (item) => item.referredBy === "ReferredbyDoctor"
        );
        this.ReferredByHospitalNameData = response.value.filter(
          (item) => item.referredBy === "ReferredbyHospital"
        );
        this.ReferredByOtherNameData = response.value.filter(
          (item) => item.referredBy === "ReferredbyOther"
        );
      });
    const refToId = this.item.referredToId;
    if (this.item.referredToType == "Department") {
      await this.sharedService.GetDepartmentList("", "").then((response: any) => {
        this.referredToData = response.value;
        this.item.referredToId = refToId;
      });
    }
    else {
      this.item.referredToType = "Doctor";
      await this.sharedService.getdoctorlist().then((response) => {
        this.referredToData = response;
        this.item.referredToId = refToId;
      });
    }
    this.item.referredFrom = 'doctor';
    await this.setReferredBData(this.item.referredFrom);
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

  openLarge(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
      windowClass: 'centre-popup-custom', centered: true
    });
  }

  onSave(referredName) {
    //this.modalService.dismissAll();
    this.sharedService
      .getReferralss("", "")
      .then((response: any) => {
        this.referredByData = response.value;
        this.item.referredBy = referredName.name;
      });
    this.modalReference.close();
  }

  onCancel(event) {
    this.modalReference.close();
    //this.modalService.dismissAll();
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  getReferredByName(): string {
    return this.ReferredByName;
  }

  // onReferredByClear() {
  //   this.item.referredBy = '00000000-0000-0000-0000-000000000000';
  // }

  onReferredByClear() {
    this.item.referredBy = '';
    this.refferealDetailFormGroup.get('referredBy')?.setValue(null);
  }


  public addCustomUser(name: string) {
    this.ReferredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen"
    ) as HTMLElement;
    element.click();
  }

  onreferredToDataSelection(event) {
    this.item.referredToId = event;
  }

  public onreferredtoChange($event) {
    if ($event.value == "Department") {
      this.sharedService.GetDepartmentList("", "").then((response: any) => {
        this.referredToData = response.value;
      });
    } else {
      this.sharedService.getdoctorlist().then((response) => {
        this.referredToData = response;
      });
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'referringDate') {
      this.item.referringDate = datevalue;
    }
  }
  oneferredBySelection(event) {
    this.item.referredBy = event;
  }

  onReferredFromChange(event) {
    this.item.referredFrom = event?.value;
    this.setReferredBData(event?.value);
  }


  public async setReferredBData(referredFrom) {
    switch (referredFrom) {
      case 'hospital':
        this.referredByData = [...this.ReferredByHospitalNameData];
        break;
      case 'doctor':
        this.referredByData = [...this.ReferredByDoctorNameData];
        break;
      case 'other':
        this.referredByData = [...this.ReferredByOtherNameData];
        break;
      default:
        this.referredByData = [];
        break;
    }
  }


}
