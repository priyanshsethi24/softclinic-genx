import { Component, OnInit } from '@angular/core';
import { ThemeOptions } from 'src/app/theme-options';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent implements OnInit {

  constructor(public globals: ThemeOptions) { }

  ngOnInit() {
    this.globals.toggleFixedFooter = true;
  }

  redirectToWebsite() {
    window.open('https://www.SoftClinicGenX.com/', '_blank');
  }

}
