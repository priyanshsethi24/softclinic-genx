import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Observable } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class WalletDetailsService {
  private headerCollection: HttpHeaders;
  private tokenCloud: string;
  cloudBasePath: string;

  constructor(@Inject(HttpClient) private http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService) {
    this.cloudBasePath = this.environmentData.cloudBasePathUrl;
    this.headerCollection = new HttpHeaders();
  }

  protected headers(): HttpHeaders {
    var headers = this.headerCollection
      .set("Accept", "application/json")
      .set("Content-Type", "application/json")
      .set("Authorization", 'Bearer ' + this.tokenCloud);
    return headers;
  }

  getInternalTokenCloud(): Observable<any> {
    var formdata = new FormData();
    formdata.append("TenantId", "92a8dce7-8a5f-4fa1-92ca-eaf0584bf8c9");
    formdata.append("grant_type", this.environmentData.GrantTypePassWord);
    formdata.append("client_id", this.environmentData.ClientId);
    formdata.append("client_secret", this.environmentData.ClientSecret);
    let url = this.cloudBasePath + this.environmentData.UserServiceUrl + `/token/getinternaltoken`;
    return this.http
      .post<any>(url, formdata)
      .pipe(
        retry(0),
        //catchError(this.handleError)
      );
  }

  setCloudToken(token: any) {
    this.tokenCloud = token;
  }

  getCredit() {
    let url = this.cloudBasePath + '/license/api/CreditMaster/1c09a99f-e088-4085-8fad-4c138bd2c9b7'
    return this.http.get<any>(url, { headers: this.headers() }).toPromise();
  }

  getSmsOrEmailOrWhatsappByTenantIdLicenseService(formDate: string, toDate: string, type: string, isTenant: string) {
    formDate = new Date(formDate).toDateString();
    toDate = new Date(toDate).toDateString();
    let url = this.cloudBasePath + this.environmentData.licenseServiceUrl + `/notificationLog/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&type=` + type + `&isTenant=` + isTenant;
    return this.http.get<any>(url, { headers: this.headers() }).toPromise();
  }

  getDailyPrescptionAsVisitEntryCountLicenseService(formDate: string, toDate: string, isTenant: string = ""): Promise<any> {
    formDate = new Date(formDate).toDateString();
    toDate = new Date(toDate).toDateString();
    let url = this.cloudBasePath + this.environmentData.licenseServiceUrl + `/VisitEntry/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&isTenant=` + isTenant;
    return this.http.get<any>(url, { headers: this.headers() }).toPromise();
  }

  getDailyBillCountLicenseService(formDate: string, toDate: string, type: string, isTenant: string = ""): Promise<any> {
    formDate = new Date(formDate).toDateString();
    toDate = new Date(toDate).toDateString();
    let url = this.cloudBasePath + this.environmentData.licenseServiceUrl + `/InvoiceMaster/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&type=` + type + `&isTenant=` + isTenant;
    return this.http.get<any>(url, { headers: this.headers() }).toPromise();
  }

  getDailyAvilableBalanceOrLastRechargeLicenseService(isTenant: string, isLastRecharge: boolean = false): Promise<any> {
    let url = this.cloudBasePath + this.environmentData.licenseServiceUrl + `/walletLedger/getWalletBalance?id=` + isTenant + `&isLastRecharge=` + isLastRecharge;
    return this.http.get<any>(url, { headers: this.headers() }).toPromise();
  }
}
