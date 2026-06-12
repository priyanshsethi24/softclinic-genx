import { map } from "rxjs/operators";
import { ClientNameService } from "./../../service/client-name-service";
import { ClientNameModel } from "./../../model/client-name-model";
import { Router, ActivatedRoute } from "@angular/router";
import { Validators, FormGroup, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  Filter,
} from "pck-general-components";

@Component({
  selector: "user-client-name-list",
  templateUrl: "./client-name-list.component.html",
  styleUrls: ["./client-name-list.component.scss"],
})
export class ClientNameListComponent implements OnInit {
  @Input() tableListName: string = "Client-Name-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<ClientNameModel>([]);
  item: ClientNameModel[] = [];

  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedAppGenId: string = "";
  edit: string = "";

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private clientNameService: ClientNameService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }
  fGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
  });

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.clientNameService
            .getClientNames(filter)
            .then((response: any) => {
              var data = response;
              this.item = [];
              var list = response.body.map((x) => x.clientdetails);
              list.forEach((element: any, index) => {
                var data = new ClientNameModel();

                data = JSON.parse(element);
                if (data.ClientId) {
                  if (data.ClientId["value"])
                    data.ClientId = data.ClientId["value"];
                }

                if (data.ClientSecrets) {
                  if (data.ClientSecrets["value"])
                    data.ClientSecrets = data.ClientSecrets["value"];
                }

                data.id = response.body[index].id;
                this.item.push(data);
              });
              resolve(this.item);
            });
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  redirectToEdit(row: ClientNameModel) {
    this.router.navigate(["user/clientname/edit", row.id]);
  }

  create() {
    this.router.navigate(["user/clientname/create"]);
  }
}
