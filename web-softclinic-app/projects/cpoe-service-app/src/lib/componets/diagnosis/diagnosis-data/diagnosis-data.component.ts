import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, InlineEditableTableComponent, CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisDataModel, ExclusionsDiagnosisModel, InclusionsDiagnosisModel } from '../../../models/diagnosis-data-model';
import { DiagnosisService } from '../../../services/Diagnosis-service';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { id } from 'date-fns/locale';




@Component({
  selector: 'cpoe-diagnosis-data',
  templateUrl: './diagnosis-data.component.html',
  styleUrls: ['./diagnosis-data.component.scss']
})
export class DiagnosisDataComponent implements OnInit {
  @ViewChild('DiagnosisData', { static: true })
  public DiagnosisData: InlineEditableTableComponent;
  @ViewChild('InclusionsData', { static: true })
  public InclusionsData: InlineEditableTableComponent;
  @ViewChild('ExclusionsData', { static: true })
  public ExclusionsData: InlineEditableTableComponent;
  AssociationTypeData: CommonDropdownModel[] = [];
  PropertyTypeData: CommonDropdownModel[] = [];
  descriptionData: any = [];
  IsDisabled: boolean = true;
  //AssoicationsData
  data: DiagnosisDataModel[] = [];
  @Input() item: DiagnosisDataModel;
  //InclusionsData
  inclusionsData: InclusionsDiagnosisModel[] = [];
  @Input() inclusionsItem: InclusionsDiagnosisModel;
  //ExclusionsData
  exclusionsData: ExclusionsDiagnosisModel[] = [];
  @Input() exclusionsItem: ExclusionsDiagnosisModel;
  diagnosisDataForm = new FormGroup({
    AssociationTypeId: new FormControl(null),
    PropertyTypeId: new FormControl(null),
    Code: new FormControl(null),
    Description: new FormControl(null)
  });
  exclusionDataForm = new FormGroup({
    PropertyTypeId: new FormControl(null),
    ExclusionText: new FormControl(null),
    Code: new FormControl(null),
    Description: new FormControl(null)
  });
  inclusionDataForm = new FormGroup({
    PropertyTypeId: new FormControl(null),
    InclusionText: new FormControl(null),
    Code: new FormControl(null),
    Description: new FormControl(null)
  });

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;

  public associationTypeHeader: string = "";
  public inclusionHeader: string = "";
  public exclusionHeader: string = "";

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  descriptionFetchData: any;
  descriptionDataDisplay: any;

