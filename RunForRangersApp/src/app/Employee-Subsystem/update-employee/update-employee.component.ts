import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EmployeeService } from '../../API-Services/employee.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';
import { Iemployee } from '../../Interfaces/iemployee';

@Component({
    selector: 'app-update-employee',
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule, MatSnackBarModule, NavBarAdminComponent],
    templateUrl: './update-employee.component.html',
    styleUrls: ['./update-employee.component.css']
})
export class UpdateEmployeeComponent implements OnInit {
    employeeForm!: FormGroup;
    selectedFile: File | null = null;
    employeeImagePreview: string = '';
    employeeId!: number;
    employee!: Iemployee;

    constructor(
        private fb: FormBuilder,
        private route: ActivatedRoute,
        private router: Router,
        private employeeService: EmployeeService,
        private snackBar: MatSnackBar
    ) {}

    ngOnInit(): void {
        this.employeeId = Number(this.route.snapshot.paramMap.get('id'));
        this.employeeForm = this.fb.group({
            firstName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            lastName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
            email: ['', [Validators.required, Validators.email, Validators.pattern('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'), Validators.maxLength(50)]],
            cellPhone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        });

        this.employeeService.getById(this.employeeId).subscribe({
            next: (employee: Iemployee) => {
                this.employee = employee;
                this.employeeForm.patchValue({
                    firstName: employee.firstName,
                    lastName: employee.lastName,
                    email: employee.email,
                    cellPhone: employee.cellPhone
                });
                // Set the preview to the existing employee image (or default if none)
                this.employeeImagePreview = this.getImageUrl(employee.employeeImage || '');
            },
            error: (err) => {
                console.error('Failed to load employee:', err);
                this.snackBar.open('❌ Failed to load employee data', 'Close', {
                    duration: 4000,
                    panelClass: ['error-snackbar']
                });
            }
        });
    }

    getImageUrl(imageName: string): string {
        if (!imageName?.trim()) {
            return 'assets/Images/default-avatar.png';
        }
        // Remove any leading slashes and construct the full URL
        const cleanImageName = imageName.replace(/^\/+/, '');
        return `https://localhost:7158/${cleanImageName}`;
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input?.files?.[0];
        if (file) {
            this.selectedFile = file;
            const reader = new FileReader();
            reader.onload = () => {
                this.employeeImagePreview = reader.result as string;
            };
            reader.readAsDataURL(file);
        } else {
            // If no file selected, keep the existing image
            this.selectedFile = null;
            this.employeeImagePreview = this.getImageUrl(this.employee.employeeImage || '');
        }
    }

    resetImage(): void {
        this.selectedFile = null;
        this.employeeImagePreview = this.getImageUrl(this.employee.employeeImage || '');
        // Clear the file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    }

    onSubmit(): void {
        if (this.employeeForm.valid) {
            const formData = new FormData();
            formData.append('FirstName', this.employeeForm.get('firstName')?.value.trim());
            formData.append('LastName', this.employeeForm.get('lastName')?.value.trim());
            formData.append('Email', this.employeeForm.get('email')?.value.trim().toLowerCase());
            formData.append('CellPhone', this.employeeForm.get('cellPhone')?.value.trim());

            if (this.selectedFile) {
                formData.append('EmployeeImageFile', this.selectedFile, this.selectedFile.name);
                console.log('FormData contents:');
                formData.forEach((value, key) => console.log(`${key}: ${value}`));
            }

            this.employeeService.update(this.employeeId, formData).subscribe({
                next: () => {
                    this.snackBar.open('✅ Employee updated successfully', 'Close', {
                        duration: 3000,
                        panelClass: ['success-snackbar']
                    });
                    this.router.navigate(['/employees']);
                },
                error: (err) => {
                    console.error('Update failed:', err);
                    console.log('Full error response:', JSON.stringify(err, null, 2));
                    const errorMessage = err.error?.message || err.error?.details || 'Failed to update employee';
                    this.snackBar.open(`❌ ${errorMessage}`, 'Close', {
                        duration: 4000,
                        panelClass: ['error-snackbar']
                    });
                }
            });
        } else {
            Object.keys(this.employeeForm.controls).forEach(key => {
                this.employeeForm.get(key)?.markAsTouched();
            });
            this.snackBar.open('⚠️ Please fix all validation errors before submitting.', 'Close', {
                duration: 3000,
                panelClass: ['warn-snackbar']
            });
        }
    }

    cancel(): void {
        this.router.navigate(['/employees']);
    }

    handleImageError(event: Event): void {
        const target = event.target as HTMLImageElement;
        target.onerror = null; // Prevent infinite loop
        target.src = 'assets/Images/default-avatar.png';
    }
}