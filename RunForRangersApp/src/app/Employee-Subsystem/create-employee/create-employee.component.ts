import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Iemployee } from '../../Interfaces/iemployee';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EmployeeService } from '../../API-Services/employee.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

// Define the error response interface
interface ApiErrorResponse {
  message: string;
  errors?: { [key: string]: string[] };
}

@Component({
  selector: 'app-create-employee',
  standalone: true,
  imports: [FormsModule, CommonModule, MatSnackBarModule],
  templateUrl: './create-employee.component.html',
  styleUrls: ['./create-employee.component.css']
})
export class CreateEmployeeComponent {
  newEmployee: Iemployee = {
    employeeId: 0,
    firstName: '',
    lastName: '',
    cellPhone: '',
    email: '',
    employeeImage: ''
  };

  selectedFile: File | null = null;

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];

      // Preview only (base64)
      const reader = new FileReader();
      reader.onload = () => {
        this.newEmployee.employeeImage = reader.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  saveEmployee(): void {
    const { firstName, lastName, email, cellPhone } = this.newEmployee;

    // Validate all required fields and formats
    if (!firstName || firstName.trim().length < 2) {
      this.snackBar.open('⚠️ First name must be at least 2 characters long.', 'Close', {
        duration: 3000,
        panelClass: ['warn-snackbar']
      });
      return;
    }

    if (!lastName || lastName.trim().length < 2) {
      this.snackBar.open('⚠️ Last name must be at least 2 characters long.', 'Close', {
        duration: 3000,
        panelClass: ['warn-snackbar']
      });
      return;
    }

    if (!email || !this.isValidEmail(email)) {
      this.snackBar.open('⚠️ Please enter a valid email address.', 'Close', {
        duration: 3000,
        panelClass: ['warn-snackbar']
      });
      return;
    }

    if (!cellPhone || !this.isValidCellPhone(cellPhone)) {
      this.snackBar.open('⚠️ Cell phone must be 1-20 digits.', 'Close', {
        duration: 3000,
        panelClass: ['warn-snackbar']
      });
      return;
    }

    const formData = new FormData();
    formData.append('FirstName', firstName.trim());
    formData.append('LastName', lastName.trim());
    formData.append('Email', email.trim().toLowerCase());
    formData.append('CellPhone', cellPhone.trim());

    // Only append the image file if one was selected
    if (this.selectedFile) {
      formData.append('EmployeeImageFile', this.selectedFile, this.selectedFile.name);
    }
    // If no image is selected, the backend will handle it by not setting an image path
    // This will cause the frontend to use the default image

    // Debug: Log FormData contents
    console.log('FormData contents:');
    formData.forEach((value, key) => console.log(`${key}: ${value}`));

    this.employeeService.create(formData).subscribe({
      next: (response: Iemployee) => {
        this.newEmployee = response; // Update with server response
        this.snackBar.open('✅ Employee created successfully', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.router.navigate(['/employees']);
      },
      error: (err) => {
        console.error('Error creating employee:', err);
        let errorMessage = 'Failed to create employee';
        // Type the error response
        const errorResponse = err.error as ApiErrorResponse;
        if (errorResponse?.errors) {
          console.log('Validation errors:', errorResponse.errors);
          errorMessage = Object.entries(errorResponse.errors)
            .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
            .join('; ');
        } else if (errorResponse?.message) {
          errorMessage = errorResponse.message;
        }
        this.snackBar.open(`❌ ${errorMessage}`, 'Close', {
          duration: 4000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  private isValidEmail(email: string): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(email);
  }

  private isValidCellPhone(phone: string): boolean {
    const phonePattern = /^[0-9]{1,20}$/;
    return phonePattern.test(phone);
  }

  getImageUrl(imageName: string | null): string {
    if (!imageName?.trim()) {
      return 'assets/Images/default-avatar.png';
    }
    if (imageName.startsWith('data:image')) {
      return imageName; // Base64 preview
    }
    // Remove any leading slashes and construct the full URL
    const cleanImageName = imageName.replace(/^\/+/, '');
    return `https://localhost:7158/${cleanImageName}`;
  }

  handleImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.onerror = null; // Prevent infinite loop
    target.src = 'assets/Images/default-avatar.png';
  }

  cancel(): void {
    this.router.navigate(['/employees']);
  }

  // Navigation
  navigateToEmployees() { this.router.navigate(['/employees']); }
  navigateToProducts() { this.router.navigate(['/products']); }
  navigateToRunner() { this.router.navigate(['/runners']); }
  navigateToUser() { this.router.navigate(['/viewUsers']); }
  navigateToDonation() { this.router.navigate(['/donations']); }
  navigateToInventory() { this.router.navigate(['/inventory']); }

  logout() {
    localStorage.removeItem('currentUserLoggedIn');
    this.router.navigate(['/home']);
  }
}