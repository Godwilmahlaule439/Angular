import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { FormControl, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogActions } from '@angular/material/dialog';
import { MatDialogContent } from '@angular/material/dialog';
import { ProductService } from '../../API-Services/product.service';
import { IproductCategory } from '../../Interfaces/iproduct';

@Component({
  selector: 'app-create-category',
  imports: [ReactiveFormsModule,MatDialogActions,
    MatDialogContent,
  ],
  templateUrl: './create-category.component.html',
  styleUrl: './create-category.component.css'
})
export class CreateCategoryComponent {
  categoryName = new FormControl('', [Validators.required]);
  description = new FormControl('');
  isSaving: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<CreateCategoryComponent>,
    private productService: ProductService
  ) {}

  onSave(): void {
    if (this.categoryName.valid) {
      this.isSaving = true;
      
      const newCategory: IproductCategory = {
        productCategoryId: 0,
        categoryName: this.categoryName.value || '',
        categoryDescription: this.description.value || '',
        isActive: true
      };

      this.productService.AddProductCategory(newCategory).subscribe({
        next: (response: any) => {
          console.log('Category created successfully:', response);
          this.dialogRef.close(response);
        },
        error: (error: any) => {
          console.error('Error creating category:', error);
          // Show error message to user
        },
        complete: () => {
          this.isSaving = false;
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

}
