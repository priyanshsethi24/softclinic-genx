import { Component, OnInit } from '@angular/core';
import { SharedService } from '../../Service/shared.service';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-asset-qr',
  templateUrl: './asset-qr.component.html',
  styleUrls: ['./asset-qr.component.sass']
})
export class AssetQRComponent implements OnInit {

  assetId: string = '';
  assetDetail: any = '';

  constructor(
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.assetId = this.route.snapshot.paramMap.get("assetId") || "";
    this.getAssetData();
  }

  getAssetData() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    const baseUrl = `${window.location.origin}/asset-complain/`;
    this.sharedService.getAssetDetailsbyids(this.assetId, baseUrl).then(res => {
      this.assetDetail = this.sanitizer.bypassSecurityTrustHtml(res?.htmlContent || '');
      Swal.close();
    }).catch(error => {
      Swal.close();
    })
  }
}
