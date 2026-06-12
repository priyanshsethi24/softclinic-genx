import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  OnDestroy,
} from "@angular/core";
import {
  FileManagerModel,
  FileItem,
  PatientInfo,
} from "../models/file-manager-model";
import {
  CommonDropdownModel,
  TableActionColumn,
  FormValidationService,
  InlineEditableTableComponent,
  Filter,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { FileManagerService } from "../services/file-manager-service";
import { SharedService } from "../services/shared.service";
import { RejectedResponse, ErrorResponse } from "pck-api";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { NgbModal, NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import { PrintPageComponent } from "../print-page/print-page.component";
import { FileManagerListModel } from "../models/file-manager-list-model";
import { Observable, of, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
} from "rxjs/operators";
import { DatePipe } from "@angular/common";
import { PatientinfoSearchComponent } from "../componets/patientinfo-search/patientinfo-search.component";
import { MatPaginator } from "@angular/material/paginator";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../utilities/swal-loader-utility';
declare let mammoth: any;
import * as pako from "pako";

@Component({
  selector: "psa-file-manager",
  templateUrl: "./file-manager.component.html",
  styleUrls: ["./file-manager.component.scss"],
})
export class FileManagerComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild("patientInfoComponent", { static: true })
  public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild("stateTable", { static: true })
  public tableComponent: InlineEditableTableComponent;
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  public errors: ErrorResponse[] = [];
  @ViewChild("content", { static: true }) content: ElementRef;
  @Input() selectedPatientId: string;
  @Input() selectedPatientName: string;
  @Input() patientName: string;
  @Input() latestItem: any;
  @Input() filemanagerforPatientId;
  @Input() PatentCodeforFile;

  @Input() PatentNameforFile;
  @Output() OnCancelClick: EventEmitter<{ patientId: string }> =
    new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();
  viewer = "mammoth";
  selectedType = "pptx"; //'docx';
  closeResult: string;
  public filebase64: SafeUrl;
  public IsImage: boolean = false;
  public IsPdf: boolean = false;
  public Isexcel: boolean = false;
  public Isdoc: boolean = false;
  searching = false;
  searchFailed = false;
  datasource = new MatTableDataSource<FileManagerModel>([]);
  text = "File-Manager";

  item: FileManagerModel = new FileManagerModel();
  patientInfo: PatientInfo = new PatientInfo();
  itemList: any = new FileManagerListModel();
  fileList: FileItem[];
  fileItem: FileItem = new FileItem();
  PatientData: CommonDropdownModel[] = [];
  selectpatientData: FileManagerModel = new FileManagerModel();
  formGroup: FormGroup;
  editFormGroup: FormGroup;
  submitted = false;
  duplicatecount: number = 0;
  counter: number = 0;
  disbled: boolean = false;
  edit: string = "";
  delete: string = "";
  print: string = "";
  @Input() showGrid: boolean = true;
  @Input() showCard: boolean = true;
  @Input() soapNotesDocs: boolean = false;
  @Input() isViewEnable: boolean = false;
  @Input() showFooter: boolean = true;
  oldFileSize: any = [];
  count = 0;
  isAppointment: boolean = false;
  timezoneData: any;
  configuarationData: any;
  userId: any;
  facilityId: any;
  isUploading: boolean = false;

  folderGroup: CommonDropdownModel[] = [];
  public addNgSelectFn: (name) => string;
  constructor(
    private fileManagerService: FileManagerService,
    public formValidationService: FormValidationService,
    private modalService: NgbModal,
    public sanitizer: DomSanitizer,
    public printPageComponent: PrintPageComponent,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public sharedService: SharedService,
    public common: CommonMethod
  ) {
    this.isAppointment = true;
    this.addNgSelectFn = (name) => this.addNgSelect(name, this);
  }
  ngOnDestroy(): void {
    if (this.count) {
      this.count = 0;
    }
  }
  ngOnChanges(changes: SimpleChanges): void {
    this.item.patientId = this.selectedPatientId;
  }
  ngAfterViewInit() {
    this.tableComponent.dataSource.paginator = this.paginator;
  }
  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.fileUpload(event, false);
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearSelection('clearCard');
    }
  }

  async ngOnInit() {
    if (this.filemanagerforPatientId) {
      this.item.patientId = this.filemanagerforPatientId;
      this.item.motherCrNo = this.PatentNameforFile;
      var PatentCodeforFile = this.PatentCodeforFile;
      this.patientInfoComponent.getDataBYCrNo(PatentCodeforFile);
      this.disbled = true;
    }
    this.bindGroupData();

    // this.Bindformgroup();
    this.Bindeditformgroup();
    if (this.item.fileList == undefined || this.item.fileList == null) {
      this.item.fileList = [];
    }
    if (this.selectedPatientId) {
      this.item.patientId = this.selectedPatientId;
      this.item.motherCrNo = this.patientName;
      var code = this.selectedPatientName;
      this.patientInfoComponent.getDataBYCrNo(code);
    }
    this.fetchData();
    this.tableComponent.bind(
      () =>
        new Promise((resolve) => {
          resolve(this.itemList);
        })
    );

    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemuserid(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.timezone();
  }

  timezone() {
    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId"
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedService
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
  }

  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  bindGroupData() {
    this.fileManagerService.getGroupList().then((response) => {
      this.folderGroup = response;
    });
  }
  addNgSelect(name: any, _this: this) {
    if (name.length >= 100) {
      _this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MaxLengthValidation100")
      );
      return "";
    } else {
      return name;
    }
  }
  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }
  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.fileManagerService.search(term).pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          })
        )
      ),
      tap(() => (this.searching = false))
    );
  get f() {
    return this.formGroup.controls;
  }
  get ef() {
    return this.editFormGroup.controls;
  }
  getGroup(group: string) {
    return group;
  }
  Bindformgroup() {
    this.formGroup = new FormGroup({
      PatientName: new FormControl(null, Validators.required),
    });
  }
  Bindeditformgroup() {
    this.editFormGroup = new FormGroup({
      Description: new FormControl(null),
      Group: new FormControl(null),
    });
  }
  onselectpatient($event) {
    if (this.filemanagerforPatientId) {
      this.item.patientId = this.filemanagerforPatientId;
      this.fetchData();
    } else {
      this.item.patientId = this.patientInfo.patientId;
      this.fetchData();
    }
  }
  CallBackPatientInfo(event) {
    this.patientInfo = event;
  }

  fileUpload(event, isSaveNext?: boolean) {
    if (this.isUploading) return;
    this.isUploading = true;

    if (this.selectedPatientId) {
      this.item.patientId = this.selectedPatientId;
    }
    if (this.item.patientId === undefined || this.item.patientId === null) {
      this.isUploading = false;
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientOrder.SelectPatient")
      );
      return;
    }
    if (this.showCard && this.showCard == true) {
      if (this.item.fileList.length <= 0) {
        this.isUploading = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.fileChoose")
        );
        return;
      }
    }
    if (
      this.item != null &&
      this.item.fileList != null &&
      this.item.fileList.length > 0
    ) {
      this.item.fileList.forEach((element) => {
        if (element.filePath != undefined && element.filePath != "") {
          element.filePath =
            element.filePath.changingThisBreaksApplicationSecurity;
        }
      });
    }
    if (this.item.id) {
      this.fileManagerService.update(this.item).then(() => { });
    } else {
      if (this.counter > 1) {
        this.isUploading = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.fileexist")
        );
      }
      var distrincts = this.item.fileList.filter(
        (item, i, arr) =>
          arr.filter((t) => t.fileName === item.fileName).length > 1
      );

      if (distrincts.length > 0) {
        this.isUploading = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.fileexist")
        );
        return;
      }
      var arr1 = this.itemList;
      var arr2 = this.item.fileList;

      if (this.itemList) {
        this.itemList.forEach((element) => {
          this.item.description = element.description;
        });
      }

      this.duplicatecount = 0;
      if (arr1.length && arr2.length) {
        arr1.forEach((e1) =>
          arr2.forEach((e2) => {
            if (e1.name.toLowerCase() == e2.fileName.toLowerCase()) {
              this.duplicatecount = this.duplicatecount + 1;
            } else {
              this.duplicatecount = this.duplicatecount;
            }
          })
        );
      }
      if (this.duplicatecount > 0) {
        this.isUploading = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("showSuccessToast.alreadyexist")
        );
        this.tableComponent.refresh();
      } else {
        if (this.item.fileList && this.item.fileList.length > 0) {
          if (this.oldFileSize && this.oldFileSize.length > 0) {
            this.item.fileList.forEach((element) => {
              const found = this.oldFileSize.find(
                (x) =>
                  x.fileName.toLowerCase() == element.fileName.toLowerCase()
              );
              if (found) {
                if (
                  found.fileSize - element.fileSize > 0 &&
                  found.fileSize - element.fileSize > 1
                ) {
                  this.isUploading = false;
                  this.formValidationService.showFailerToast(
                    "Error While Uploading File!! Please Try Again!!"
                  );
                  return;
                }
              }
            });
          }
        }
        this.fileManagerService.create(this.item).then(
          () => {
            this.isUploading = false;
            this.fetchData();

            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.FileUploaded")
            );
            this.item.fileList = [];
            this.files.splice(0, this.files.length);
            this.tableComponent.refresh();
            this.bindGroupData();
            if (this.disbled) {
              this.OnCancelClick.emit({ patientId: this.item.patientId });
            }
            if (isSaveNext) {
              this.onBackClick(isSaveNext);
            }
          },
          (rejected: RejectedResponse) => {
            this.isUploading = false;
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      }
    }
  }
  public fetchData() {
    this.count++;
    const filter = new Filter(1, 50);
    const patid = this.item.patientId;
    // const patname = this.item.name;
    if (
      (this.count && this.count != 1) ||
      (this.soapNotesDocs && this.soapNotesDocs == true)
    ) {
      SwalLoaderUtility.showLoader();
    }
    new Promise((resolve, reject) => {
      if (this.item.patientId) {
        this.fileManagerService
          .getfilemanagers(filter, this.item.patientId)
          .then((response) => {
            resolve(response);
            this.itemList = response.body;
            this.itemList.forEach((element) => {
              const offset = this.timezoneData.value.split(":");
              const utcDateTime = new Date(element.createdAt);
              const offsetHours = offset[0];
              const offsetMinutes = offset[1];
              const selectedTimeZoneDateTime = this.convertToTimeZone(
                utcDateTime,
                parseInt(offsetHours),
                parseInt(offsetMinutes)
              );
              const formattedDateTime = this.datepipe.transform(
                selectedTimeZoneDateTime,
                this.common.dateTimepipeFormat
              );

              element.displayDate = formattedDateTime;
              element.fileSize = element.fileSize + "KB";
            });
            this.itemList.forEach((element) => {
              this.item.description = element.description;
            });

            this.item.patientId = patid;
            // this.item.name = patname;
            SwalLoaderUtility.hideLoader();
            this.tableComponent.refresh();
          })
          .catch((reason) => {
            SwalLoaderUtility.hideLoader();
            reject(reason);
          });
      } else {
        SwalLoaderUtility.hideLoader();
        resolve([]);
      }
    });
  }

  downloadfile(base64String, fileName) {
    const source = base64String;
    const link = document.createElement("a");
    link.href = source;
    link.download = fileName;
    link.click();
  }
  onDownloadClick(item: any) {
    this.downloadfile(item.filePath, item.name);
  }

  onViewClick(item: any) {
    const fileType = this.getViewerType(item.filePath);
    if (fileType && fileType == "google") {
      this.downloadfile(item.filePath, item.name);
    } else {
      this.viewer = fileType;
      this.openLarge(this.content, item.filePath);
    }
  }

  onRowEdit(item: any) {
    this.submitted = true;
    if (this.editFormGroup.invalid) {
      return;
    }
    if (item) {
      var index = item.fileSize.indexOf("K");
      item.fileSize = item.fileSize.slice(0, index);
    }
    this.fileManagerService.update(item).then(() => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.UpdateMsg")
      );
    });
  }
  onRowDelete(item: any) {
    this.fileManagerService.remove(item.id).then(() => { });
  }
  public picked(event) {
    let filesList: FileList = event.addedFiles;

    if (filesList.length > 0) {
      for (let index = 0; index < filesList.length; index++) {
        const file: File = filesList[index];
        const fsize = filesList[index].size;
        const files = Math.round(fsize / 1024);
        // this.oldFileSize.push(files);
        if (filesList[index].name.length >= 220) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.filenamelong")
          );
        } else if (files >= 50000) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.fileallowed")
          );
        } else {
          this.files.push(event.addedFiles[index]);
          this.handleInputChange(file); //turn into base64
        }
      }
    }
  }

  handleInputChange(files: File) {
    var file = files;
    var reader = new FileReader();
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.fileItem.filePath = reader.result;
      this.fileItem.fileName = files.name;
      this.fileItem.fileSize = Math.round(files.size / 1024);
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    if (!this.item.fileList) this.item.fileList = [];

    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.fileItem.imgbase64 = base64result;
    let fileItem = new FileItem();
    fileItem.fileName = this.fileItem.fileName;
    fileItem.filePath = this.fileItem.filePath;
    fileItem.imgbase64 = base64result;
    fileItem.fileSize = this.fileItem.fileSize;
    this.item.fileList.push(fileItem);
    this.oldFileSize.push(fileItem);
  }

  printPage() {
    window.print();
  }
  deleteItem(id: string) {
    this.fileManagerService.remove(id).then(() => {
      //this.tableComponent.refresh();
      this.fetchData();
    });
  }
  redirectToEdit() {
    if (this.item.id) {
      this.fileManagerService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
      });
    }
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Common.Edit",
      // title: "Edit",
      title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.tableComponent.editItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      //title: "Common.Delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "download",
      //title: "Common.Delete",
      title: this.translationService.translate("Common.Download"),
      click: (row: any) => {
        this.onDownloadClick(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "visibility",
      title: this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.onViewClick(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "visibility",
    //   title: this.translationService.translate("Common.View"),
    //   click: (row: any) => {
    //     setTimeout(() => {
    //       // this.printPageComponent.getFileDetail(row.fileName, row.filePath);
    //       // this.printPage();
    //       this.openLarge(this.content, row.filePath);
    //     }, 500);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     var data = this.getViewerType(row.filePath);
    //     if(data && data == 'google') {
    //       return false
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];
  files: File[] = [];

  onRemove(event) {
    this.files.splice(this.files.indexOf(event), 1);
    this.item.fileList.splice(this.files.indexOf(event), 1);
  }

  async openLarge(content, base64: string) {
    this.viewer = this.getViewerType(base64);
    this.filebase64 = base64;

    // Open modal for all supported file types
    this.modalService.open(content, { size: "lg", windowClass: "fullscreen" });
  }

  /**
   * Converts Base64 to ArrayBuffer for mammoth processing
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  /**
   * Converts Base64 to Uint8Array.
   */
  private base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64.split(",")[1] || base64); // Handle potential data URI
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Converts Uint8Array to Base64.
   */
  private uint8ArrayToBase64(bytes: Uint8Array): string {
    let binaryString = "";
    for (let i = 0; i < bytes.length; i++) {
      binaryString += String.fromCharCode(bytes[i]);
    }
    return btoa(binaryString);
  }

  getViewerType(base64: string): string {
    if (base64.startsWith("data:image/.pdf")) {
      return "pdf";
    } else if (base64.startsWith("data:application/pdf")) {
      return "pdf";
    } else if (base64.startsWith("data:text/plain")) {
      return "text";
    } else if (
      base64.startsWith(
        "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      )
    ) {
      return "docx";
    } else if (base64.startsWith("data:application/msword")) {
      return "doc";
    } else if (base64.startsWith("data:image/")) {
      return "image";
    } else {
      return "google"; // Default viewer type
    }
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if (this.errors && this.errors.length > 0) {
      var error = this.errors.find(
        (x) => x.field.indexOf("[" + rowIndex + "]." + fieldName) !== -1
      );
      if (error) return error.message;
    }
    return "";
  }

  onBackClick(isSaveNext?: boolean) {
    if (!isSaveNext) {
      this.onCloseClick.emit("documents(soapnotes/uploadeddocuments)");
    } else {
      this.onCloseClick.emit({
        portletName: "documents(soapnotes/uploadeddocuments)",
        saveAndNext: true,
      });
    }
  }
  clearSelection(args) {
    if (args === "clearCard") {
      this.item = new FileManagerModel();
      this.patientInfo = new PatientInfo();
      this.itemList = [];
      this.tableComponent.refresh();
    }
  }
}

