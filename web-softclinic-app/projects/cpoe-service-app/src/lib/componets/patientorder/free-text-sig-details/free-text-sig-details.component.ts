import { Component, OnInit, EventEmitter, Output, Input } from "@angular/core";
import { CommonDropdownModel } from "pck-general-components";
import { PatientorderService } from "../../../services/patientorder-service";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  merge,
} from "rxjs/operators";
import { FormControl, FormGroup } from "@angular/forms";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

@Component({
  selector: "cpoe-free-text-sig-details",
  templateUrl: "./free-text-sig-details.component.html",
  styleUrls: ["./free-text-sig-details.component.scss"],
})
export class FreeTextSigDetailsComponent implements OnInit {
  faSearch = faSearch;
  @Output() onCancelFreetext = new EventEmitter<any>();
  @Output() onUpdateFreetext = new EventEmitter<any>();

  @Input() unitData: CommonDropdownModel[] = [];
  @Input() routeData: CommonDropdownModel[] = [];
  @Input() frequencyData: any[] = [];
  @Input() directionsData: CommonDropdownModel[] = [];
  @Input() durationData: CommonDropdownModel[] = [];
  @Input() DosageData: CommonDropdownModel[] = [];

  // @Input() routeItemData: CommonDropdownModel = new CommonDropdownModel();

  @Input() unitItem: any;
  @Input() routeItem: any;
  @Input() frequencyItem: any;
  @Input() directionItem: any;
  @Input() durationItem: any;
  @Input() dosageItem: any;

  searching = false;
  searchFailed = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();

  @Input() filterUnitSearchData = "";
  @Input() filterRouteSearchData = "";
  @Input() filterFrequencySearchData = "";
  @Input() filterDirectionSearchData = "";
  @Input() filterDurationSearchData = "";
  @Input() routeOfAdministrationData = "";
  @Input() filterdosageSearchData = "";

  formGroup = new FormGroup({
    UnitSearchFilter: new FormControl(null),
    RouteSearchFilter: new FormControl(null),
    FrequencySearchFilter: new FormControl(null),
    DirectionSearchFilter: new FormControl(null),
    DurationSearchFilter: new FormControl(null),
    DosageSearchFilter: new FormControl(null),
  });

  constructor(public patientorderService: PatientorderService) {}

  ngOnInit() {}

  formatter(value: any) {
    if (value.displayName) return value.displayName;
    return value;
  }

  routeformatter(value: any) {
    if (value.displayName) return value.displayName;
    return value;
  }

  filterUnitsearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.unitData
              .filter(
                (v) =>
                  v.displayName.toLowerCase().indexOf(term.toLowerCase()) > -1
              )
              .slice(0, 10)
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  };

  filterRoutesearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.routeData
              .filter(
                (v) =>
                  v.displayName != null &&
                  v.displayName.toLowerCase().indexOf(term.toLowerCase()) > -1
              )
              .slice(0, 10)
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  };
  filterFrequencysearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.frequencyData
              .filter(
                (v) =>
                  v.frequencySynonymName
                    .toLowerCase()
                    .indexOf(term.toLowerCase()) > -1
              )
              .slice(0, 10)
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  };
  filterDirectionsearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.directionsData
              .filter(
                (v) =>
                  v.displayName.toLowerCase().indexOf(term.toLowerCase()) > -1
              )
              .slice(0, 10)
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  };
  filterDurationsearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.durationData
              .filter(
                (v) =>
                  v.displayName.toLowerCase().indexOf(term.toLowerCase()) > -1
              )
              .slice(0, 10)
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  };

  public onSearchUnitSelection(event) {
    this.unitClick(null, event, null);
  }
  public onSearchRouteSelection(event) {
    this.routeClick(null, event, null);
  }
  public onSearchFrequencySelection(event) {
    this.frequencyClick(null, event, null);
  }
  public onSearchDirectionSelection(event) {
    this.directionClick(null, event, null);
  }
  public onSearchDurationSelection(event) {
    this.durationClick(null, event, null);
  }

  public unitClick(event: any, item, selectedValue) {
    // event.preventDefault();
    if (item != undefined && item["item"] != undefined) {
      this.unitItem = item["item"];
    } else {
      this.unitItem = item;
      if (item) selectedValue.value = item["displayName"];
      else selectedValue.value = "";
    }
  }

  public routeClick(event: any, item, selectedValue) {
    // event.preventDefault();
    if (item != undefined && item["item"] != undefined) {
      this.routeItem = item["item"];
    } else {
      this.routeItem = item;

      if (item) selectedValue.value = item["displayName"];
      else selectedValue.value = "";
    }
  }

  public frequencyClick(event: any, item, selectedValue) {
    // event.preventDefault();
    if (item != undefined && item["item"] != undefined) {
      this.frequencyItem = item["item"];
    } else {
      this.frequencyItem = item;
      if (item) selectedValue.value = item["displayName"];
      else selectedValue.value = "";
    }
  }

  public directionClick(event: any, item, selectedValue) {
    // event.preventDefault();
    if (item != undefined && item["item"] != undefined) {
      this.directionItem = item["item"];
    } else {
      this.directionItem = item;

      if (item) selectedValue.value = item["displayName"];
      else selectedValue.value = "";
    }
  }

  public durationClick(event: any, item, selectedValue) {
    // event.preventDefault();
    if (item != undefined && item["item"] != undefined) {
      this.durationItem = item["item"];
    } else {
      this.durationItem = item;
      if (item) selectedValue.value = item["displayName"];
      else selectedValue.value = "";
    }
  }

  update() {
    this.onUpdateFreetext.emit({
      unit: this.unitItem,
      route: this.routeItem,
      frequency: this.frequencyItem,
      direction: this.directionItem,
      duration: this.durationItem,
      dosage: this.dosageItem,
    });
  }

  onBackClick() {
    this.onCancelFreetext.emit();
  }

  public onSearchDosageSelection(event) {
    this.DosageClick(null, event, null);
  }

  filterDosagesearch = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map((term) =>
        term === ""
          ? []
          : this.DosageData.filter(
              (v) =>
                v.displayName.toLowerCase().indexOf(term.toLowerCase()) > -1
            ).slice(0, 10)
      ),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  };

  public DosageClick(event: any, item, selectedValue) {
    if (item != undefined && item["item"] != undefined) {
      this.dosageItem = item["item"];
    } else {
      this.dosageItem = item;

      if (item) {
        selectedValue.value = item["displayName"];
      } else {
        selectedValue.value = "";
      }
    }
  }
}
