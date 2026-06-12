import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HlsevensplitService } from '../../services/hlsevensplit-service';
import { HL7ResultSplit, hlsevensplitModel } from '../../models/hlsevensplit';
import { SharedService } from '../../services/shared.service';
import { RejectedResponse } from "pck-api";

@Component({
  selector: 'lab-hlsevensplit-detail',
  templateUrl: './hlsevensplit-detail.component.html',
  styleUrls: ['./hlsevensplit-detail.component.scss']
})
export class HlsevensplitDetailComponent implements OnInit {
  @ViewChild('MachineTypeDDL', { static: false })
  public MachineTypeDDLComponent: MatSelectComponent;


  module: string = "DEVICECOMMUNICATIONSETTING"

  item: hlsevensplitModel = new hlsevensplitModel();

  HL7Result: HL7ResultSplit = new HL7ResultSplit()

  ////itemformate: formate = new formate();



  deviceType: CommonDropdownModel[] = [];

  framSelected: string;
  submitted = false;
  RoleData: any;
  RoleDataformate: any;



  constructor(private router: Router,
    public hlsevensplitService: HlsevensplitService,
    public sharedService: SharedService,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }


  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    MachineType: new FormControl(""),
    Status: new FormControl(null),
    formateone: new FormControl(""),
    formatetwo: new FormControl(""),
    SampleNoPosition: new FormControl(""),
    TestSplit: new FormControl(""),
    TestNoPosition: new FormControl(""),
    TestNoSplitPosition: new FormControl(""),
    ResultNoPosition: new FormControl(""),
    TestNameSplitPosition: new FormControl(""),
    MaxResultLength: new FormControl(""),
    TestNameSplit: new FormControl(""),
    SampleSplit: new FormControl(""),
    radio: new FormControl("")

  });

  ngOnInit(): void {
    this.formGroup.controls['formateone'].disable();
    this.formGroup.controls['formatetwo'].disable();
    this.fotmatOneData();
    this.fotmateTwoData();

    this.sharedService.getMachineTypeList("", "").then((response: any) => {
      this.MachineTypeDDLComponent.setDataSource(response.value);
    });

    this.hlsevensplitService.fetch_Enum("MachineTypeHlsevensplit").then((response) => {
      this.deviceType = response;
    });

    this.framSelected = "Format1";

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.hlsevensplitService
          .getHlsevensplit(id)
          .then((response) => {
            this.item = response;
            this.framSelected = this.item.interfaceFormat;
            this.bindPixModel(this.framSelected);
            if (this.framSelected == "Other")
              this.HL7Result = JSON.parse(response.splitingText);
            this.fotmatOneData();
            this.fotmateTwoData();
            // this.hide();
          });
      }
      else {
        this.item = new hlsevensplitModel();
        this.item.status = "ACTIVE";
        this.fotmatOneData();
        this.fotmateTwoData();
        this.item.interfaceFormat = "Format1";
      }
    });

  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onMachineTypeSelection(event) {
    this.item.interfaceType = event;
  }

  onNameSelection(event) {
    this.item.machineTypeId = event;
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

    this.RoleData = JSON.stringify(this.HL7Result);
    this.item.splitingText = this.RoleData;

    if(this.item.id) {
      this.hlsevensplitService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.hlsevensplitService.create(this.item).then(
        () => {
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

  onBackClick() {
    this.backToList();
  }
  backToList() {
    this.router.navigate(["labintegration/hlsevensplit"]);
  }


  Format1: boolean = true;
  Other: boolean = true;
  Format2: boolean = true;

  onFrameChange(event) {
    this.framSelected = event.value;
    this.item.interfaceFormat = event.value;
    this.bindPixModel(event.value);
    this.hide();

  }
  hide() {
    if(this.framSelected) {
      this.Format1 = true;
      this.Format2 = true;
      this.Other = true;
    } else {
      this.Format1 = false;
      this.Format2 = false;
      this.Other = false;
    }
  }



  onTextValueChange(field) {
    this.HL7Result[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.HL7Result[field.text] = field.value;
  }


  bindPixModel(formate) {
    if(formate == "Format1") {
      this.HL7Result.samplesplit = "OBR";
      this.HL7Result.sampleNoPosition = "3";
      this.HL7Result.testSplit = "OBX";
      this.HL7Result.testNoPosition = "5";
      this.HL7Result.testNoSplitPosition = "3";
      this.HL7Result.testNameSplit = "^";
      this.HL7Result.testNameSplitPosition = "1";
      this.HL7Result.resultNoPosition = "5";
      this.HL7Result.maxResultLength = "5";
    } else if(formate == "Format2") {
      this.HL7Result.samplesplit = "OBR";
      this.HL7Result.sampleNoPosition = "3";
      this.HL7Result.testSplit = "OBX";
      this.HL7Result.testNoPosition = "3";
      this.HL7Result.testNoSplitPosition = "0";
      this.HL7Result.testNameSplit = "";
      this.HL7Result.testNameSplitPosition = "1";
      this.HL7Result.resultNoPosition = "5";
      this.HL7Result.maxResultLength = "30";
    } else {
      this.HL7Result = new HL7ResultSplit();
    }
  }

  fotmatOneData() {
    this.item.forma1 = "MSH|^~\&|||||20200307160521||ORU^R01|1|P|2.3.1||||||UNICODE" +
      "PID|1||^^^^MR" +
      "PV1|1" +
      "OBR|1||4|00001^Automated Count^99MRC|||20200307154510|||||||||||||||||HM||||||||Administrator" +
      "OBX|1|IS|08001^Take Mode^99MRC||O||||||F" +
      "OBX|2|IS|08002^Blood Mode^99MRC||W||||||F" +
      "OBX|3|IS|08003^Test Mode^99MRC||CBC+DIFF||||||F" +
      "OBX|4|IS|01002^Ref Group^99MRC||General||||||F" +
      "OBX|5|NM|6690-2^WBC^LN||8.23|10*9/L|4.00-11.00|N|||F" +
      "OBX|6|NM|704-7^BAS#^LN||0.03|10*9/L|0.00-0.10|N|||F" +
      "OBX|7|NM|706-2^BAS%^LN||0.3|%|0.0-1.0|N|||F" +
      "OBX|8|NM|751-8^NEU#^LN||5.34|10*9/L|2.00-7.00|N|||F" +
      "OBX|9|NM|770-8^NEU%^LN||64.9|%|50.0-70.0|N|||F" +
      "OBX|10|NM|711-2^EOS#^LN||0.22|10*9/L|0.02-0.50|N|||F" +
      "OBX|11|NM|713-8^EOS%^LN||2.7|%|0.5-5.0|N|||F" +
      "OBX|12|NM|731-0^LYM#^LN||2.34|10*9/L|0.80-4.00|N|||F" +
      "OBX|13|NM|736-9^LYM%^LN||28.4|%|20.0-40.0|N|||F" +
      "OBX|14|NM|742-7^MON#^LN||0.30|10*9/L|0.12-1.20|N|||F" +
      "OBX|15|NM|5905-5^MON%^LN||3.7|%|3.0-12.0|N|||F" +
      "OBX|16|NM|26477-0^*ALY#^LN||0.00|10*9/L|0.00-0.00|N|||F" +
      "OBX|17|NM|13046-8^*ALY%^LN||0.1|%|0.0-0.0|H~N|||F" +
      "OBX|18|NM|10000^*LIC#^99MRC||0.01|10*9/L|0.00-0.00|H~N|||F" +
      "OBX|19|NM|10001^*LIC%^99MRC||0.1|%|0.0-0.0|H~N|||F" +
      "OBX|20|NM|30376-8^Blast#^LN||0.00|10*9/L|0.00-0.00|N|||F" +
      "OBX|21|NM|10049^Blast%^99MRC||0.1|%|0.0-0.0|H~N|||F" +
      "OBX|22|NM|10094^Pltclump#^99MRC||0.01|10*9/L|0.00-0.00|H~N|||F" +
      "OBX|23|NM|10095^Pltclump%^99MRC||0.1|%|0.0-0.0|H~N|||F" +
      "OBX|24|NM|10096^Lip#^99MRC||0.00|10*9/L|0.00-0.00|N|||F" +
      "OBX|25|NM|10097^Lip%^99MRC||0.0|%|0.0-0.0|N|||F" +
      "OBX|26|NM|789^RBC^LN||5.89|10*12/L|3.50-5.50|H~N|||F" +
      "OBX|27|NM|718-7^HGB^LN||18.1|g/dL|11.0-16.0|H~N|||F" +
      "OBX|28|NM|787-2^MCV^LN||86.3|fL|80.0-100.0|N|||F" +
      "OBX|29|NM|785-6^MCH^LN||30.7|pg|27.0-34.0|N|||F" +
      "OBX|30|NM|786-4^MCHC^LN||35.6|g/dL|32.0-36.0|N|||F" +
      "OBX|31|NM|788-0^RDW-CV^LN||13.3|%|11.0-16.0|N|||F" +
      "OBX|32|NM|21000-5^RDW-SD^LN||45.2|fL|35.0-56.0|N|||F" +
      "OBX|33|NM|4544-3^HCT^LN||50.8|%|37.0-54.0|N|||F" +
      "OBX|34|NM|777-3^PLT^LN||349|10*9/L|150-450|N|||F" +
      "OBX|35|NM|32623-1^MPV^LN||8.9|fL|7.0-11.0|N|||F" +
      "OBX|36|NM|32207-3^PDW^LN||16.5||9.0-17.0|N|||F" +
      "OBX|37|NM|10002^PCT^99MRC||3.09|mL/L|1.08-2.82|H~N|||F" +
      "OBX|38|NM|30392-5^NRBC#^LN||0.00|10*9/L|0.00-0.00|N|||F" +
      "OBX|39|NM|26461-4^NRBC%^LN||0.0|%|0.0-0.0|N|||F" +
      "OBX|40|NM|10013^PLCC^99MRC||74|10*9/L|30-90|N|||F" +
      "OBX|41|NM|10014^PLCR^99MRC||21.3|%|11.0-45.0|N|||F" +
      "OBX|42|NM|15009^WBC Histogram. Total^99MRC||128||||||F" +
      "OBX|43|ED|15008^WBC Histogram. BMP^99MRC||||||||F" +
      "OBX|44|NM|15051^RBC Histogram. Left Line^99MRC||18||||||F" +
      "OBX|45|NM|15052^RBC Histogram. Right Line^99MRC||84||||||F" +
      "OBX|46|NM|15057^RBC Histogram. Total^99MRC||128||||||F" +
      "OBX|47|ED|15056^RBC Histogram. BMP^99MRC||////||||||F" +
      "OBX|48|NM|15111^PLT Histogram. Left Line^99MRC||3||||||F" +
      "OBX|49|NM|15112^PLT Histogram. Right Line^99MRC||93||||||F" +
      "OBX|50|NM|15117^PLT Histogram. Total^99MRC||128||||||F" +
      "OBX|51|ED|15116^PLT Histogram. BMP^99MRC||||||||F" +
      "OBX|52|NM|15205^WBC DIFF Scattergram. Fsc dimension^99MRC||256||||||F" +
      "OBX|53|NM|15206^WBC DIFF Scattergram. Ssc dimension^99MRC||256||||||F" +
      "OBX|54|ED|15200^WBC DIFF Scattergram. BMP^99MRC||||||||F" +
      "OBX|55|NM|15255^Baso Scattergram. Fsc dimension^99MRC||256||||||F" +
      "OBX|56|NM|15256^Baso Scattergram. Ssc dimension^99MRC||256||||||F" +
      "OBX|57|ED|15250^Baso Scattergram. BMP^99MRC||//w==||||||F";



  }
  fotmateTwoData() {
    this.item.forma2 = "MSH|^~\&|2|3|LIS|PC|20130607111400||ORU^R01|4|P|2.3.1||||||UNICODE" +
      " PID|7||10||||1|" +
      " OBR|5||000000100001|2^3|||20130607111400||||||||3|||" +
      " OBX|1|NM|WBC||9.6|x10^3/L|4.0-10.0||||F||||||" +
      " OBX|1|NM|LY%||22.6|%|20.0-40.0||||F||||||" +
      "  OBX|1|NM|MO%||7.8|%|1.0-15.0||||F||||||" +
      "  OBX|1|NM|GR%||69.6|%|50.0-70.0||||F||||||" +
      "  OBX|1|NM|LY#||2.2|x10^3/L|0.6-4.1||||F||||||" +
      "  OBX|1|NM|MO#||0.8|x10^3/L|0.1-1.8||||F||||||" +
      " OBX|1|NM|GR#||6.6|x10^3/L|2.0-7.8||||F||||||" +
      " OBX|1|NM|RBC||4.53|x10^6/L|3.50-6.00||||F||||||" +
      "OBX|1|NM|HGB||14.7|g/dL|12.5-18.0||||F||||||" +
      "  OBX|1|NM|HCT||41.0|%|35.0-54.0||||F||||||" +
      "  OBX|1|NM|MCV||90.7|fL|80.0-100.0||||F||||||" +
      " OBX|1|NM|MCH||32.4|Pg|26.0-34.0||||F||||||" +
      "  OBX|1|NM|MCHC||35.8|g/dL|31.5-36.0||||F||||||" +
      "  OBX|1|NM|RDW_CV||12.8|%|11.0-16.0||||F||||||" +
      " OBX|1|NM|RDW_SD||45.7|fL|35.0-56.0||||F||||||" +
      "  OBX|1|NM|PLT||192|x10^3/L|150-450||||F||||||" +
      "  OBX|1|NM|MPV||10.1|fL|6.5-12.0||||F||||||" +
      " OBX|1|NM|PDW||13.0|fL|9.0-17.0||||F||||||" +
      " OBX|1|NM|PCT||0.19|%|0.10-0.28||||F||||||" +
      "  OBX|1|NM|P_LCR||26.5|%|11.0-45.0||||F||||||" +
      "  OBX|1|NM|P_LCC||50|x10^3/L|11-135||||F||||||" +
      " OBX|1|NM|WBCHistogram^LeftLine||21||||||F||||||" +
      " OBX|1|NM|WBCHistogram^RightLine||70||||||F||||||" +
      "  OBX|1|NM|WBCHistogram^MiddleLine||89||||||F||||||" +
      "  OBX|1|ED|WBCHistogram||3^Histogram^32Byte^HEX^00000000000" +
      "  OBX|1|NM|RBCHistogram^LeftLine||25||||||F||||||" +
      "  OBX|1|NM|RBCHistogram^RightLine||158||||||F||||||" +
      " OBX|1|ED|RBCHistogram||3^Histogram^32Byte^HEX^000000" +
      " OBX|1|NM|PLTHistogram^LeftLine||8||||||F||||||" +
      " OBX|1|NM|PLTHistogram^RightLine||240||||||F||||||" +
      "OBX|1|ED|PLTHistogram||3^Histogram^32Byte^HEX^000000000000000000000000000002050A121D2A3B4E63788EA2B5C5D2DAE0E2E2E0DEDDDCDCDDDFDFDFDDD8D0C7BCB1A69D97928F8E8D8B8986807A726B645E5A5654524F4B47433E3A3634323130302F2F2D2B292623201D1B1917161617171818191919191919191919191919191919191817161513110F0E0D0C0C0C0C0C||||||F||||||";


  }
}
