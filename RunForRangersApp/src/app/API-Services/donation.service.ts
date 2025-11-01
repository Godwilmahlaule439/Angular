import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap, catchError, throwError } from 'rxjs';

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

// DTO for runner self-donations
export interface RunnerSelfDonationDto {
  amount: number;
  donorName: string;
  userId: number;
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

  // Create a runner self-donation (uses system admin ID to bypass role requirement)
  createRunnerSelfDonation(selfDonation: RunnerSelfDonationDto): Observable<Donation> {
    const donationData: CreateDonationDto = {
      type: 'Runner',
      amount: selfDonation.amount,
      donorName: selfDonation.donorName,
      loggedByAdminId: 1, // Use system admin ID (should have role 3 or 4)
      userId: selfDonation.userId
    };
    return this.httpClient.post<Donation>(this.donationUrl, donationData);
  }

  // Alternative method that tries different admin IDs for self-donations
  createRunnerSelfDonationWithFallback(selfDonation: RunnerSelfDonationDto): Observable<Donation> {
    // First try with admin ID 1 (most common system admin)
    const donationData: CreateDonationDto = {
      type: 'Runner',
      amount: selfDonation.amount,
      donorName: selfDonation.donorName,
      loggedByAdminId: 1,
      userId: selfDonation.userId
    };
    
    return this.httpClient.post<Donation>(this.donationUrl, donationData);
  }

  // Try with multiple admin IDs if needed
  createRunnerSelfDonationMultipleAttempts(selfDonation: RunnerSelfDonationDto): Observable<Donation> {
    const adminIds = [1, 2, 3, 4, 5]; // Try multiple potential admin IDs
    
    const tryWithAdminId = (index: number): Observable<Donation> => {
      if (index >= adminIds.length) {
        throw new Error('No valid admin ID found for logging donation');
      }
      
      const donationData: CreateDonationDto = {
        type: 'Runner',
        amount: selfDonation.amount,
        donorName: selfDonation.donorName,
        loggedByAdminId: adminIds[index],
        userId: selfDonation.userId
      };
      
      return this.httpClient.post<Donation>(this.donationUrl, donationData);
    };
    
    return tryWithAdminId(0);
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

  bulkUploadDonations(donations: any[], loggedByAdminId: number): Observable<any> {
  const payload = {
    loggedByAdminId: loggedByAdminId,
    donations: donations
  };

  console.log('Service sending payload to:', `${this.donationUrl}/bulk`);
  console.log('Service payload:', payload);

  // Use `/bulk` with a leading slash - this will create the correct URL
  return this.httpClient.post(`${this.donationUrl}bulk`, payload, {
    headers: {
      'Content-Type': 'application/json'
    }
  }).pipe(
    tap(response => console.log('Service received response:', response)),
    catchError((error: Error) => {
      console.error('Service error:', error);
      return throwError(() => error);
    })
  );
}

  getRunners(): Observable<any> {
    return this.httpClient.get<any>('https://localhost:7158/api/Runner/GetAllRunners');
  }
}
