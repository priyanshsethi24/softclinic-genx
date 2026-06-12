import { Component } from "@angular/core";
import { Location } from "@angular/common";
import { Router } from "@angular/router";

@Component({
  selector: "app-page-not-found",
  templateUrl: "./page-not-found.component.html",
  styleUrls: ["./page-not-found.component.scss"],
})
export class PageNotFoundComponent {
  attemptedUrl: string;

  constructor(private router: Router, private location: Location) {
    this.attemptedUrl = this.router.url;
  }

  goToDashboard(): void {
    this.router.navigate(["/dashboard/home"]);
  }

  goBack(): void {
    this.location.back();
  }
}
