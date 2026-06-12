import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { RejectedResponse } from "pck-api";
import { RefractionModel } from "../../../../../models/refraction-model";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { RefractionCorrectionService } from "../../../../../services/refraction-correction-service";

@Component({
  selector: "cpoe-add-refraction-correction",
  templateUrl: "./add-refraction-correction.component.html",
  styleUrls: ["./add-refraction-correction.component.css"],
})
export class AddRefractionCorrectionComponent implements OnInit, OnChanges {
  @Input() refractData: any;
  @Output() onCancelClick = new EventEmitter<any>();
  itemRefrac: RefractionModel = new RefractionModel();
  submitted: boolean = false;

  item: any = [];
  dropdownData = [
    "Normal",
    "Abnormal",
    "Partial Color Blind",
    "Complete Color Blind",
  ];
  dropdownData2 = [];
  eyedata = [
    {
      key: 0,
      name: this.translationService.translate(
        "RefractionCorrectionDetail.Findings"
      ),
    },
    {
      key: 1,
      name: this.translationService.translate(
        "RefractionCorrectionDetail.Distance"
      ),
    },
    {
      key: 2,
      name: this.translationService.translate(
        "RefractionCorrectionDetail.Near"
      ),
    },
    {
      key: 3,
      name: this.translationService.translate(
        "RefractionCorrectionDetail.Vision"
      ),
    },
    {
      key: 4,
      name: this.translationService.translate(
        "RefractionCorrectionDetail.Keratometry"
      ),
    },
    {
      key: 5,
      name: this.translationService.translate(
        "RefractionCorrectionDetail.Others"
      ),
    },
  ];

  refractionDataForm = new FormGroup({});

  /*refractionDataForm = new FormGroup({
    findingRightSph: new FormControl(""),
    findingRightCyl: new FormControl(null),
    findingRightAxis: new FormControl(null),
    findingRightVision: new FormControl(null),
    findingLeftSph: new FormControl(null),
    findingLeftCyl: new FormControl(null),
    findingLeftAxis: new FormControl(null),
    findingftVision: new FormControl(null),

    distanceRightSph: new FormControl(""),
    distanceRightCyl: new FormControl(null),
    distanceRightAxis: new FormControl(null),
    distanceRightVision: new FormControl(null),
    distanceLeftSph: new FormControl(null),
    distanceLeftCyl: new FormControl(null),
    distanceLeftAxis: new FormControl(null),
    distanceLeftVision: new FormControl(null),

    nearRightSph: new FormControl(""),
    nearRightCyl: new FormControl(null),
    nearRightAxis: new FormControl(null),
    nearRightVision: new FormControl(null),
    nearLeftSph: new FormControl(null),
    nearLeftCyl: new FormControl(null),
    nearLeftAxis: new FormControl(null),
    nearLeftVision: new FormControl(null),

    visionRightSph: new FormControl(""),
    visionRightCyl: new FormControl(null),
    visionRightAxis: new FormControl(null),
    visionRightVision: new FormControl(null),
    visionLeftSph: new FormControl(null),
    visionLeftCyl: new FormControl(null),
    visionLeftAxis: new FormControl(null),
    visionLeftVision: new FormControl(null),

    Remarks: new FormControl(null)
  });*/

  constructor(
    public modalService: NgbModal,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private refractionCorrectionService: RefractionCorrectionService
  ) {}

  ngOnInit(): void {
    this.refractionCorrectionService
      .getRefractionCorrectionList()
      .then((res) => {
        this.dropdownData2 = res;
      });

    this.bindRefraction();
  }

  bindRefraction(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.refractionCorrectionService
        .getRefractionData(
          this.refractData.patientId,
          this.refractData.appointmentId
        )
        .then((response: any) => {
          if (response.length > 0) {
            this.item = response;
            /*response.forEach((element, index) => {
            var itemRefrac = new RefractionModel();
            itemRefrac.patientId = this.refractData.patientId;
            itemRefrac.visitNumberId = this.refractData.visitNumberId;
            itemRefrac.appointmentId = this.refractData.appointmentId;
            itemRefrac.doctorId = this.refractData.doctorId;
            itemRefrac.visitTypeId = this.refractData.visitTypeId;
            itemRefrac.sequence = response.sequence
            itemRefrac.eyeType = response.eyeType;
            itemRefrac.rightSph = response.rightSph;
            itemRefrac.id = response.id;
            this.item.push(itemRefrac);
          });*/
          } else {
            this.eyedata.forEach((element, index) => {
              var itemRefrac = new RefractionModel();
              itemRefrac.patientId = this.refractData.patientId;
              itemRefrac.visitNumberId = this.refractData.visitNumberId;
              itemRefrac.appointmentId = this.refractData.appointmentId;
              itemRefrac.doctorId = this.refractData.doctorId;
              itemRefrac.visitTypeId = this.refractData.visitTypeId;
              itemRefrac.facilityId = this.refractData.facilityId;
              itemRefrac.sequence = index;
              itemRefrac.eyeType = element.name;
              this.item.push(itemRefrac);
            });
          }
          resolve(response);
        });
    });
  }

  valid_number(event) {
    var charCode = event.which ? event.which : event.keyCode;
    if (
      (charCode >= 48 && charCode <= 57) ||
      charCode == 46 ||
      charCode == 43 ||
      charCode == 45
    ) {
      return true;
    } else {
      return false;
    }
  }
  onTextValueChange(event, index, field) {
    if (field == "Remarks" || field == "Others" || field == "Ishihara") {
      this.item[index][field] = event.target.value;
    } else {
      this.item[index][field] = event.target.value;
      const pattern = /^[+-]?\d+(\.\d{1,2})?$/;
      // var isValid: boolean = pattern.test(this.item[index][field]);
      // if(isValid == true) {
      return true;
      // }
      // else if(this.item[index][field]) {
      this.item[index][field] = parseFloat(this.item[index][field]).toFixed(2);
      return this.item[index][field];
      // }
    }
  }

  onSelectValueChange(event, index, field) {
    this.item[index][field] = event.target.value;
  }

  clear(isFlag?: boolean) {
    this.item = new RefractionModel();
    this.submitted = false;
  }

  save(event: any, isColse?: boolean, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.submitted = true;
    if (this.item[0].id && this.item[0].id != null) {
      this.refractionCorrectionService.update(this.item).then(
        (respone: any) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );

          this.onBackClick(null, isColse, isSaveNext);
          this.clear();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(
            this.refractionDataForm,
            rejected
          );
        }
      );
    } else {
      this.refractionCorrectionService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );

          this.onBackClick(null, isColse, isSaveNext);
          this.clear();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(
            this.refractionDataForm,
            rejected
          );
        }
      );
    }
  }

  onBackClick(event?: any, isColse?: boolean, isSaveNext?: boolean) {
    this.clear();
    if (isColse || event) this.onCancelClick.emit("refractioncorrection");
    else if (isSaveNext)
      this.onCancelClick.emit({
        portletName: "refractioncorrection",
        saveAndNext: true,
      });

    this.modalService.dismissAll();
  }

  ngOnChanges(changes: SimpleChanges) {}
}
