import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-expenditure',
  standalone: true,
  templateUrl: './edit-expenditure.component.html',
  styleUrls: ['./edit-expenditure.component.css'],
  imports: [FormsModule]
})
export class EditExpenditureComponent implements OnInit {
  expenditureForm: FormGroup;
  expenditureId: number;
  adminName: string = 'Harry Bailey'; // Replace with dynamic user if needed

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
  ) {
    this.expenditureForm = this.fb.group({
      reason: ['', Validators.required],
      description: ['', Validators.required],
      amount: ['', [Validators.required, Validators.pattern("^[0-9]*\\.?[0-9]+$")]]
    });

    this.expenditureId = 0;
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.expenditureId = parseInt(idParam, 10);
      // Since there is no service, you can load dummy data or skip loading
      this.loadDummyExpenditure(this.expenditureId);
    }
  }

  // Optional dummy loader - replace or remove as needed
  loadDummyExpenditure(id: number): void {
    // Example dummy data; replace or remove
    const dummyData = {
      reason: 'Sample Reason',
      description: 'Sample description for expenditure.',
      amount: 123.45
    };

    this.expenditureForm.patchValue(dummyData);
  }

  onSave(): void {
    if (this.expenditureForm.valid) {
      const updatedExpenditure = {
        id: this.expenditureId,
        admin: this.adminName,
        reason: this.expenditureForm.value.reason,
        description: this.expenditureForm.value.description,
        amount: parseFloat(this.expenditureForm.value.amount)
      };

      // Without service, handle saving here or via parent component
      console.log('Saving expenditure:', updatedExpenditure);

      alert('Expenditure updated successfully!');
      this.router.navigate(['/expenditures']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/expenditures']);
  }

  onSubmit() {
    this.onSave();
  }
}
