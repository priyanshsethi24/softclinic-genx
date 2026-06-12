import { Component, OnInit } from "@angular/core";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";

@Component({
  selector: "psa-print-page",
  templateUrl: "./print-page.component.html",
  styleUrls: ["./print-page.component.scss"],
})
export class PrintPageComponent implements OnInit {
  public filebase64: SafeUrl;
  public IsImage: boolean = false;
  public IsPdf: boolean = false;
  public Isexcel: boolean = false;
  public Isdoc: boolean = false;

  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() { }

  public getFileDetail(filename: string, base64: string) {
    if (filename.substring(filename.lastIndexOf(".") + 1) == "jpg") {
      console.log(base64);
      this.IsImage = true;
      this.filebase64 = this.sanitizer.bypassSecurityTrustUrl(base64);
    }
  }
}
