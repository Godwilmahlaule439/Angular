import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Donation {
  donationID: number;
  userId?: number;
  type: string;
  date: Date;
  amount: number;
  loggedByAdminId: number;
  donorName: string;
}

// DTO for creating donations (matches backend CreateDonationDto)
export interface CreateDonationDto {
  type: string;
  amount: number;
  donorName: string;
  loggedByAdminId: number;
  userId?: number;
}

// DTO for updating donations (matches backend UpdateDonationDto)
export interface UpdateDonationDto {
  donationID: number;
  type: string;
  amount: number;
  donorName: string;
  loggedByAdminId: number;
  userId?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DonationService {
  private donationUrl = 'https://localhost:7158/api/Donation/';

  constructor(private httpClient: HttpClient) { }

  // Create a new donation using the DTO
  createDonation(donation: CreateDonationDto): Observable<Donation> {
    return this.httpClient.post<Donation>(this.donationUrl, donation);
  }

  // Get all donations
  getAllDonations(): Observable<Donation[]> {
    return this.httpClient.get<Donation[]>(this.donationUrl);
  }

  // Get a donation by ID
  getDonation(id: number): Observable<Donation> {
    return this.httpClient.get<Donation>(`${this.donationUrl}${id}`);
  }

  getRunnerDonationsByDateRange(startDate: string, endDate: string): Observable<Donation[]> {
    return this.httpClient.get<Donation[]>(
      `${this.donationUrl}by-date-range/runner?startDate=${startDate}&endDate=${endDate}`
    );
  }

  getOrgDonationsByDateRange(startDate: string, endDate: string): Observable<Donation[]> {
    return this.httpClient.get<Donation[]>(
      `${this.donationUrl}by-date-range/organisation?startDate=${startDate}&endDate=${endDate}`
    );
  }

  // Update a donation using the DTO
  updateDonation(id: number, donation: UpdateDonationDto): Observable<void> {
    return this.httpClient.put<void>(`${this.donationUrl}${id}`, donation);
  }

  // Delete a donation
  deleteDonation(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.donationUrl}${id}`);
  }

  getRunners(): Observable<any> {
    return this.httpClient.get<any>('https://localhost:7158/api/Runner/GetAllRunners');
  }
}
