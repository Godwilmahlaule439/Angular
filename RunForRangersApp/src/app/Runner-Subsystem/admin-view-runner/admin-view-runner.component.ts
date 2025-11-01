import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RunnerService } from '../../API-Services/runner.service';
import { UserService } from '../../API-Services/user.service';
import { CommonModule } from '@angular/common';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';

@Component({
  selector: 'app-admin-view-runner',
  standalone: true,
  imports: [CommonModule, NavBarAdminComponent],
  templateUrl: './admin-view-runner.component.html',
  styleUrls: ['./admin-view-runner.component.css']
})
export class AdminViewRunnerComponent implements OnInit {
  runner: any;
  donations: any[] = [];
  totalDonations: number = 0;
  progress: number = 0;
  milestoneReached: boolean = false;
  isLoading: boolean = true;
  currentMilestone: number = 0; // Add milestone tracking

  // For circular progress bar
  radius = 65;
  circumference = 2 * Math.PI * this.radius;

  // Current user info
  currentUser: any = null;

  constructor(
    private route: ActivatedRoute,
    private runnerService: RunnerService,
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
    
    const userId = Number(this.route.snapshot.paramMap.get('id'));
    if (!userId) {
      console.error('Invalid runner ID in route');
      this.isLoading = false;
      return;
    }

    // First, get the current milestone which might be used as target
    this.runnerService.getCurrentMilestone().subscribe({
      next: (milestone) => {
        this.currentMilestone = milestone?.milestoneAmount || milestone?.amount || 0;
        console.log('Current milestone:', this.currentMilestone);
      },
      error: (err) => {
        console.error('Error loading milestone:', err);
        this.currentMilestone = 0; // Default value
      }
    });

    this.runnerService.getRunnerWithDonations(userId).subscribe({
      next: (data) => {
        console.log('Runner data received:', data); // Debug log
        this.runner = data.runner;
        this.donations = data.donations || [];
        this.totalDonations = data.totalDonations || 0;
        this.progress = data.progressPercentage || 0;
        this.milestoneReached = data.milestoneReached || false;
        
        // Ensure targetAmount is available - try multiple possible properties
        if (!this.runner.targetAmount) {
          this.runner.targetAmount = data.targetAmount || 
                                   data.target || 
                                   this.currentMilestone || 
                                   this.runner.target ||
                                   10000; // Default fallback
        }
        
        console.log('Runner object:', this.runner); // Debug log
        console.log('Target Amount:', this.runner?.targetAmount); // Debug log
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading runner:', err);
        this.isLoading = false;
      }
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
  // Calculate offset for circular progress bar
  get progressOffset(): number {
    return this.circumference - (this.progress / 100) * this.circumference;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Unknown date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  trackByDonationId(index: number, donation: any): number {
    return donation.donationID || donation.id || index;
  }

  loadCurrentUser(): void {
    // Get admin data from session storage with null check - same approach as nav-bar-admin
    const adminDataString = sessionStorage.getItem('adminData');
    this.currentUser = adminDataString ? JSON.parse(adminDataString) : {
      firstName: 'Admin',
      surname: 'User',
      role: 'Administrator'
    };
    
    console.log('Loaded admin data:', this.currentUser);
  }

  getCurrentUserName(): string {
    if (this.currentUser) {
      return `${this.currentUser.firstName || ''} ${this.currentUser.surname || ''}`.trim();
    }
    return 'Administrator';
  }

  getCurrentUserRole(): string {
    if (this.currentUser) {
      return this.currentUser.role || 'Administrator';
    }
    return 'Administrator';
  }

  getCurrentUserInitials(): string {
    if (this.currentUser) {
      const firstName = this.currentUser.firstName || '';
      const surname = this.currentUser.surname || '';
      return `${firstName.charAt(0)}${surname.charAt(0)}`.toUpperCase();
    }
    return 'AD';
  }

  goBack() {
    this.router.navigate(['/runners']);
  }
}
