import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../API-Services/product.service';
import { IproductType, IproductCategory } from '../../Interfaces/iproduct';
import { NavBarAdminComponent } from "../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component";

@Component({
  selector: 'app-manage-types',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NavBarAdminComponent],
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
    private router: Router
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
            this.success = 'Type updated successfully!';
            this.loadTypes();
            this.cancelForm();
          },
          error: (error: any) => {
            console.error('Error updating type:', error);
            this.error = 'Failed to update type. Please try again.';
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
            this.success = 'Type created successfully!';
            this.loadTypes();
            this.cancelForm();
          },
          error: (error: any) => {
            console.error('Error creating type:', error);
            this.error = 'Failed to create type. Please try again.';
          }
        });
      }
    }
  }

  deleteType(type: IproductType): void {
    if (confirm(`Are you sure you want to delete the type "${type.typeName}"?`)) {
      this.productService.DeleteProductType(type.productTypeId).subscribe({
        next: (response: any) => {
          // ✅ IMPROVED: Show success message from backend or default
          this.success = response?.message || 'Type deleted successfully!';
          this.error = null;
          this.loadTypes();
          
          // ✅ IMPROVED: Auto-dismiss success message after 3 seconds
          setTimeout(() => {
            this.success = null;
          }, 3000);
        },
        error: (error: any) => {
          console.error('Error deleting type:', error);
          
          // ✅ IMPROVED: Extract specific error message from backend
          let errorMessage = 'Failed to delete type. Please try again.';
          
          if (error?.error?.message) {
            // Backend sent a specific error message
            errorMessage = error.error.message;
          } else if (error?.status === 400) {
            // Bad request - likely dependency issue
            errorMessage = 'Cannot delete this product type as it is being used by existing products.';
          } else if (error?.status === 404) {
            // Type not found
            errorMessage = 'Product type not found. It may have already been deleted.';
            // Refresh the list in case it was deleted elsewhere
            this.loadTypes();
          } else if (error?.status === 500) {
            // Server error
            errorMessage = 'Server error occurred while deleting product type. Please contact support.';
          }
          
          this.error = errorMessage;
          this.success = null;
        }
      });
    }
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
