import { Component, OnInit, OnDestroy } from '@angular/core';
import { RunnerService, Runner } from '../../API-Services/runner.service';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, Subscription, of } from 'rxjs';
import { debounceTime, switchMap, tap, catchError, filter } from 'rxjs/operators';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ConfirmDialogComponent } from '../../Employee-Subsystem/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-runner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavBarAdminComponent],
  templateUrl: './runner-dashboard.component.html',
  styleUrl: './runner-dashboard.component.css'
})
export class RunnerDashboardComponent implements OnInit, OnDestroy {
  runners: Runner[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;

  private searchSubject = new Subject<string>();
  private searchSubscription!: Subscription;
  private routerSubscription!: Subscription;

  constructor(
    private runnerService: RunnerService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadRunners();

    // Reload runners every time the route is visited
    this.routerSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadRunners();
    });

    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(400),
      tap(() => this.isLoading = true), // Show spinner during search
      switchMap(term => {
        const trimmed = term.trim();
        if (trimmed === '') {
          return this.runnerService.getAllRunners();
        } else {
          return this.runnerService.search(trimmed);
        }
      }),
      tap(() => this.isLoading = false), // Hide spinner after search
      catchError(err => {
        console.error('Search failed:', err);
        this.isLoading = false; // Hide spinner on error
        return of([]);
      })
    ).subscribe(results => {
      this.runners = results;
    });
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
    this.routerSubscription?.unsubscribe();
  }

  loadRunners(): void {
    this.isLoading = true; // Show spinner during initial load
    this.runnerService.getAllRunners().subscribe({
      next: (data) => {
        this.runners = data;
        this.isLoading = false; // Hide spinner on success
      },
      error: (err) => {
        console.error('Error loading runners:', err);
        this.isLoading = false; // Hide spinner on error
      }
    });
  }

  viewRunner(userId: number): void {
  this.router.navigate(['/runners/view', userId]);
}

  deleteRunner(userId: number): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: {
        title: 'Confirm Deletion',
        message: 'Are you sure you want to delete this runner?'
      }
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (!confirmed) return;

      this.isLoading = true; // Show spinner during deletion
      this.runnerService.deleteRunner(userId).subscribe({
        next: () => {
          this.runners = this.runners.filter(r => r.userId !== userId);
          this.snackBar.open('✅ Runner deleted successfully', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.isLoading = false; // Hide spinner on success
        },
        error: (err) => {
          console.error('Delete failed:', err);
          this.snackBar.open('❌ Failed to delete runner', 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
          this.isLoading = false; // Hide spinner on error
          this.loadRunners(); // Refresh data
        }
      });
    });
  }

  
  getImageUrl(path: string): string {
    if (!path?.trim()) {
      return 'assets/Images/default-avatar.png'; // Ensure this file exists
    }
    return `https://localhost:7158/${path}`;
  }

  handleImageError(event: Event): void {
    if (event.target) {
      const target = event.target as HTMLImageElement;
      target.onerror = null; // Prevent infinite loop
      target.src = 'assets/Images/default-avatar.png'; // Ensure this file exists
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
  navigateToDonation() { this.router.navigate(['/donations']); }
  navigateToInventory() { this.router.navigate(['/inventory']); }
  navigateToUpdateMilestone() {this.router.navigate(['/milestone/update']);}

  logout() {
    localStorage.removeItem('currentUserLoggedIn');
    this.router.navigate(['/home']);
  }
  
}
