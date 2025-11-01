import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Irunner } from '../Interfaces/irunner';

export interface Runner {
  userId: number;
  countryOfResidence: string;
  nationality: string;
  allergies: string;
  shoeSize: string;
  medicalHistory: string;
  clothingSize: string;
  runnerImage: string;
  idNumber: string;
  user?: {
    firstName: string;
    surname: string;
    email?: string;
    cellphone?: string; 
  };
  totalDonations: number;
  targetAmount: number;
  progressPercentage: number;
  milestoneReached: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RunnerService {
  private baseUrl = 'https://localhost:7158/api/Runner';
  private milestoneBaseUrl = 'https://localhost:7158/api/milestone';

  constructor(private http: HttpClient) {}

  // ✅ Get currently logged in user (from sessionStorage)
  getCurrentUser(): { userId: number; roleId: number } | null {
    const userData = sessionStorage.getItem('userData') || sessionStorage.getItem('adminData');
    if (userData) {
      const parsedData = JSON.parse(userData);
      return {
        userId: parsedData.userId || parsedData.UserId,
        roleId: parsedData.roleId || parsedData.RoleId
      };
    }
    return null;
  }

  // ✅ Create Runner
  createRunner(runner: Irunner, imageFile: File | null): Observable<Runner> {
    const formData = this.buildFormData(runner, imageFile);
    return this.http.post<Runner>(`${this.baseUrl}/CreateRunner`, formData)
      .pipe(catchError(this.handleError));
  }

  // ✅ Get Runner by ID
  getRunnerById(userId: number): Observable<Runner> {
    return this.http.get<Runner>(`${this.baseUrl}/${userId}`)
      .pipe(catchError(this.handleError));
  }

  // ✅ Get All Runners
  getAllRunners(): Observable<Runner[]> {
    return this.http.get<Runner[]>(`${this.baseUrl}/GetAllRunners`)
      .pipe(catchError(this.handleError));
  }

  // ✅ Search Runners
  search(term: string): Observable<Runner[]> {
    const params = new HttpParams().set('keyword', term);
    return this.http.get<Runner[]>(`${this.baseUrl}/Search`, { params })
      .pipe(catchError(this.handleError));
  }

  // ✅ Update Runner
  updateRunner(userId: number, runner: Irunner, imageFile: File | null): Observable<Runner> {
    const formData = this.buildFormData(runner, imageFile);
    return this.http.put<Runner>(`${this.baseUrl}/UpdateRunner/${userId}`, formData)
      .pipe(catchError(this.handleError));
  }

  // ✅ Delete Runner
  deleteRunner(userId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/DeleteRunner/${userId}`)
      .pipe(catchError(this.handleError));
  }

  // 🔹 Helper for FormData
  private buildFormData(runner: Irunner, imageFile: File | null): FormData {
    const formData = new FormData();
    formData.append('userId', runner.userId.toString());
    formData.append('countryOfResidence', runner.countryOfResidence || '');
    formData.append('nationality', runner.nationality || '');
    formData.append('allergies', runner.allergies || '');
    formData.append('shoeSize', runner.shoeSize || '');
    formData.append('medicalHistory', runner.medicalHistory || '');
    formData.append('clothingSize', runner.clothingSize || '');
    formData.append('idNumber', runner.idNumber || '');
    if (imageFile) {
      formData.append('runnerImage', imageFile, imageFile.name);
    }
    return formData;
  }

  // 🔹 Error Handler
  private handleError(error: HttpErrorResponse) {
    console.error('RunnerService Error:', error);
    if (error.error && typeof error.error === 'object' && 'errors' in error.error) {
      console.error('Validation errors:', error.error.errors);
    }
    return throwError(() => new Error(error.error?.Message || 'Server error occurred'));
  }

     getRunnerWithDonations(userId: number): Observable<any> {
     return this.http.get<any>(`${this.baseUrl}/${userId}/WithDonations`)
    .pipe(catchError(this.handleError));
 }

    getCurrentMilestone() {
  return this.http.get<any>(`${this.milestoneBaseUrl}/GetCurrentMilestone`);
}

setMilestone(milestone: number) {
  return this.http.post<any>(`${this.milestoneBaseUrl}/SetMilestone?milestone=${milestone}`, {});
}
}
