import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { CommonModule } from '@angular/common';
import { Irunner } from '../../Interfaces/irunner';
import { Country } from '../../Interfaces/icountry';
import { RunnerService } from '../../API-Services/runner.service';
import { CountryService } from '../../API-Services/country.service';
import { HttpErrorResponse } from '@angular/common/http';
import { NavBarDefaultComponent } from '../../nav-bar-default/nav-bar-default.component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register-runner',
  templateUrl: './register-runner.component.html',
  styleUrls: ['./register-runner.component.css'],
  standalone: true,
  imports: [FormsModule, NgSelectModule, CommonModule, NavBarDefaultComponent]
})
export class RegisterRunnerComponent implements OnInit {
  newRunner: Irunner = {
    userId: 0,
    countryOfResidence: '',
    nationality: '',
    allergies: '',
    shoeSize: '',
    medicalHistory: '',
    clothingSize: '',
    runnerImage: '',
    idNumber: ''
  };

  userInfo: { firstName: string; surname: string; email: string } | null = null;
  countries: Country[] = [];
  selectedFile: File | null = null;
  selectedImagePreview: string | null = null;
  errorMessages: { [key: string]: string } = {};
  isSubmitted = false;
  isLoading = false;
  userInfoLoading = false;
userData: any  = JSON.parse(sessionStorage.getItem('userData') || '{}');
  constructor(
    private router: Router,
    private runnerService: RunnerService,
    private countryService: CountryService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // ✅ Load user from session storage
    const sessionUser = this.runnerService.getCurrentUser();
    console.log('User from session:', sessionUser);

    if (sessionUser && sessionUser.userId) {
      this.newRunner.userId = sessionUser.userId;

      // Also load user details for display
      const storedUser = sessionStorage.getItem('userData') || sessionStorage.getItem('adminData');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        this.userInfo = {
          firstName: parsedUser.firstName || '',
          surname: parsedUser.surname || '',
          email: parsedUser.email || ''
        };
      }

      // Try fetching runner info (safe 404 handling)
      this.fetchUserInfo(sessionUser.userId);
      this.fetchCountries();
    } else {
      console.error('Invalid user session:', sessionUser);
      this.errorMessages['general'] = 'Please log in to register as a runner.';
      this.router.navigate(['/signIn']);
    }
  }

  fetchUserInfo(userId: number): void {
    this.userInfoLoading = true;
    this.runnerService.getRunnerById(userId).subscribe({
      next: (res) => {
        console.log('Fetched runner info:', res);
        if (res.user) {
          this.userInfo = {
            firstName: res.user.firstName,
            surname: res.user.surname,
            email: res.user.email || ''
          };
        }
        this.userInfoLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 404) {
          console.log('No runner profile yet. Showing session user only.');
        } else {
          console.error('Failed to load user info', err);
          this.errorMessages['general'] =
            err.error?.Message || 'Failed to load user information.';
        }
        this.userInfoLoading = false;
      }
    });
  }

  fetchCountries(): void {
    this.isLoading = true;
    this.countryService.getAllCountries().subscribe({
      next: (res) => {
        this.countries = res;
        console.log('Countries loaded:', res);
        this.isLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        console.error('Error loading countries:', err);
        this.errorMessages['general'] =
          'Failed to load countries. Please ensure the server is running.';
        this.countries = [];
        this.isLoading = false;
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        this.errorMessages['ProfileImage'] =
          'Only JPG, PNG, or GIF files are allowed';
        this.selectedFile = null;
        this.selectedImagePreview = null;
      } else if (file.size > 5 * 1024 * 1024) {
        this.errorMessages['ProfileImage'] = 'File size exceeds 5MB limit';
        this.selectedFile = null;
        this.selectedImagePreview = null;
      } else {
        this.selectedFile = file;
        this.errorMessages['ProfileImage'] = '';
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.selectedImagePreview = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    }
  }

  triggerFileInput(): void {
    const fileInput = document.getElementById('runnerImage') as HTMLInputElement;
    fileInput.click();
  }

  removeImage(): void {
    this.selectedFile = null;
    this.selectedImagePreview = null;
    const fileInput = document.getElementById('runnerImage') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
    this.errorMessages['ProfileImage'] = 'Runner image is required';
  }

  validateInputs(): boolean {
    let isValid = true;
    this.errorMessages = {};

    if (!this.newRunner.countryOfResidence) {
      this.errorMessages['countryOfResidence'] =
        'Country of Residence is required';
      isValid = false;
    }
    if (!this.newRunner.nationality) {
      this.errorMessages['nationality'] = 'Nationality is required';
      isValid = false;
    }
    if (
      this.newRunner.shoeSize &&
      !/^\d+$/.test(this.newRunner.shoeSize)
    ) {
      this.errorMessages['shoeSize'] = 'Shoe Size must be a number';
      isValid = false;
    }
    if (
      this.newRunner.clothingSize &&
      !/^(S|M|L|XL|XXL)$/.test(this.newRunner.clothingSize)
    ) {
      this.errorMessages['clothingSize'] =
        'Clothing Size must be S, M, L, XL, or XXL';
      isValid = false;
    }
    if (
      !this.newRunner.idNumber ||
      !/^\d{13}$/.test(this.newRunner.idNumber)
    ) {
      this.errorMessages['idNumber'] =
        'ID Number must be a 13-digit number';
      isValid = false;
    }
    if (!this.selectedFile) {
      this.errorMessages['ProfileImage'] = 'Runner image is required';
      isValid = false;
    }
    return isValid;
  }

  saveRunner(): void {
    this.isSubmitted = true;
    if (!this.validateInputs()) {
      return;
    }

    this.isLoading = true;
    console.log('Sending runner data:', this.newRunner);
    this.runnerService
      .createRunner(this.newRunner, this.selectedFile)
      .subscribe({
        next: (response) => {
          console.log('Runner created successfully:', response);
          this.snackBar.open('✅ Runner registered successfully', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
           this.userData.roleId = 2;
          sessionStorage.setItem('userData', JSON.stringify(this.userData));
         

          this.router.navigate(['/runner-page']);
        },
        error: (err: HttpErrorResponse) => {
          console.error('Error:', err);
          this.errorMessages['general'] =
            err.error?.Message || 'Something went wrong. Please try again.';
          this.snackBar.open(
            `❌ ${this.errorMessages['general']}`,
            'Close',
            {
              duration: 5000,
              panelClass: ['error-snackbar']
            }
          );
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
      
  }

  cancel(): void {
    this.router.navigate(['/home']);
  }

  getInputClass(field: keyof Irunner | 'ProfileImage'): string {
    return this.isSubmitted && this.errorMessages[field]
      ? 'error-input'
      : '';
  }

  getLabelClass(field: keyof Irunner | 'ProfileImage'): string {
    return this.isSubmitted && this.errorMessages[field]
      ? 'error-label'
      : '';
  }
}
