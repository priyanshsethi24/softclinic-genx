import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ReactionmasterModel } from '../../models/reactionmaster-model';
import { ReactionmasterService } from '../../services/reactionmaster-service';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'cpoe-reactionmasterdetail',
  templateUrl: './reactionmasterdetail.component.html',
  styleUrls: ['./reactionmasterdetail.component.scss']
})
export class ReactionmasterdetailComponent implements OnInit {
  @ViewChild('terminologylist', { static: true })
  public terminologylistComponent: MatSelectComponent;


  item: ReactionmasterModel = new ReactionmasterModel();
  disabled = false;
  // terminologylist: CommonDropdownModel[];
  allergiestypes = [];
  formGroup = new FormGroup({
    Code: new FormControl(),
    ReactionName: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Terminology: new FormControl(),
    TerminologyCode: new FormControl(),
    ReactionDiscription: new FormControl("", Validators.required)
  });
  submitted = false;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "REACTION";
  constructor(public sharedservice: SharedService,
    private router: Router,
    private reactionmasterService: ReactionmasterService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute) { }

  ngOnInit() {
    this.getTerminology();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.reactionmasterService
          .getReactionmaster(id)
          .then((response) => {
            this.item = response;
            this.formGroup.patchValue({
              Terminology: this.item.terminologyId
            });
          });
      } else {
        this.item = new ReactionmasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onterminologySelection(event) {
    this.item.terminologyId = event;
    if(event != "") {
      this.sharedservice.getTerminologylist("id eq " + event, "code,id").then((response: any) => {
        this.item.terminologyCode = response.value[0].code;
      });
    } else {
      this.item.terminologyCode = "";
    }
  }

  getTerminology() {
    this.sharedservice.getTerminologylist("", "").then((response: any) => {
      // this.terminologylist = response.value;
      this.terminologylistComponent.setDataSource(response.value);
    });
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }


  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.item;
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.reactionmasterService.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.reactionmasterService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onStatusChange(status) {
    this.item.status = status;
  }
  get f() {
    return this.formGroup.controls;
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/reactionmaster"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "name")
      this.item["reactionDescription"] = field.value;
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      this.onBackClick();
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        if (saveButton) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}
