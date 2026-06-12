import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  CUSTOM_ELEMENTS_SCHEMA,
} from "@angular/core";
import {
  AbstractControl,
  FormControl,
  ReactiveFormsModule,
} from "@angular/forms";
import { ResourceTranslationService } from "pck-general-components";
import { CommonModule } from "@angular/common";
import { NgSelectModule } from "@ng-select/ng-select";
import { MatFormFieldModule } from "@angular/material/form-field";
import { HttpClient } from "@angular/common/http";

@Component({
  selector: "asset-searchable-select",
  templateUrl: "./searchable-select.component.html",
  styleUrls: ["./searchable-select.component.css"],
  // standalone: true,
  /*  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgSelectModule,
    MatFormFieldModule
  ], */
  // schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SearchableSelectComponent implements OnInit {
  @Input() fControl: FormControl;
  @Input() dataSource: any = [];
  @Input() label: string;
  @Input() value: string;
  @Input() placeholder: string;
  @Input() lableinputmask;
  @Input() selected;
  @Output() selectionChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() isClearable = true;

  constructor(
    public translationService: ResourceTranslationService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.loadTranslations();
  }

  private translations: any = {};

  private loadTranslations(): void {
    const currentLang = this.translationService.currentLanguage || "en";
    this.http.get(`/assets/locales/locale-${currentLang}.json`).subscribe({
      next: (data: any) => {
        this.translations = data;
      },
      error: (error) => {
        console.warn("Failed to load translations:", error);
        // Fallback to English if current language fails
        if (currentLang !== "en") {
          this.http.get("/assets/locales/locale-en.json").subscribe({
            next: (data: any) => {
              this.translations = data;
            },
            error: (err) => {
              console.error("Failed to load fallback translations:", err);
            },
          });
        }
      },
    });
  }

  translate(key: string): string {
    // Get from loaded translations
    const keys = key.split(".");
    let value = this.translations;
    for (const k of keys) {
      value = value?.[k];
    }
    return value || this.translationService.translate(key) || key;
  }

  onSelect(event) {
    this.selectionChange.emit(event);
  }

  isFieldRequired(control: AbstractControl): boolean {
    const validator = control?.validator
      ? control.validator({} as AbstractControl)
      : null;
    return !!(validator && validator["required"]);
  }
}
