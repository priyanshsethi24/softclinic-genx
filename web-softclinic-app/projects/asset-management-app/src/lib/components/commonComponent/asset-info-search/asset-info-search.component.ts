import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonMethod,
  PckGeneralComponentsModule,
  ResourceTranslationService,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import Swal from "sweetalert2";
import { AssetRegistrationService } from "../../../services/asset-registration.service";
import { AssetListComponent } from "../asset-list/asset-list.component";
import { from, Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
} from "rxjs/operators";
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";

@Component({
  selector: "asset-info-search",
  /* imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    PckGeneralComponentsModule,
    AssetListComponent,
  ], */
  templateUrl: "./asset-info-search.component.html",
  styleUrls: ["./asset-info-search.component.css"],
  // standalone: true,
})
export class AssetInfoSearchComponent implements OnInit, OnChanges {
  @ViewChild("searchInput", { static: true }) searchInput: ElementRef;
  @Output() CallBackVehicleInfo = new EventEmitter<any>();
  @Input() assetId = "";
  @Input() isDisabled = false;
  @Input() assetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  isActive: boolean = true;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  private timer: any;
  modalReference: NgbModalRef;
  dataMessage: boolean;
  latestTerm = "";
  searchList: any[] = [];

  constructor(
    public commonmethod: CommonMethod,
    public sharedService: SharedService,
    public assetRegistrationService: AssetRegistrationService,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit(): void { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["assetId"]) {
      if (this.assetId) {
        this.getAssetByID();
      }
    }
  }

  getAssetByID() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    this.assetRegistrationService
      .getAssetRegistrationById(this.assetId)
      .then((res) => {
        this.assetDTO = {
          name: res.body?.name,
          id: res.body?.id,
          displayName: res.body?.displayName,
          code: res.body?.code,
        };
        this.CallBackVehicleInfo.emit(this.assetDTO);
        this.searchInput.nativeElement.blur();
        Swal.close();
      })
      .catch((err) => {
        Swal.close();
      });
  }

  formatter(value: any) {
    if (value.name != undefined) {
      return value.name;
    } else {
      return value;
    }
  }

  keyupFunc(e) {
    if (e.target instanceof HTMLInputElement && e.target.value.trim() === "") {
      // this.dataMessage = false;
      return;
    }

    if (this.timer) {
      clearTimeout(this.timer);
    }
    // trigger the search action after 400 millis
    this.timer = setTimeout(this.filtersearch, 2000, e.target.value);
  }

  onSearchSelection(event) {
    this.assetDTO = event?.item;
    this.CallBackVehicleInfo.emit(this.assetDTO);
    this.searchInput.nativeElement.blur();
  }

  onAssetSelect(event) {
    if (this.modalReference) {
      this.modalReference.close();
    }
    this.assetDTO = event;
    this.searchInput.nativeElement.blur();
    this.CallBackVehicleInfo.emit(this.assetDTO);
  }

  filtersearch = (text$: Observable<string>) =>
    text$?.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      switchMap((term) => {
        if (!term || term.toString().length < 3) {
          return of([]);
        }

        return from(
          this.assetRegistrationService.assetSearchByString(term)
        ).pipe(
          switchMap((response: any) => {
            if (response && response.length > 0) {
              const mappedData = response.map((item) => ({
                id: item.id,
                code: item?.code,
                displayName: item?.displayName || item.name,
                name: item?.name,
              }));
              return of(mappedData);
            } else {
              this.openDataNotFoundModal(null);
              return of([]);
            }
          }),
          catchError(() => of([]))
        );
      })
    );

  InputData(event) { }

  handleTouchStart(event, content) { }

  assetOnclick(content: any) {
    if (!content) {
      console.error("Modal content is missing!");
      return;
    }
    this.modalReference = this.commonmethod.OpenNgbModal(
      content,
      false,
      true,
      null,
      "lg",
      ""
    );
  }

  openDataNotFoundModal(assetSearchResult: any): void {
    let message =
      "The asset record you are searching for could not be found. Please try again.";
    Swal.fire({
      title: "Data Not Found",
      html: message,
      icon: "error",
      confirmButtonColor: "#d33",
      confirmButtonText: "Ok",
      showCancelButton: false,
    }).then(() => {
      this.assetDTO = {
        name: "",
        id: "",
        displayName: "",
        code: "",
      };
      this.CallBackVehicleInfo.emit(this.assetDTO);
    });
  }
}
