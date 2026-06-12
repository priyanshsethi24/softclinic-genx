import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService, TableActionColumn } from 'pck-general-components';
import { merge, Observable, of, Subject } from 'rxjs';
import { ErrorResponse, RejectedResponse } from 'pck-api';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { NgbModal, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MatTableDataSource } from '@angular/material/table';
import { FileItem, FileManagerModel } from '../../models/file-manager-model';
import { FileManagerListModel } from '../../models/file-manager-list-model';
import { DatePipe } from '@angular/common';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import * as pako from 'pako';

@Component({
  selector: 'hr-file-manager',
  templateUrl: './file-manager.component.html',
  styleUrls: ['./file-manager.component.scss']
})
export class FileManagerComponent implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;

  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;
  @ViewChild('instance', { static: true }) instance: NgbTypeahead;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  public errors: ErrorResponse[] = [];
  @ViewChild("content", { static: true }) content: ElementRef;
  @Input() latestItem: any;
  @Input() filemanagerforPatientId
  @Input() PatentCodeforFile

  @Output() OnCancelClick: EventEmitter<{ patientId: string }> = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();
  viewer = "mammoth";
  selectedType = 'pptx'; //'docx';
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
  // itemList: any = new FileManagerListModel();
  @Input() itemList: FileManagerModel[];
  @Input() isEditMode: number;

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
  data: FileManagerModel[] = [];
  isEdit: boolean = false;


  GroupOptions = [
    { id: "PAN Card", name: "PAN Card", displayName: "PAN Card" },
    { id: "Aadhar Card", name: "Aadhar Card", displayName: "Aadhar Card" },
    { id: "Photo", name: "Photo", displayName: "Photo" },
    { id: "Appointment Letter", name: "Appointment Letter", displayName: "Appointment Letter" },
    { id: "Bank Statements", name: "Bank Statements", displayName: "Bank Statements" },
    { id: "Pay Slip", name: "Pay Slip", displayName: "Pay Slip" },
    { id: "Experience Letter", name: "Experience Letter", displayName: "Experience Letter" },
    { id: "Relieving Letter", name: "Relieving Letter", displayName: "Relieving Letter" },
    { id: "Educational Documents", name: "Educational Documents", displayName: "Educational Documents" },
    { id: "Others", name: "Others", displayName: "Others" },
  ];

  folderGroup: CommonDropdownModel[] = [];
  // public addNgSelectFn: (name) => string;
  constructor(// private fileManagerService: FileManagerService,
    public formValidationService: FormValidationService,
    private modalService: NgbModal,
    public sanitizer: DomSanitizer,
    // public printPageComponent: PrintPageComponent,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public common: CommonMethod
  ) {
    // this.addNgSelectFn = (name) => this.addNgSelect(name, this);
  }
  ngOnDestroy(): void {
    if(this.count) {
      this.count = 0;
    }
  }

  ngAfterViewInit() {
    this.tableComponent.dataSource.paginator = this.paginator;
  }
  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.fileUpload(false);
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit() {
    if(this.filemanagerforPatientId) {
      // this.item.patientId = this.filemanagerforPatientId;
      var PatentCodeforFile = this.PatentCodeforFile
      this.disbled = true;
    }
    this.bindGroupData();

    this.Bindeditformgroup();
    if(this.item.fileList == undefined || this.item.fileList == null) {
      this.item.fileList = [];
    }

    // if(this.itemList) {
    //   this.data = this.itemList;
    // }

    console.log(this.itemList);



    this.fetchData();
    this.prepareDataSource();
    // this.tableComponent.bind(() =>
    //   new Promise((resolve) => {
    //     resolve(this.itemList);
    //   })
    // );
  }
  bindGroupData() {
    // this.fileManagerService.getGroupList().then((response) => {
    //   this.folderGroup = response;
    // });
    this.folderGroup = this.GroupOptions;
  }
  addNgSelect(name: any, _this: this) {
    if(name.length >= 100) {
      _this.formValidationService.showFailerToast(this.translationService.translate("Common.MaxLengthValidation100"));
      return "";
    }
    else {
      return name;
    }
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  get f() {
    return this.formGroup.controls;
  }
  get ef() {
    return this.editFormGroup.controls;
  }
  getGroup(group: string) {
    return group
  }
  Bindeditformgroup() {
    this.editFormGroup = new FormGroup({
      Description: new FormControl(null),
      Group: new FormControl(null),
    });
  }


  fileUpload(isSaveNext?: boolean) {
    if(this.showCard && this.showCard == true) {
      if(this.item.fileList.length <= 0) {
        this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.fileChoose"));
        return;
      }
    }

    if(this.item?.group == undefined) {
      this.formValidationService.showFailerToast("Please Select Group First");
      return
    }

    if(this.item != null &&
      this.item.fileList != null &&
      this.item.fileList.length > 0
    ) {
      this.item.fileList.forEach((element) => {
        if(element.filePath != undefined && element.filePath != "") {
          element.filePath =
            element.filePath.changingThisBreaksApplicationSecurity;
        }
      });
    }
    if(this.item.id) {
      // this.fileManagerService.update(this.item).then(() => {
      // });
    } else {

      if(this.counter > 1) {
        this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.fileexist"));
      }
      var distrincts = this.item.fileList.filter((item, i, arr) => arr.filter((t) => t.fileName === item.fileName).length > 1);

      if(distrincts.length > 0) {
        this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.fileexist"));
        return;
      }
      var arr1 = this.itemList;
      var arr2 = this.item.fileList;

      if(this.itemList) {
        this.itemList.forEach(element => {
          this.item.description = element.description;
        });
      }

      this.duplicatecount = 0;
      // if(arr1.length && arr2.length) {
      //   arr1.forEach((e1) => arr2.forEach((e2 => {
      //     if ((e1.name).toLowerCase() == (e2.fileName).toLowerCase()) {
      //       this.duplicatecount = this.duplicatecount + 1;
      //     } else {
      //       this.duplicatecount = this.duplicatecount;
      //     }
      //   })));
      // }
      if(this.duplicatecount > 0) {
        this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.alreadyexist"));
        this.tableComponent.refresh();
      } else {
        if(this.item.fileList && this.item.fileList.length > 0) {
          if(this.oldFileSize && this.oldFileSize.length > 0) {
            this.item.fileList.forEach(element => {
              const found = this.oldFileSize.find(x => x.fileName.toLowerCase() == element.fileName.toLowerCase());
              if(found) {
                if(found.fileSize - element.fileSize > 0 && found.fileSize - element.fileSize > 1) {
                  this.formValidationService.showFailerToast('Error While Uploading File!! Please Try Again!!');
                  return;
                }
              }
            })
          }
        }
        this.fetchData()
        this.tableComponent.refresh();
        this.files.splice(0, this.files.length);
        //this.fetchData();
        // this.tableComponent.bind(() =>
        //   new Promise((resolve) => {
        //     resolve(this.item.fileList);
        //   })
        // );
        //this.item.fileList = [];
        //this.files.splice(0, this.files.length);
        //this.tableComponent.refresh();
        // this.bindGroupData();
        // if(this.disbled) {
        //   //this.OnCancelClick.emit({ patientId: this.item.patientId });
        // }
        // if(isSaveNext) {
        //   this.onBackClick(isSaveNext);
        // }

        // this.fileManagerService.create(this.item).then(
        //   () => {
        //     this.fetchData();

        //     this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.FileUploaded"));
        //     this.item.fileList = [];
        //     this.files.splice(0, this.files.length);
        //     this.tableComponent.refresh();
        //     this.bindGroupData();
        //     if(this.disbled) {
        //       this.OnCancelClick.emit({ patientId: this.item.patientId });
        //     }
        //     if(isSaveNext) {
        //       this.onBackClick(isSaveNext);
        //     }
        //   },
        //   (rejected: RejectedResponse) => {
        //     this.formValidationService.BindServerErrors(this.formGroup, rejected);
        //   }
        // );
      }
    }
  }

  prepareDataSource() {
    this.tableComponent.bind(() =>
      new Promise((resolve) => {
        console.log("Data -- ", this.data);
        resolve(this.data);
      })
    );
  }

  // fileUpload(isSaveNext?: boolean) {
  //   if (!Array.isArray(this.itemList)) {
  //     this.itemList = [];
  //   }

  //   if(this.showCard && this.showCard === true) {
  //     if(this.item.fileList.length <= 0) {
  //       this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.fileChoose"));
  //       return;
  //     }
  //   }

  //   this.item.fileList.forEach((fileItem) => {
  //     const duplicate = this.itemList.find(item => item.fileName === fileItem.fileName);
  //     if(duplicate) {
  //       this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.fileexist"));
  //       return;
  //     }
  //   });

  //   const newFileManager = new FileManagerModel();
  //   newFileManager.fileList = this.item.fileList; 
  //   newFileManager.group = this.item.group;         
  //   newFileManager.createdAt = new Date();         


  //   newFileManager.fileList.forEach(fileItem => {
  //     fileItem.fileName = fileItem.fileName;       
  //     fileItem.fileSize = Math.round(fileItem.fileSize / 1024);  
  //     fileItem.fileType = fileItem.fileName.split('.').pop(); 
  //   });

  //   this.itemList.push(newFileManager);
  //   this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.FileUploaded"));
  //   this.tableComponent.refresh();
  // }




  public fetchData() {
    if(this.isEditMode === 1) {
      if(this.itemList.length > 0) {
        this.itemList.forEach(ele => {
          let temp = new FileManagerModel();
          // temp.createdAt = new Date;
          //temp.filePath = ele.filePath;
          temp.fileType = ele.fileName.split('.').pop();
          temp.fileName = ele.fileName;
          temp.fileSize = ele.fileSize;
          temp.group = ele.group
          this.data.push(temp)
        })
      }
    }
    else {
      if(this.item.fileList.length > 0) {
        // if(this.data.length <= 0) {
        this.data = new Array<FileManagerModel>();
        // }

        this.item.fileList.forEach(ele => {
          let temp = new FileManagerModel();
          // temp.createdAt = new Date;
          //temp.filePath = ele.filePath;
          temp.fileType = ele.fileName.split('.').pop();
          temp.fileName = ele.fileName;
          temp.fileSize = ele.fileSize;
          temp.group = ele.group
          this.data.push(temp)
        })

        if(this.itemList.length <= 0) {
          this.itemList.push(this.item);
        }

        console.log(this.data);
        console.log(this.itemList);
      }
    }





    // this.count++;
    // const filter = new Filter(1, 50);
    // const patid = this.item.employeeId;
    // const patname = this.item.name;
    // if ((this.count && this.count != 1) || (this.soapNotesDocs && this.soapNotesDocs == true)) {
    //   Swal.fire({
    //     title: 'Loading...',
    //     allowOutsideClick: false,
    //     showCancelButton: false,
    //     showConfirmButton: false,
    //     willOpen: () => {
    //       Swal.showLoading();
    //     },
    //   })
    // }
    // new Promise((resolve, reject) => {
    //   resolve(this.item.fileList)
    //   SwalLoaderUtility.hideLoader();
    //   this.tableComponent.refresh();
    // })
    // new Promise((resolve, reject) => {

    //   if(this.item.employeeId) {
    //     // this.fileManagerService
    //     //   .getfilemanagers(filter, this.item.employeeId)
    //     //   .then((response) => {
    //     //     resolve(response);
    //     //     this.itemList = response.body;
    //     //     this.itemList.forEach(element => {
    //     //       element.displayDate = this.datepipe.transform(new Date(Date.parse(element.createdAt)), this.common.dateTimepipeFormat);
    //     //       element.fileSize = element.fileSize + "KB";
    //     //     });
    //     //     this.itemList.forEach(element => {
    //     //       this.item.description = element.description;
    //     //     });

    //     //     this.item.employeeId = patid;
    //     //     // this.item.name = patname;
    //     //     SwalLoaderUtility.hideLoader();
    //     //     this.tableComponent.refresh();
    //     //   })
    //     //   .catch((reason) => {
    //     //     SwalLoaderUtility.hideLoader();
    //     //     reject(reason);
    //     //   });
    //   } else {
    //     SwalLoaderUtility.hideLoader();
    //     resolve([]);

    //   }
    // })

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
    var data = this.getViewerType(item.filePath)
    if(data && data == 'google') {
      this.downloadfile(item.filePath, item.name);
    }
    else {
      this.openLarge(this.content, item.filePath);
    }
  }

  onRowEdit(item: any) {
    this.submitted = true;
    if(this.editFormGroup.invalid) {
      return;
    }
    if(item) {
      var index = item.fileSize.indexOf('K')
      item.fileSize = item.fileSize.slice(0, index)
    }
    // this.fileManagerService.update(item).then(() => {
    //   this.formValidationService.showSuccessToast(
    //     this.translationService.translate("Common.UpdateMsg")
    //   );
    // });
  }
  onRowDelete(item: any) {
    // this.fileManagerService.remove(item.id).then(() => {
    // });
    if(item != null && this.data.length > 0) {
      const index = this.data.findIndex(x => x.fileName === item.fileName);
      if(index > -1) {
        this.data.splice(index, 1);
      }
    }
  }
  public picked(event) {
    if(this.item?.group == undefined) {
      this.formValidationService.showFailerToast("Please Select Group First");
      return
    }

    let filesList: FileList = event.addedFiles;

    if(filesList.length > 0) {
      for(let index = 0; index < filesList.length; index++) {
        const file: File = filesList[index];
        const fsize = filesList[index].size;
        const files = Math.round(fsize / 1024);
        // this.oldFileSize.push(files);
        if(filesList[index].name.length >= 220) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.filenamelong"));
        }
        else if(files >= 50000) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.fileallowed"));
        }
        else {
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
    if (!this.item.fileList)
      this.item.fileList = [];

    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.fileItem.imgbase64 = base64result;
    let fileItem = new FileItem();
    fileItem.fileName = this.fileItem.fileName;
    fileItem.filePath = this.fileItem.filePath;
    fileItem.imgbase64 = base64result;
    fileItem.fileSize = this.fileItem.fileSize
    fileItem.group = this.item.group;
    this.item.fileList.push(fileItem);
    this.oldFileSize.push(fileItem);
  }

  printPage() {
    window.print();
  }
  deleteItem(id: string) {
    // this.fileManagerService.remove(id).then(() => {
    //   this.tableComponent.refresh();
    // });
  }
  redirectToEdit() {
    // if(this.item.id) {
    //   this.fileManagerService.update(this.item).then(() => {
    //     this.formValidationService.showSuccessToast(
    //       this.translationService.translate("Common.UpdateMsg")
    //     );
    //   });
    // }
  }

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "edit",
    //   title: "Common.Edit",
    //   // title: "Edit",
    //   //title: this.edit = this.translationService.translate("Common.Edit"),
    //   click: (row: any) => {
    //     this.redirectToEdit();
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "delete",
    //   title: "Common.Delete",
    //   //title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    {
      icon: "visibility",
      title: this.translationService.translate("Common.View"),
      click: (row: any) => {
        setTimeout(() => {
          // this.printPageComponent.getFileDetail(row.fileName, row.filePath);
          // this.printPage();
          this.openLarge(this.content, row.filePath);
        }, 500);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        var data = this.getViewerType(row.filePath);
        if(data && data == 'google') {
          return false
        }
        else {
          return true;
        }
      },
    },
  ];
  files: File[] = [];

  onRemove(event) {
    this.files.splice(this.files.indexOf(event), 1);
    this.item.fileList.splice(this.files.indexOf(event), 1);
  }

  async openLarge(content, base64: string) {
    console.log(base64);
    let tempString = await this.compressBase64(base64.split(',')[1]);
    console.log(tempString);

    this.IsImage = true;
    this.filebase64 = this.sanitizer.bypassSecurityTrustUrl(base64);
    this.filebase64 = base64;
    this.filebase64 = (this.sanitizer.bypassSecurityTrustResourceUrl(
      base64
    ) as any).changingThisBreaksApplicationSecurity;

    this.viewer = this.getViewerType(base64);
    console.log("this.viewer", this.viewer);
    if (this.viewer != 'doc') { this.modalService.open(content, { size: "lg", windowClass: "fullscreen" }); }

  }

  /**
     * Compresses Base64 using Pako. Call this **before storing** the Base64.
     */
  compressBase64(base64: string): string {
    try {
      console.log("Compressing Base64...");
      const binaryData = this.base64ToUint8Array(base64);
      const compressedData = pako.deflate(binaryData, { level: 9 });
      return this.uint8ArrayToBase64(compressedData);
    } catch(error) {
      console.error("Compression failed:", error);
      return base64;
    }
  }

  /**
 * Converts Base64 to Uint8Array.
 */
  private base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64.split(',')[1] || base64); // Handle potential data URI
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for(let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * Converts Uint8Array to Base64.
   */
  private uint8ArrayToBase64(bytes: Uint8Array): string {
    let binaryString = '';
    for(let i = 0; i < bytes.length; i++) {
      binaryString += String.fromCharCode(bytes[i]);
    }
    return btoa(binaryString);
  }

  getViewerType(base64: string): string {
    if (base64.startsWith('data:image/.pdf')) {
      return 'pdf';
    }
    else if (base64.startsWith('data:image/.txt')) {
      return 'text';
    }
    else if (base64.startsWith('data:image/.docx')) {
      return 'docx';
    }
    else if (base64.startsWith('data:image/.doc')) {
      return 'doc';
    }
    else if (base64.startsWith('data:image/.jpg') || base64.startsWith('data:image/.jpeg') || base64.startsWith('data:image/.png')) {
      return 'image';
    }
    else {
      return 'google'; // Default viewer type
    }
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  onBackClick(isSaveNext?: boolean) {
    if(!isSaveNext) {
      this.onCloseClick.emit("documents(soapnotes/uploadeddocuments)");
    } else {
      this.onCloseClick.emit({ portletName: "documents(soapnotes/uploadeddocuments)", saveAndNext: true });
    }
  }

}

