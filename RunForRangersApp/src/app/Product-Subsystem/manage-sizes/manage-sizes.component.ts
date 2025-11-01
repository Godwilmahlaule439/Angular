import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../API-Services/product.service';
import { NotificationService } from '../../API-Services/notification.service';
import { Iproductsize, IsizeType } from '../../Interfaces/iproduct';
import { NavBarAdminComponent } from "../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component";
import { NotificationModalComponent } from '../../Notification/notification.component';

@Component({
  selector: 'app-manage-sizes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavBarAdminComponent, NotificationModalComponent],
  templateUrl: './manage-sizes.component.html',
  styleUrl: './manage-sizes.component.css'
})
export class ManageSizesComponent implements OnInit {
  sizes: Iproductsize[] = [];
  sizeTypes: IsizeType[] = [];
  sizeForm: FormGroup;
  showForm = false;
  editingSize: Iproductsize | null = null;
  error: string | null = null;
  success: string | null = null;

  constructor(
    private productService: ProductService,
    private formBuilder: FormBuilder,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.sizeForm = this.formBuilder.group({
      sizeName: ['', [Validators.required, Validators.minLength(1)]],
      sizeDescription: ['', [Validators.required, Validators.minLength(3)]],
      sizeTypeId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadSizes();
    this.loadSizeTypes();
  }

  loadSizeTypes(): void {
    this.productService.GetSizeTypes().subscribe({
      next: (sizeTypes) => {
        this.sizeTypes = sizeTypes.filter(st => st.isActive);
        this.error = null;
      },
      error: (error: any) => {
        console.error('Error loading size types:', error);
        this.error = 'Failed to load size types. Please try again.';
      }
    });
  }

  loadSizes(): void {
    this.productService.GetProductSizes().subscribe({
      next: (sizes) => {
        this.sizes = sizes;
        this.error = null;
      },
      error: (error: any) => {
        console.error('Error loading sizes:', error);
        this.error = 'Failed to load sizes. Please try again.';
      }
    });
  }

  showAddForm(): void {
    this.showForm = true;
    this.editingSize = null;
    this.sizeForm.reset();
    this.clearMessages();
  }

  showEditForm(size: Iproductsize): void {
    this.showForm = true;
    this.editingSize = size;
    this.sizeForm.patchValue({
      sizeName: size.sizeName,
      sizeDescription: size.sizeDescription,
      sizeTypeId: size.sizeTypeId
    });
    this.clearMessages();
  }

  deleteSize(size: Iproductsize): void {
    this.notificationService.showWarning(
      `Are you sure you want to delete "${size.sizeName}"?`,
      'Confirm Deletion'
    );
    
    this.notificationService.confirmation$.subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.productService.DeleteProductSize(size.productSizeId).subscribe({
          next: (response: any) => {
            this.notificationService.showSuccess(
              response?.message || 'Size deleted successfully!',
              'Success'
            );
            this.error = null;
            this.loadSizes();
          },
          error: (error: any) => {
            console.error('Error deleting size:', error);
            
            let errorMessage = 'Failed to delete size. Please try again.';
            
            if (error?.error?.message) {
              errorMessage = error.error.message;
            } else if (error?.status === 400) {
              errorMessage = 'Cannot delete this size as it is being used by existing products.';
            } else if (error?.status === 404) {
              errorMessage = 'Size not found. It may have already been deleted.';
              this.loadSizes();
            } else if (error?.status === 500) {
              errorMessage = 'Server error occurred while deleting size. Please contact support.';
            }
            
            this.notificationService.showError(errorMessage, 'Error');
            this.error = errorMessage;
            this.success = null;
          }
        });
      }
    });
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingSize = null;
    this.sizeForm.reset();
    this.clearMessages();
  }

  onSubmit(): void {
    if (this.sizeForm.valid) {
      const formValue = this.sizeForm.value;
      
      if (this.editingSize) {
        // Update existing size
        const updatedSize: Iproductsize = {
          ...this.editingSize,
          sizeName: formValue.sizeName,
          sizeDescription: formValue.sizeDescription,
          sizeTypeId: parseInt(formValue.sizeTypeId)
        };

        this.productService.UpdateProductSize(updatedSize).subscribe({
          next: (result: any) => {
            this.notificationService.showSuccess('Size updated successfully!', 'Success');
            this.loadSizes();
            this.cancelForm();
          },
          error: (error: any) => {
            console.error('Error updating size:', error);
            this.notificationService.showError('Failed to update size. Please try again.', 'Error');
          }
        });
      } else {
        // Create new size
        const newSize: Iproductsize = {
          productSizeId: 0, // Will be set by backend
          sizeName: formValue.sizeName,
          sizeDescription: formValue.sizeDescription,
          sizeTypeId: parseInt(formValue.sizeTypeId),
          isActive: true
        };

        this.productService.AddProductSize(newSize).subscribe({
          next: (result: any) => {
            this.notificationService.showSuccess('Size created successfully!', 'Success');
            this.loadSizes();
            this.cancelForm();
          },
          error: (error: any) => {
            console.error('Error creating size:', error);
            this.notificationService.showError('Failed to create size. Please try again.', 'Error');
          }
        });
      }
    }
  }

  goBack(): void {
    this.router.navigate(['products']);
  }

  getSizeTypeName(sizeTypeId: number): string {
    const sizeType = this.sizeTypes.find(st => st.sizeTypeId === sizeTypeId);
    return sizeType ? sizeType.sizeTypeName : 'Unknown Size Type';
  }

  private clearMessages(): void {
    this.error = null;
    this.success = null;
  }
}
