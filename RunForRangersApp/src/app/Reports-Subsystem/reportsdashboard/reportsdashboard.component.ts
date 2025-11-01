import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';

@Component({
  selector: 'app-reportsdashboard',
  imports: [NavBarAdminComponent],
  templateUrl: './reportsdashboard.component.html',
  styleUrl: './reportsdashboard.component.css'
})
export class ReportsdashboardComponent {

  constructor(private router: Router) {}

  navigateToExpenditureReport(): void {
    this.router.navigate(['/expenditure-report']);
  }

  navigateToOrganisationDonationReport(): void {
    // TODO: Implement when ready
    alert('Organisation Donation Report - Coming Soon');
  }

  navigateToRunnerDonationReport(): void {
    // TODO: Implement when ready
    alert('Runner Donation Report - Coming Soon');
  }

  navigateToSalesReport(): void {
    // TODO: Implement when ready
    alert('Sales Report - Coming Soon');
  }

  navigateToProductOnHandReport(): void {
    // TODO: Implement when ready
    alert('Product on Hand Report - Coming Soon');
  }
}
