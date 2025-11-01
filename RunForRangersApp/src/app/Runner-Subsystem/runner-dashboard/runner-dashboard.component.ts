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
import { RunnerListComponent } from '../runner-list/runner-list.component';

// Extended Runner interface to include UI-specific properties
export interface ExtendedRunner extends Runner {
  showMedical?: boolean;
}

@Component({
  selector: 'app-runner-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NavBarAdminComponent, RunnerListComponent],
  templateUrl: './runner-dashboard.component.html',
  styleUrl: './runner-dashboard.component.css'
})
export class RunnerDashboardComponent implements OnInit, OnDestroy {
  runners: ExtendedRunner[] = [];
  filteredRunners: ExtendedRunner[] = [];
  searchTerm: string = '';
  isLoading: boolean = false;
  currentUser: any = null;
  
  // UI State
  showNotifications: boolean = false;
  showUserDropdown: boolean = false;
  viewMode: 'grid' | 'list' = 'grid';
  
  // Sort and Filter
  sortBy: 'name' | 'progress' | 'nationality' | 'milestone' = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';
  filterBy: 'all' | 'active' | 'inactive' | 'milestone-reached' | 'milestone-pending' = 'all';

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
    this.loadCurrentUser();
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
      this.runners = results.map(runner => ({
        ...runner,
        showMedical: false
      })) as ExtendedRunner[];
      this.applySortAndFilter();
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', (event) => {
      if (!event.target || !(event.target as Element).closest('.notification-bell, .user-info')) {
        this.showNotifications = false;
        this.showUserDropdown = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
    this.routerSubscription?.unsubscribe();
  }

  private loadCurrentUser(): void {
    // Try to get current user from session storage or local storage
    const adminData = sessionStorage.getItem('adminData');
    const currentUserData = sessionStorage.getItem('currentUserLoggedIn');
    
    if (adminData) {
      this.currentUser = JSON.parse(adminData);
    } else if (currentUserData) {
      this.currentUser = JSON.parse(currentUserData);
    } else {
      // Fallback to a default admin user if no data is found
      this.currentUser = {
        firstName: 'Admin',
        surname: 'User',
        role: 'Administrator'
      };
    }
  }

  loadRunners(): void {
    this.isLoading = true; // Show spinner during initial load
    this.runnerService.getAllRunners().subscribe({
      next: (data) => {
        this.runners = data.map(runner => ({
          ...runner,
          showMedical: false // Initialize medical info toggle state
        })) as ExtendedRunner[];
        this.applySortAndFilter();
        this.isLoading = false; // Hide spinner on success
      },
      error: (err) => {
        console.error('Error loading runners:', err);
        this.isLoading = false; // Hide spinner on error
      }
    });
  }

  // Stats calculation methods
  getActiveRunners(): number {
    return this.runners.filter(runner => runner.progressPercentage > 0).length;
  }

  getMilestoneReachedCount(): number {
    return this.runners.filter(runner => runner.milestoneReached).length;
  }

  getAverageProgress(): number {
    if (this.runners.length === 0) return 0;
    const totalProgress = this.runners.reduce((sum, runner) => sum + (runner.progressPercentage || 0), 0);
    return Math.round(totalProgress / this.runners.length);
  }

  // UI Toggle methods
  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showUserDropdown = false;
  }

  toggleUserDropdown(): void {
    this.showUserDropdown = !this.showUserDropdown;
    this.showNotifications = false;
  }

  // View Mode
  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
  }

  // Sort and Filter functionality
  applySortAndFilter(): void {
    let filtered = [...this.runners];

    // Apply filters
    switch (this.filterBy) {
      case 'active':
        filtered = filtered.filter(runner => runner.progressPercentage > 0);
        break;
      case 'inactive':
        filtered = filtered.filter(runner => runner.progressPercentage === 0);
        break;
      case 'milestone-reached':
        filtered = filtered.filter(runner => runner.milestoneReached);
        break;
      case 'milestone-pending':
        filtered = filtered.filter(runner => !runner.milestoneReached);
        break;
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (this.sortBy) {
        case 'name':
          const nameA = `${a.user?.firstName} ${a.user?.surname}`.toLowerCase();
          const nameB = `${b.user?.firstName} ${b.user?.surname}`.toLowerCase();
          comparison = nameA.localeCompare(nameB);
          break;
        case 'progress':
          comparison = a.progressPercentage - b.progressPercentage;
          break;
        case 'nationality':
          comparison = a.nationality.localeCompare(b.nationality);
          break;
        case 'milestone':
          comparison = (a.milestoneReached ? 1 : 0) - (b.milestoneReached ? 1 : 0);
          break;
      }

      return this.sortOrder === 'asc' ? comparison : -comparison;
    });

    this.filteredRunners = filtered;
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.applySortAndFilter();
  }

  // Navigation and Profile Actions
  editProfile(): void {
    this.showUserDropdown = false;
    this.router.navigate(['/update-admin']);
  }

  viewSettings(): void {
    this.showUserDropdown = false;
    this.router.navigate(['/otp-configure']);
  }

  // Toggle medical information visibility
  toggleMedicalInfo(userId: number): void {
    const runner = this.runners.find(r => r.userId === userId);
    if (runner) {
      runner.showMedical = !runner.showMedical;
    }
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
          this.applySortAndFilter();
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
    sessionStorage.clear();
    this.router.navigate(['/home']);
  }
  
}
