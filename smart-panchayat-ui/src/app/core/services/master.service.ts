import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class MasterService {

  private baseUrl = 'http://localhost:8081/api/master';

  constructor(private http: HttpClient) { }

  getStates() {
    return this.http.get<any[]>(`${this.baseUrl}/states`);
  }

  getDistricts(stateId: number) {
    return this.http.get<any[]>(`${this.baseUrl}/districts/${stateId}`);
  }

  getPanchayats(districtId: number) {
    return this.http.get<any[]>(`${this.baseUrl}/panchayats/${districtId}`);
  }

  getVillages(panchayatId: number) {
    return this.http.get<any[]>(`${this.baseUrl}/villages/${panchayatId}`);
  }

  getWards(villageId: number) {
    return this.http.get<any[]>(`${this.baseUrl}/wards/${villageId}`);
  }

  getFullLocation(wardId: number) {
    return this.http.get<any>(`${this.baseUrl}/location/full/${wardId}`);
  }
}
