import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from "@angular/core";
import { RefractionCorrectionService } from "../../../../services/refraction-correction-service";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "cpoe-refractioncorrection",
  templateUrl: "./refractioncorrection.component.html",
  styleUrls: ["./refractioncorrection.component.css"],
})
export class RefractioncorrectionComponent implements OnInit, OnChanges {
  @Input() appointmentId: string = "";
  @Input() patientId: string = "";

  @Input() RefractCorrectData: any = [];

  constructor(
    private refractionCorrectionService: RefractionCorrectionService,
    public spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.bindRefraction();
  }

  bindRefraction(): Promise<void> {
    // this.spinner.show("dynemicPortletSpinner");
    return new Promise((resolve, reject) => {
      if (
        (this.patientId != "00000000-0000-0000-0000-000000000000" &&
          this.patientId != undefined) ||
        (this.appointmentId != "00000000-0000-0000-0000-000000000000" &&
          this.appointmentId != undefined)
      ) {
        this.refractionCorrectionService
          .getRefractionData(this.patientId, this.appointmentId)
          .then((response: any) => {
            this.RefractCorrectData = response;
            // this.spinner.hide("dynemicPortletSpinner");
            resolve(this.RefractCorrectData);
          })
          .catch((reason) => {
            // this.spinner.hide("dynemicPortletSpinner");
          });
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {}

  clearRefractCorrectData() {
    this.RefractCorrectData = [];
  }
}
