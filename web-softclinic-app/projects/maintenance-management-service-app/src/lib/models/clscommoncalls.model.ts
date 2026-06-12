import { Injectable } from "@angular/core";
import { SharedService } from '../services/shared.service';
import jwt_decode from "jwt-decode";
import { HttpResponse } from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class clscommoncalls {
  constructor(
      private sharedService: SharedService
    ) {
    }

    async getBranchesPermissionWise(): Promise<HttpResponse<any>> {
    const token = localStorage.getItem("access_token");

    if (!token) {
        throw new Error("Access token not found in local storage.");
    }

    const decoded: any = jwt_decode(token);
    const userId = decoded?.UserId;

    if (!userId) {
        throw new Error("User ID not found in decoded token.");
    }

    return await this.sharedService.getbranchlistByUserID(userId);
}

}