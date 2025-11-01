import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, NavigationEnd,RouterEvent } from '@angular/router'; 
import { CommonModule } from '@angular/common';
import { Iemployee } from '../../Interfaces/iemployee';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, switchMap, tap, catchError, of } from 'rxjs';
import { filter } from 'rxjs/operators';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmDialogComponent } from '../../Employee-Subsystem/confirm-dialog/confirm-dialog.component';
import { EmployeeService } from '../../API-Services/employee.service';
import { HelpButtonComponent } from "../../Admin-Subsystem/help-button/help-button/help-button.component";

@Component({
  selector: 'app-employee-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavBarAdminComponent, HelpButtonComponent],
  templateUrl: './employee-dashboard.component.html',
  styleUrl: './employee-dashboard.component.css'
})
export class EmployeeDashboardComponent implements OnInit, OnDestroy {
  employees: Iemployee[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;

  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  constructor(
    private http: HttpClient,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.loadEmployees();

    
//     this.routerSubscription = this.router.events.pipe(
//   filter((event): event is NavigationEnd => event instanceof NavigationEnd)
// ).subscribe(() => {
//   this.loadEmployees();
// });


    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400),
      tap(() => this.isLoading = true),
      switchMap(term => {
        const trimmed = term.trim();
        if (trimmed === '') {
          return this.employeeService.getAll();
        } else {
          return this.employeeService.search(trimmed);
        }
      }),
      tap(() => this.isLoading = false),
      catchError(err => {
        console.error('Search failed:', err);
        this.isLoading = false;
        return of([]);
      })
    ).subscribe(results => {
      this.employees = results;
    });
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.employeeService.getAll().subscribe({
      next: (data) => {
        this.employees = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading employees:', err);
        this.isLoading = false;
      }
    });
  }

  editEmployee(employeeId: number): void {
    this.router.navigate(['employees/edit', employeeId]);
  }

  deleteEmployee(employeeId: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: {
        title: 'Confirm Deletion',
        message: 'Are you sure you want to delete this employee?'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.isLoading = true;
      this.employeeService.delete(employeeId).subscribe({
        next: () => {
          this.employees = this.employees.filter(e => e.employeeId !== employeeId);
          this.snackBar.open('✅ Employee deleted successfully', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Delete failed:', err);
          this.snackBar.open('❌ Failed to delete employee', 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
          this.loadEmployees();
        }
      });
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

  handleImageError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (target) {
      target.onerror = null; // Prevent infinite loop
      target.src = 'assets/Images/default-avatar.png';
    }
  }


  onSearchInput(term: string): void {
    this.searchSubject.next(term);
  }

  clearSearch(): void {
  this.searchTerm = '';
  this.searchSubject.next('');
}

  // Navigation methods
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