  constructor(
    private dignosisService: DiagnosisService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit() {
    this.diagnosisDataForm.controls["Code"].disable();
    this.inclusionDataForm.controls["Code"].disable();
    this.exclusionDataForm.controls["Code"].disable();
    this.diagnosisDataForm.updateValueAndValidity();
    this.inclusionDataForm.updateValueAndValidity();
    this.exclusionDataForm.updateValueAndValidity();

    this.associationTypeHeader = this.translationService.translate("Diagnosis.AssociationType");
    this.inclusionHeader = this.translationService.translate("Diagnosis.Inclusions");
    this.exclusionHeader = this.translationService.translate("Diagnosis.Exclusions");
    this.dignosisService.fetch_Enum('AssociationType').then((response: any) => {
      this.AssociationTypeData = response;
    });
    this.dignosisService.fetch_Enum('PropertyType').then((response: any) => {
      this.PropertyTypeData = response;
    });
    // this.dignosisService.GetAllDaignosis().then((response: any) => {
    //   response.forEach(element => {
    //     element.displayName = element.description;
    //     element.name = element.description;
    //   });
    //   this.descriptionData = response;
    // });

    // this.bindcompo().then(() => {
    //   this.getDataDescription();
    // });

    // this.bindInclusionsCompo().then(() => {
    //   this.getDataDescription();
    // });

    // this.bindExclusionscCompo().then(() => {
    //   this.getDataDescription();
    // });

  }
  public bindcompo() {
    console.log("bind called 1");
    this.DiagnosisData.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);

        console.log("bind called 2");
      })
    );

    console.log("bind called 3");
    this.DiagnosisData.validateRow = ((row: DiagnosisDataModel) => {
      if(row.associationTypeId != "00000000-0000-0000-0000-000000000000") {
        if(row.propertyTypeId == "00000000-0000-0000-0000-000000000000") {
          const propertyTypeId = this.diagnosisDataForm.controls["PropertyTypeId"];
          propertyTypeId.setErrors({ mustMatch: true });
          this.diagnosisDataForm.get("PropertyTypeId").setValidators([Validators.required]);
          this.diagnosisDataForm.updateValueAndValidity();
          return 'Property Type required';
        }
        // const code = this.diagnosisDataForm.controls["Code"];
        // code.setErrors({ mustMatch: true });
        if(row.description == "00000000-0000-0000-0000-000000000000") {
          const description = this.diagnosisDataForm.controls["Description"];
          description.setErrors({ mustMatch: true });

          //this.diagnosisDataForm.get("Code").setValidators([Validators.required]);
          this.diagnosisDataForm.get("Description").setValidators([Validators.required]);
          this.diagnosisDataForm.updateValueAndValidity();
          return 'Description required';
        }

        if(!row.propertyTypeId) {
          return 'Property Type required';
        }
        // if(row.code === "") {
        //   return 'Code required';
        // }
        if(row.description === "") {
          return 'Description required';
        }

        return;
      } else {
        if (row.associationTypeId == "00000000-0000-0000-0000-000000000000")
          return 'Association Type required';
      }

    });
    this.DiagnosisData.refresh();
  }
  public bindInclusionsCompo() {
    this.InclusionsData.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.inclusionsData);
      })
    );
    this.InclusionsData.validateRow = ((row: InclusionsDiagnosisModel) => {
      if(row.propertyTypeId != "00000000-0000-0000-0000-000000000000") {
        // const inclusionText = this.inclusionDataForm.controls["InclusionText"];
        // inclusionText.setErrors({ mustMatch: true });
        if(row.description == "00000000-0000-0000-0000-000000000000") {
          // const code = this.inclusionDataForm.controls["Code"];
          // code.setErrors({ mustMatch: true });
          const description = this.inclusionDataForm.controls["Description"];
          description.setErrors({ mustMatch: true });
          this.inclusionDataForm.get("Description").setValidators([Validators.required]);
          this.inclusionDataForm.updateValueAndValidity();
          return 'Description required';
        }
        //  this.inclusionDataForm.get("InclusionText").setValidators([Validators.required]);
        // this.inclusionDataForm.get("Code").setValidators([Validators.required]);
        // if(row.inclusionText === "") {
        //   return 'Inclusion Text required';
        // }
        // if(row.code === "") {
        //   return 'Code required';
        // }
        if(row.description === "00000000-0000-0000-0000-000000000000") {
          return 'Description required';
        }
        return;
      } else {
        if (row.propertyTypeId == "00000000-0000-0000-0000-000000000000")
          return 'Property Type required';
      }

    });
    this.InclusionsData.refresh();
  }
  public bindExclusionscCompo() {
    this.ExclusionsData.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.exclusionsData);
      })
    );
    this.ExclusionsData.validateRow = ((row: ExclusionsDiagnosisModel) => {
      if(row.propertyTypeId != "00000000-0000-0000-0000-000000000000") {
        // const exclusionText = this.exclusionDataForm.controls["ExclusionText"];
        // exclusionText.setErrors({ mustMatch: true });
        if(row.description == "00000000-0000-0000-0000-000000000000") {
          // const code = this.exclusionDataForm.controls["Code"];
          // code.setErrors({ mustMatch: true });
          const description = this.exclusionDataForm.controls["Description"];
          description.setErrors({ mustMatch: true });
          this.exclusionDataForm.get("Description").setValidators([Validators.required]);
          this.exclusionDataForm.updateValueAndValidity();
          return 'Description required';
        }   // this.exclusionDataForm.get("ExclusionText").setValidators([Validators.required]);
        // this.exclusionDataForm.get("Code").setValidators([Validators.required]);
        // if(row.exclusionText === "") {
        //   return 'Exculsion Text required';
        // }
        if(row.code === "") {
          return 'Code required';
        }
        if(row.description === "00000000-0000-0000-0000-000000000000") {
          return 'Description required';
        }
        return;
      } else {
        if (row.propertyTypeId == "00000000-0000-0000-0000-000000000000")
          return 'Property Type required';
      }

    });
    this.ExclusionsData.refresh();
  }

  getAssociationType(id: string) {
    if (this.AssociationTypeData == undefined || this.AssociationTypeData == null || this.AssociationTypeData.length <= 0) { return ""; }
    return this.AssociationTypeData.find(x => x.id === id) ? this.AssociationTypeData.find(x => x.id === id).displayName : "";
    //return this.AssociationTypeData.find(x => x.id === id).displayName;
  }

  getPropertyType(id: string) {
    if (this.PropertyTypeData == undefined || this.PropertyTypeData == null || this.PropertyTypeData.length <= 0) { return ""; }
    return this.PropertyTypeData.find(x => x.id === id) ? this.PropertyTypeData.find(x => x.id === id).displayName : "";

    // return this.PropertyTypeData.find(x => x.id === id).displayName;
  }
  getDescription(id: string) {
    if(id === "00000000-0000-0000-0000-000000000000") {
      return;
    }
    else {
      if (this.descriptionDataDisplay == undefined || this.descriptionDataDisplay == null || this.descriptionDataDisplay.length <= 0) { return ""; }
      return this.descriptionDataDisplay.find(x => x.id === id) ? this.descriptionDataDisplay.find(x => x.id === id).displayName : "";
      //return this.descriptionDataDisplay.find(x => x.id === id).displayName;
    }
  }

  public getData() {
    var data = this.DiagnosisData.dataSource.data;
    if(data.length > 0) {
      this.DiagnosisData.dataSource.data.forEach(element => {
        if (typeof (element.description) != "string") {
          element.description = element.description.id;
        }
      });
    }
    return this.DiagnosisData.dataSource.data;
  }
  public getExclusionsData() {
    var data = this.ExclusionsData.dataSource.data;
    if(data.length > 0) {
      this.ExclusionsData.dataSource.data.forEach(element => {
        if (typeof (element.description) != "string") {
          element.description = element.description.id;
        }
      });
    }

    return this.ExclusionsData.dataSource.data;
  }
  public getInclusionsData() {
    var data = this.InclusionsData.dataSource.data;
    if(data.length > 0) {
      this.InclusionsData.dataSource.data.forEach(element => {
        if (typeof (element.description) != "string") {
          element.description = element.description.id;
        }
      });
    }
    return this.InclusionsData.dataSource.data;
  }

  public additem() {
    let item = new DiagnosisDataModel();
    item.associationTypeId = "00000000-0000-0000-0000-000000000000";
    item.propertyTypeId = "00000000-0000-0000-0000-000000000000";
    item.code = "";
    item.description = "00000000-0000-0000-0000-000000000000";
    this.diagnosisDataForm.controls["Description"].setValidators(null);
    this.diagnosisDataForm.controls["PropertyTypeId"].setValidators(null);
    this.diagnosisDataForm.updateValueAndValidity();
    this.DiagnosisData.addItem(item);
  }
  public addInclusionsItem() {
    let item = new InclusionsDiagnosisModel();
    item.inclusionText = "";
    item.propertyTypeId = "00000000-0000-0000-0000-000000000000";
    item.code = "";
    item.description = "00000000-0000-0000-0000-000000000000";
    this.inclusionDataForm.controls["Description"].setValidators(null);
    this.inclusionDataForm.controls["InclusionText"].setValidators(null);
    this.inclusionDataForm.controls["PropertyTypeId"].setValidators(null);
    this.inclusionDataForm.updateValueAndValidity();
    this.InclusionsData.addItem(item);
  }
  public addExclusionsItem() {
    let item = new ExclusionsDiagnosisModel();
    item.exclusionText = "";
    item.propertyTypeId = "00000000-0000-0000-0000-000000000000";
    item.code = "";
    item.description = "00000000-0000-0000-0000-000000000000";
    this.exclusionDataForm.controls["Code"].setValidators(null);
    this.exclusionDataForm.controls["Description"].setValidators(null);
    this.exclusionDataForm.controls["ExclusionText"].setValidators(null);
    this.exclusionDataForm.controls["PropertyTypeId"].setValidators(null);
    this.exclusionDataForm.updateValueAndValidity();
    this.ExclusionsData.addItem(item);
  }
  AssociationChange(row: any) {
    if(row) {
      row.code = this.descriptionData.find(x => x.id == row.description).code;
    }
  }
  InclusionsChange(row: any) {
    if(row) {
      row.code = this.descriptionData.find(x => x.id == row.description).code;
    }
  }
  ExclusionChange(row: any) {
    if(row) {
      row.code = this.descriptionData.find(x => x.id == row.description).code;
    }
  }
  ondescriptionSelection(event, row) {
    row.description = event.item.id
    row.code = event.item.code;
    row.displayNameDescription = event.item.name;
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
              resolve(this.descriptionFetchData);
              return this.descriptionFetchData;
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
        this.dignosisService.fetchOdata("contains(tolower(description),tolower('" + term + "'))", "id,displayName,description,code")
      ]).then(function (response) {
        response[0].value.forEach(element => {
          element.displayName = element.description;
          element.name = element.description;
        });
        current.descriptionFetchData = response[0].value;
        resolve();
      });
    });
  }

  getDataDescription() {
    if(this.DiagnosisData.dataSource.data.length > 0) {
      var description = this.DiagnosisData.dataSource.data.map(x => x.description);
      this.dignosisService.fetchOdata("id in(" + description + ")", "").then((response: any) => {
        this.descriptionDataDisplay = response.value;
        this.descriptionDataDisplay.forEach(element => {
          element.displayName = element.id;
          element.name = element.id;
        });
      });
    }
  }

  editDataBind(event: any) {
    this.dignosisService.fetchOdata("id in(" + event.description + ")", "id,name,displayName,description").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.description;
        element.name = element.description;
      });
      event.description = response.value[0];
    });

  }
  Edititem(edititem: any) {
    var data = this.DiagnosisData.dataSource.data
    if(data.length > 0) {
      this.DiagnosisData.dataSource.data.forEach(element => {
        if (typeof (element.description) != "string") {
          element.description = element.description.id;
        }
      });
      return data;
    }
  }
}
