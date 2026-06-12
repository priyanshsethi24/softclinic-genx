import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  HostListener,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import { ActivatedRoute, Router } from "@angular/router";
import { staticMastermodel } from "../../../models/static-master.model";
import { FormControl, FormGroup } from "@angular/forms";
import Swal from "sweetalert2";

@Component({
  selector: "maintenance-static-master-common",
  templateUrl: "./static-master-common.component.html",
  styleUrls: ["./static-master-common.component.css"],
})
export class StaticMasterCommonComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild("listTable", { static: false }) listTable: TableComponent;
  @Input() tableListName: string = "Static-Master-Common-list";
  private isTableBound = false;
  constructor(
    private cdr: ChangeDetectorRef,
    public sharedService: SharedService,
    private route: ActivatedRoute,
    private router: Router,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) {}

  item: staticMastermodel = new staticMastermodel();
  staticMasterFG: FormGroup;
  FormAdd: boolean = false;
  manufactureId: string;
  masterId: string;
  masterIds: string[] = [];
  staticMastersData: any[] = [];
  tableData: any[] = [];
  manufacturerTypeData: any[] = [];
  manufacturerTypeDataName: any[] = [];
  modelIds: string[] = [];
  manufacturerNames: [] = [];
  isEditMode: boolean = false;
  manufacturerShow: boolean = false;
  targetProperty: any[];
  isSubmitted: boolean = false;
  groupId: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  isLoading: boolean = false;

  ngOnInit(): void {
    this.BindFormGroup();
    this.BindItem();
    this.route.params.subscribe((params) => {
      this.masterId = params["masterId"];
      this.manufactureId = params["manufactureId"];
      this.groupId = params["groupId"];

      if (this.masterId && this.manufactureId && this.groupId) {
        this.masterIds = [this.masterId, this.manufactureId, this.groupId];
        this.manufacturerShow = true;
      } else if (this.masterId) {
        this.masterIds = [this.masterId];
        this.manufacturerShow = false;
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyA': event.preventDefault(); this.AddGroup(); break;
        case 'KeyS':
          if (this.FormAdd) { event.preventDefault(); this.saveStaticMaster(); }
          break;
        case 'KeyX': event.preventDefault();
          this.FormAdd ? this.onCancelClick() : this.onBackClick();
          break;
      }
    } else if (this.FormAdd && event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.saveStaticMaster();
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.FormAdd ? this.onCancelClick() : this.onBackClick();
    }
  }

  BindFormGroup() {
    this.staticMasterFG = new FormGroup({
      Code: new FormControl(""),
      Status: new FormControl(true),
      value: new FormControl(""),
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.masterIds.length > 0) {
        this.loadTableData();
      }
    }, 500);
  }

  loadTableData() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    this.fetchStaticMasterData()
      .then((result) => {
        console.log("Data loaded, setting tableData:", result.body.length);
        this.tableData = result.body;
        this.staticMastersData = result.body;
        this.cdr.detectChanges();

        if (this.listTable) {
          console.log("Manually triggering table update");
          this.listTable["setData"](result.body);
        }

        Swal.close();
      })
      .catch(() => {
        Swal.close();
      });
  }

  loadData() {
    this.fetchStaticMasterData().then((result) => {
      console.log("Setting tableData with:", result.body.length, "items");
      this.tableData = result.body;

      if (this.listTable) {
        console.log("Trying to set table data...");

        // Try different approaches
        if (typeof this.listTable.bind === "function") {
          console.log("Using bind method");
          this.listTable.bind(() => {
            console.log("Bind callback called, returning:", result);
            return Promise.resolve(result);
          });
          console.log("Calling refresh");
          this.listTable.refresh();

          // Also try fetchData
          setTimeout(() => {
            console.log("Calling fetchData");
            this.listTable["fetchData"]();
          }, 100);
        } else if (this.listTable.dataSource !== undefined) {
          console.log("Setting dataSource");
          this.listTable.dataSource = result.body;
        } else if (this.listTable["setData"]) {
          console.log("Using setData method");
          this.listTable["setData"](result.body);
        } else {
          console.log("Available properties:", Object.keys(this.listTable));
          console.log(
            "Available methods:",
            Object.getOwnPropertyNames(Object.getPrototypeOf(this.listTable))
          );
        }
      }

      this.cdr.detectChanges();
    });
  }

  fetchStaticMasterData(filter?: any): Promise<any> {
    console.log("=== FETCH STATIC MASTER DATA ===");
    console.log("masterIds:", this.masterIds);
    console.log("masterId:", this.masterId);
    console.log("manufactureId:", this.manufactureId);
    console.log("groupId:", this.groupId);

    return this.sharedService
      .getStaticgeneralmasterlistbyIds(this.masterIds)
      .then((data) => {
        console.log("=== SERVICE RESPONSE ===");
        console.log("Raw data:", data);
        console.log("Data length:", data?.length);

        this.staticMastersData = [];
        this.manufacturerTypeData = [];

        // Process manufacturer data
        data.forEach((item) => {
          if (item.id === this.manufactureId || item.id === this.groupId) {
            this.manufacturerTypeData.push(
              ...item.staticGeneralMaster.map((manufacturer: any) => ({
                id: manufacturer.id,
                displayName: manufacturer.value,
              }))
            );
          }
        });
        // Process master data
        data.forEach((item) => {
          if (item.id === this.masterId) {
            item.staticGeneralMaster.forEach((master) => {
              const manufacturer = this.manufacturerTypeData.find(
                (m) => m.id === master.addvalue3
              );
              this.staticMastersData.push({
                id: master.id,
                code: master.code,
                value: master.value,
                status: master.activestatus ? "ACTIVE" : "INACTIVE",
                manufacturer: manufacturer ? manufacturer.displayName : "",
              });
            });
          }
        });

        console.log(
          "Returning data to table:",
          this.staticMastersData.length,
          "items"
        );
        console.log(
          "Sample data item structure:",
          JSON.stringify(this.staticMastersData[0], null, 2)
        );

        // Try different return formats
        const resultWithBody = {
          body: this.staticMastersData,
          totalCount: this.staticMastersData.length,
        };
        const resultWithData = {
          data: this.staticMastersData,
          totalCount: this.staticMastersData.length,
        };
        const justArray = this.staticMastersData;

        console.log("Trying resultWithBody format");
        return resultWithBody;
      })
      .catch(() => {
        return { body: [], totalCount: 0 };
      });
  }

  BindItem() {
    // this.item.code = "Auto Generated Code ";
    this.item.status = "ACTIVE";
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "value") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (this.listTable) {
      this.listTable.refresh();
    }
  }

  onCancelClick() {
    this.FormAdd = false;
    this.clearForm();
    this.staticMastersData = [];
    setTimeout(() => this.loadTableData(), 100);
  }

  saveStaticMaster() {
    if (this.staticMasterFG.invalid) {
      this.ValidationService.showFailerToast(
        this.translationService.translate("Common.ValidationErrorMessage")
      );
      this.staticMasterFG.markAllAsTouched();
    }
    if (this.staticMasterFG.valid) {
      this.isSubmitted = true;
      this.item.masterGroupId = this.masterId;
      this.item.value = this.staticMasterFG.get("value")?.value;
      this.item.activestatus = this.item.status === "ACTIVE";

      const selectedManufacturer = this.manufacturerTypeData.find(
        (m) => m.id === this.staticMasterFG.get("manufacturer")?.value
      );

      this.item.addvalue2 = null;
      this.item.addvalue3 = null;
      this.item.addvalue4 = null;
      this.item.addvalue5 = null;

      // console.log(" Saving Data:", this.item);

      if (this.item.id) {
        this.sharedService
          .updateStaticgeneralmaster(this.item.id, this.item)
          .then(() => {
            this.isSubmitted = false;
            this.ValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.FormAdd = false;
            this.clearForm();
            this.cdr.detectChanges();

            this.staticMastersData = [];
            setTimeout(() => this.loadTableData(), 100);
          })
          .catch((error) => {
            this.isSubmitted = false;
            if (error?.errors?.length > 0) {
              error?.errors.forEach((element: any) => {
                this.ValidationService.showFailerToast(
                  this.translationService.translate(element?.message)
                );
              });
            } else {
              this.ValidationService.showFailerToast(
                this.translationService.translate(error?.message)
              );
            }
            console.error("Error updating Static Master:", error);
          });
      } else {
        this.sharedService
          .createStaticgeneralmaster(this.item)
          .then(() => {
            this.isSubmitted = false;
            this.ValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.FormAdd = false;
            this.clearForm();
            this.cdr.detectChanges();

            this.staticMastersData = [];
            setTimeout(() => this.loadTableData(), 100);
          })
          .catch((error) => {
            this.isSubmitted = false;

            if (error?.errors?.length > 0) {
              error?.errors.forEach((element: any) => {
                this.ValidationService.showFailerToast(
                  this.translationService.translate(element?.message)
                );
              });
            } else {
              this.ValidationService.showFailerToast(
                this.translationService.translate(
                  error?.message || "Common.somethingwentwrong"
                )
              );
            }

            console.error("Error saving Static Master:", error, error?.message);
          });
      }
    } else {
      // console.warn('Form is invalid, cannot save or update data');
    }
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  onCodeChange(event: any): void {
    this.item.code = event;
  }
  onStatusChange(event) {
    this.item.status = event;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onSelectionChange(event: any, fieldtext: string) {
    this.item[fieldtext] = event;
  }
  AddGroup() {
    this.isEditMode = false;
    this.FormAdd = !this.FormAdd;
    this.cdr.detectChanges();
  }
  redirectToEdit(row: any) {
    this.isEditMode = true;
    this.item.id = row.id;
    this.item.masterGroupId = this.masterId;
    this.item.code = row.code;
    this.item.value = row.value;
    // this.item.activestatus = row.status === 'Active';
    if (row.status == "ACTIVE") {
      this.item.activestatus = true;
      this.item.status = "ACTIVE";
    } else {
      this.item.activestatus = false;
      this.item.status = "INACTIVE";
    }
    const selectedManufacturer = this.manufacturerTypeData.find(
      (m) => m.displayName === row.manufacturer
    );
    this.staticMasterFG.patchValue({
      Code: this.item.code,
      value: this.item.value,
      Status: this.item.activestatus,
    });
    this.FormAdd = true;
    this.cdr.detectChanges();
  }
  clearForm() {
    // Reset the form controls
    this.staticMasterFG.reset({
      Code: "",
      Status: true,
      value: "",
    });

    this.item = new staticMastermodel();
  }
  onBackClick() {
    this.router.navigate(["dashboard"]);
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  // Force rebind table with current data
  forceRebindTable() {
    console.log("Force rebinding table with current data");
    if (this.listTable && this.staticMastersData.length > 0) {
      this.isTableBound = false;
      this.listTable.bind(() => {
        const result = {
          body: this.staticMastersData,
          totalCount: this.staticMastersData.length,
        };
        console.log("Force rebind returning:", result);
        return Promise.resolve(result);
      });
      this.isTableBound = true;
      this.listTable.refresh();
    }
  }

  getTranslation(key: string): string {
    return this.translationService.translate(key);
  }

  // Debug method - can be called from browser console
  debugTableState() {
    console.log("=== DEBUG TABLE STATE ===");
    console.log("listTable exists:", !!this.listTable);
    console.log("isTableBound:", this.isTableBound);
    console.log("staticMastersData length:", this.staticMastersData.length);
    console.log("staticMastersData:", this.staticMastersData);
    console.log("masterIds:", this.masterIds);

    if (this.listTable) {
      console.log("Manually refreshing table...");
      this.listTable.refresh();
    } else {
      console.log("Table component not available");
    }
  }
}
