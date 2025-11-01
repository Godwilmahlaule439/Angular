import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Expenditure {
  id: number;
  reason: string;
  description: string;
  amount: number;
}

@Component({
  selector: 'app-expenditure-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './expenditure-home.component.html',
  styleUrls: ['./expenditure-home.component.css']
})
export class ExpenditureHomeComponent {
  expenditures: Expenditure[] = [
    {
      id: 1,
      reason: 'Office Supplies',
      description: 'Purchase of pens, paper, and printer ink for daily operations.',
      amount: 23667
    },
    {
      id: 2,
      reason: 'Utility Bill',
      description: 'Monthly payment for electricity and water services.',
      amount: 5799
    },
    {
      id: 3,
      reason: 'Software Subscription',
      description: 'Renewal of design and productivity tools.',
      amount: 2500
    },
    {
      id: 4,
      reason: 'Travel Reimbursement',
      description: 'Fuel and meal costs for staff attending an out-of-town event.',
      amount: 5000
    }
  ];

  editExpenditure(item: Expenditure): void {
    alert(`Edit Expenditure ID: ${item.id}`);
  }

  deleteExpenditure(id: number): void {
    const confirmDelete = confirm('Are you sure you want to delete this expenditure?');
    if (confirmDelete) {
      this.expenditures = this.expenditures
        .filter(exp => exp.id !== id)
        .map((exp, index) => ({
          ...exp,
          id: index + 1
        }));
    }
  }

  addNew(): void {
    alert('Add new expenditure functionality not implemented yet.');
  }
}
