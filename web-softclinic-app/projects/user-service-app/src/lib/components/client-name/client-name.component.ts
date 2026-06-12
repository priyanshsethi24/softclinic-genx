import { Validators } from '@angular/forms';
import { UserRoleService } from './../../service/user-role-service';
import { Guid } from 'guid-typescript';
import { CommonDropdownModel, Filter, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { FormGroup, FormControl } from '@angular/forms';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ClientNameService } from '../../service/client-name-service';
import { ClientNameModel } from '../../model/client-name-model';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from "pck-api";
import { Observable, Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, map, filter } from 'rxjs/operators';
import momentImported from 'moment';
import { ModalDismissReasons, NgbModal, NgbModalRef, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { UserMastersService } from '../../service/user-masters-service';


const moment = momentImported;

@Component({
  selector: 'user-client-name',
  templateUrl: './client-name.component.html',
  styleUrls: ['./client-name.component.scss']
})
export class ClientNameComponent implements OnInit {
  @ViewChild('AllowedGrantTypes', { static: true })
  public allowedGrantTypesComponent: MatSelectComponent;
  @ViewChild('RefreshTokenUsage', { static: true })
  public RefreshTokenUsagecomponet: MatSelectComponent;
  @ViewChild('RefreshTokenExpiration', { static: true })
  public RefreshTokenExpirationcomponet: MatSelectComponent;
  @ViewChild('scopes', { static: true })
  public AllowedScopescomponet: MatSelectComponent;

  @ViewChild("content", { static: true }) content: ElementRef;

  item: ClientNameModel = new ClientNameModel();

  submitted = false;
  RoleData: any;
  @ViewChild('instance', { static: true })
  instance: NgbTypeahead;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  rollDataList: any;

  selectedrollName: string = null;
  modalReference: NgbModalRef;
  nameHide: boolean = false;
  UserIdName: any;
  selectedname: any = "";

  constructor(private clientNameService: ClientNameService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private userMastersService: UserMastersService) { }

  formGroup = new FormGroup({
    ClientId: new FormControl(null),
    AllowedGrantTypes: new FormControl(""),
    ClientSecrets: new FormControl(null),
    AllowedScopes: new FormControl(""),
    AllowOfflineAccess: new FormControl(null),
    RefreshTokenUsage: new FormControl(""),
    AccessTokenLifetime: new FormControl(null),
    RefreshTokenExpiration: new FormControl(""),
    AbsoluteRefreshTokenLifetime: new FormControl(null),
    Roll: new FormControl(""),
  });

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.clientNameService
          .getClientName(id)
          .then((response: any) => {
            this.item = JSON.parse(response.clientdetails);
            this.item.id = response.id;
            if(this.item.ClientId["value"]) {
              if (this.item.ClientId["value"])
                this.item.ClientId = this.item.ClientId["value"];
            }
            if(this.item.ClientSecrets["value"]) {
              if (this.item.ClientSecrets["value"])
                this.item.ClientSecrets = this.item.ClientSecrets["value"];
            }
            //// this.onAllowedGrantTypesSelection(event)
            if(this.item.AllowedGrantTypes == "ClientCredentials") {
              this.formGroup.get("Roll").setValidators([Validators.required]);
              this.nameHide = true;
            } else {
              this.nameHide = false;
              this.formGroup.get("Roll").setValidators(null);
            }
            this.formGroup.get("Roll").updateValueAndValidity();
            this.formGroup.updateValueAndValidity();

          });
      } else {
        this.item = new ClientNameModel();
        this.item.status = "ACTIVE";
        this.item.AllowedGrantTypes = "ResourceOwnerPassword"
        this.item.RefreshTokenUsage = "ReUse";
        this.item.RefreshTokenExpiration = "Absolute";
        this.item.AllowedScopes = "OfflineAccess";

      }
    });

    var filter = new Filter();
    this.userMastersService.getUsers(filter).then((response) => {
      this.rollDataList = response.body;
    });



    this.item.ClientId = Guid.create();
    this.item.ClientSecrets = Guid.create();
    this.item.AllowOfflineAccess = true;
    this.item.AccessTokenLifetime = 3600;
    this.item.AbsoluteRefreshTokenLifetime = 86400;

    this.clientNameService.fetch_Enum("ResourceOwnerPassword").then((response: any) => {
      this.allowedGrantTypesComponent.setDataSource(response);
    })

    this.clientNameService.fetch_Enum("TokenUsage").then((response: any) => {
      this.RefreshTokenUsagecomponet.setDataSource(response);
    })

    this.clientNameService.fetch_Enum("TokenExpiration").then((response: any) => {
      this.RefreshTokenExpirationcomponet.setDataSource(response);
    })

    this.clientNameService.fetch_Enum("AllowedScopes").then((response: any) => {
      this.AllowedScopescomponet.setDataSource(response);
    })
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onAllowedGrantTypesSelection(event) {
    this.item.AllowedGrantTypes = event;

    if(event == "ClientCredentials") {
      this.formGroup.get("Roll").setValidators([Validators.required]);
      this.nameHide = true;
    } else {
      this.nameHide = false;
      this.formGroup.get("Roll").setValidators(null);
    }
    this.formGroup.get("Roll").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onAllowedScopesSelection(event) {
    this.item.AllowedScopes = event;
  }

  onRefreshTokenUsageSelection(event) {
    this.item.RefreshTokenUsage = event;
  }

  onRefreshTokenExpirationSelection(event) {
    this.item.RefreshTokenExpiration = event;
  }

  onAllowOfflineAccessStatusChange(item) {
    this.item.AllowOfflineAccess = !this.item.AllowOfflineAccess;
  }



  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.RoleData = JSON.stringify(this.item);
    this.item.Clientdetails = this.RoleData;
    if(this.item.id) {
      this.clientNameService.update(this.item).then(() => {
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
      this.clientNameService.create(this.item).then(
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

  private backToList() {
    this.router.navigate(["/user/clientname"]);
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.rollDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }
  onClientchange(event) {
    this.item.UserId = event.item.id;
    if(event.item.id && event.item.name) {
      this.selectedname = event.item.name;
      this.item.selectedrollName = event.item.id;
    } else {
      this.selectedname = "";
    }
  }
  onCenclients(content) {
  }
  onClientBlur(event) {
    if(this.item.selectedrollName["name"] != this.selectedname) {
      this.formGroup.controls["Roll"].setErrors({ 'incorrect': true });
      return;
    } else {
      this.formGroup.controls["Roll"].setErrors(null);

    }
    this.formGroup.get("Roll").updateValueAndValidity();
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  get f() {
    return this.formGroup.controls;
  }


}
