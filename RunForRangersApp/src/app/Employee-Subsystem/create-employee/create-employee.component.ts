import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Iemployee } from '../../Interfaces/iemployee';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EmployeeService } from '../../API-Services/employee.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';

// Define the error response interface
interface ApiErrorResponse {
  message: string;
  errors?: { [key: string]: string[] };
}

@Component({
  selector: 'app-create-employee',
  standalone: true,
  imports: [
    FormsModule, 
    CommonModule, 
    MatSnackBarModule, 
    RouterModule,
    NavBarAdminComponent
  ],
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
  selectedFileName: string = '';

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.selectedFile = input.files[0];
      this.selectedFileName = this.selectedFile.name;

      // Validate file size (5MB limit)
      const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
      if (this.selectedFile.size > maxSizeInBytes) {
        this.snackBar.open('⚠️ File size must be less than 5MB', 'Close', {
          duration: 3000,
          panelClass: ['warn-snackbar']
        });
        this.selectedFile = null;
        this.selectedFileName = '';
        return;
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(this.selectedFile.type)) {
        this.snackBar.open('⚠️ Please select a valid image file (JPG, PNG, GIF)', 'Close', {
          duration: 3000,
          panelClass: ['warn-snackbar']
        });
        this.selectedFile = null;
        this.selectedFileName = '';
        return;
      }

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

    // Show loading state
    const createButton = document.querySelector('.btn-primary') as HTMLButtonElement;
    if (createButton) {
      createButton.classList.add('loading');
      createButton.disabled = true;
    }

    this.employeeService.create(formData).subscribe({
      next: (response: Iemployee) => {
        this.newEmployee = response;
        this.snackBar.open('✅ Employee created successfully', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        
        // Add success animation to form
        const formGroups = document.querySelectorAll('.form-group');
        formGroups.forEach(group => group.classList.add('success'));

        setTimeout(() => {
          this.router.navigate(['/employees']);
        }, 1000);
      },
      error: (err) => {
        console.error('Error creating employee:', err);
        let errorMessage = 'Failed to create employee';
        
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
      },
      complete: () => {
        // Remove loading state
        const createButton = document.querySelector('.btn-primary') as HTMLButtonElement;
        if (createButton) {
          createButton.classList.remove('loading');
          createButton.disabled = false;
        }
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
    // Add confirmation dialog for unsaved changes
    const hasChanges = this.newEmployee.firstName || this.newEmployee.lastName || 
                      this.newEmployee.email || this.newEmployee.cellPhone || 
                      this.selectedFile;
    
    if (hasChanges) {
      const confirmLeave = confirm('You have unsaved changes. Are you sure you want to leave?');
      if (!confirmLeave) {
        return;
      }
    }
    
    this.router.navigate(['/employees']);
  }

  // Navigation methods (keeping existing functionality)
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