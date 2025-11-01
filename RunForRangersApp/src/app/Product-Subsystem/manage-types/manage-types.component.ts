import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../API-Services/product.service';
import { NotificationService } from '../../API-Services/notification.service';
import { IproductType, IproductCategory } from '../../Interfaces/iproduct';
import { NavBarAdminComponent } from "../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component";
import { NotificationModalComponent } from '../../Notification/notification.component';

@Component({
  selector: 'app-manage-types',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavBarAdminComponent, NotificationModalComponent],
  templateUrl: './manage-types.component.html',
  styleUrl: './manage-types.component.css'
})
export class ManageTypesComponent implements OnInit {
  types: IproductType[] = [];
  categories: IproductCategory[] = [];
  typeForm: FormGroup;
  showForm = false;
  editingType: IproductType | null = null;
  error: string | null = null;
  success: string | null = null;

  constructor(
    private productService: ProductService,
    private formBuilder: FormBuilder,
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.typeForm = this.formBuilder.group({
      typeName: ['', [Validators.required, Validators.minLength(2)]],
      typeDescription: ['', [Validators.required, Validators.minLength(5)]],
      productCategoryId: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadTypes();
    this.loadCategories();
  }

  loadCategories(): void {
    this.productService.GetProductCategories().subscribe({
      next: (categories) => {
        this.categories = categories.filter(c => c.isActive);
        this.error = null;
        console.log('Loaded categories for type creation:', this.categories);
      },
      error: (error: any) => {
        console.error('Error loading categories:', error);
        this.error = 'Failed to load categories. Please try again.';
      }
    });
  }

  loadTypes(): void {
    this.productService.GetProductTypes().subscribe({
      next: (types) => {
        this.types = types;
        this.error = null;
      },
      error: (error: any) => {
        console.error('Error loading types:', error);
        this.error = 'Failed to load types. Please try again.';
      }
    });
  }

  showAddForm(): void {
    this.showForm = true;
    this.editingType = null;
    this.typeForm.reset();
    this.clearMessages();
  }

  showEditForm(type: IproductType): void {
    this.showForm = true;
    this.editingType = type;
    this.typeForm.patchValue({
      typeName: type.typeName,
      typeDescription: type.typeDescription,
      productCategoryId: type.productCategoryId
    });
    this.clearMessages();
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingType = null;
    this.typeForm.reset();
    this.clearMessages();
  }

  onSubmit(): void {
    if (this.typeForm.valid) {
      const formValue = this.typeForm.value;
      
      if (this.editingType) {
        // Update existing type
        const updatedType: IproductType = {
          productTypeId: this.editingType.productTypeId,
          typeName: formValue.typeName,
          typeDescription: formValue.typeDescription,
          productCategoryId: formValue.productCategoryId,
          isActive: this.editingType.isActive || true
        };

        console.log('Updating type:', updatedType);

        this.productService.UpdateProductType(updatedType).subscribe({
          next: (result: any) => {
            this.notificationService.showSuccess('Type updated successfully!', 'Success');
            this.loadTypes();
            this.cancelForm();
          },
          error: (error: any) => {
            console.error('Error updating type:', error);
            this.notificationService.showError('Failed to update type. Please try again.', 'Error');
          }
        });
      } else {
        // Create new type
        const newType: IproductType = {
          productTypeId: 0, // Will be set by backend
          typeName: formValue.typeName,
          typeDescription: formValue.typeDescription,
          productCategoryId: formValue.productCategoryId, // CRITICAL: Use selected category
          isActive: true
        };

        console.log('Creating new type:', newType);

        this.productService.AddProductType(newType).subscribe({
          next: (result: any) => {
            this.notificationService.showSuccess('Type created successfully!', 'Success');
            this.loadTypes();
            this.cancelForm();
          },
          error: (error: any) => {
            console.error('Error creating type:', error);
            this.notificationService.showError('Failed to create type. Please try again.', 'Error');
          }
        });
      }
    }
  }

  deleteType(type: IproductType): void {
    this.notificationService.showWarning(
      `Are you sure you want to delete the type "${type.typeName}"?`,
      'Confirm Deletion'
    );
    
    this.notificationService.confirmation$.subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.productService.DeleteProductType(type.productTypeId).subscribe({
          next: (response: any) => {
            this.notificationService.showSuccess(
              response?.message || 'Type deleted successfully!',
              'Success'
            );
            this.error = null;
            this.loadTypes();
          },
          error: (error: any) => {
            console.error('Error deleting type:', error);
            
            let errorMessage = 'Failed to delete type. Please try again.';
            
            if (error?.error?.message) {
              errorMessage = error.error.message;
            } else if (error?.status === 400) {
              errorMessage = 'Cannot delete this product type as it is being used by existing products.';
            } else if (error?.status === 404) {
              errorMessage = 'Product type not found. It may have already been deleted.';
              this.loadTypes();
            } else if (error?.status === 500) {
              errorMessage = 'Server error occurred while deleting product type. Please contact support.';
            }
            
            this.notificationService.showError(errorMessage, 'Error');
            this.error = errorMessage;
            this.success = null;
          }
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['products']);
  }

  getCategoryName(categoryId: number): string {
    const category = this.categories.find(c => c.productCategoryId === categoryId);
    return category ? category.categoryName : 'Unknown Category';
  }

  private clearMessages(): void {
    this.error = null;
    this.success = null;
  }
}
