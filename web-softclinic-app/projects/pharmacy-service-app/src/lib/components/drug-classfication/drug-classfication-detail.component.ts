import { Component, OnInit, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'pharmacy-drug-classfication-detail',
  templateUrl: './drug-classfication-detail.component.html',
  styleUrls: ['./drug-classfication-detail.component.scss']
})
export class DrugClassficationDetailComponent implements OnInit {
  @Input() item: any;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean = false;
  @Input() currentNode: any;
  @Input() disablefield: boolean = false;
  @Output() addedNode = new EventEmitter<any>();
  @Output() edittedNode = new EventEmitter<any>();
  @Output() cancelNode = new EventEmitter<any>();
  @Output() addedParentNode = new EventEmitter<any>();

  classficationTypes: any[] = [];
  button: any;
  focus$: any;
  searching: boolean = false;
  searchFailed: boolean = false;
  module: any;
  disable: boolean = false;
  click$: any;
  @Input() isTop: boolean = false;

  constructor() {}

  ngOnInit() {
    if (this.item && (this.item.id == "00000000-0000-0000-0000-000000000000" || this.item.id == undefined)) {
      this.item.status = "ACTIVE";
    }
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save(event);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.code === 'Escape') {
      event.preventDefault();
      this.cancel();
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.cancel();
    }
  }

  selectItem(event: any) {
    if(event && event.item) {
      this.item.parentId = event.item.id;
    }
  }

  get f() {
    return this.formGroup ? this.formGroup.controls : {};
  }

  formatter(value: any) {
    return value && value.name ? value.name : '';
  }

  search = (text$: any) => {
    // Simplified search implementation
    return text$;
  }

  onStatusChange(status: any) {
    if(this.item) {
      this.item.status = status;
    }
  }

  onTextAreaValueChange(field: any) {
    if(this.item && field) {
      this.item[field.text] = field.value;
    }
  }

  onclassficationTypesSelection(id: any) {
    if(this.item) {
      this.item.classificationType = id;
    }
  }

  onCodeChange(code: any) {
    if(this.item) {
      this.item.code = code;
    }
  }

  onTextValueChange(field: any) {
    if(this.item && field) {
      this.item[field.text] = field.value;
    }
  }

  save(event: any) {
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    try {
      if(this.formGroup) {
        this.formGroup.markAllAsTouched();
      }
      this.submitted = true;

      if(this.formGroup && this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      if(this.item) {
        if(this.item.nodeLevel == null || this.item.nodeLevel == undefined) {
          this.item.nodeLevel = 0;
        }
        if(this.item.status == undefined) {
          this.item.status = "ACTIVE";
        }

        const node = {
          id: this.item.id,
          name: this.item.name,
          code: this.item.code,
          classificationType: this.item.classificationType,
          classificationDescription: this.item.classificationDescription,
          displayName: this.item.name,
          ParentId: this.item.parentId,
          parentName: this.item.parentId,
          status: this.item.status,
          nodeLevel: this.item.nodeLevel,
          hasChild: this.item.hasChild
        };

        if(this.item.id && this.item.id != "00000000-0000-0000-0000-000000000000") {
          this.edittedNode.emit({ currentNode: this.item, node: node });
        } else {
          if(this.item.IsReadOnly) {
            this.addedNode.emit({ currentNode: this.currentNode, node: node });
          } else {
            this.addedParentNode.emit(node);
          }
        }
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  cancel() {
    this.cancelNode.emit(null);
  }
}