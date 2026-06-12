import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'maintenance-common-error',
  templateUrl: './common-error.component.html',
  styleUrls: ['./common-error.component.css']
})
export class CommonErrorComponent implements OnInit {

  @Input() fControl: FormControl;

  constructor(public translationService: ResourceTranslationService,) { }

  ngOnInit(): void {
  }
}
