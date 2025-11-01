import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RunnerService } from '../../API-Services/runner.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-runner-milestone',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './runner-milestone.component.html',
  styleUrls: ['./runner-milestone.component.css']
})
export class RunnerMilestoneComponent implements OnInit {
  currentUser: any = null;
  runner: any;
  donations: any[] = [];
  totalDonations: number = 0;
  progress: number = 0;
  milestoneReached: boolean = false;
  isLoading: boolean = true;
  showDropdown: boolean = false;
  currentMilestone: number = 0; // Add milestone tracking

  // For circular progress bar
  radius = 65;
  circumference = 2 * Math.PI * this.radius;

  constructor(
    private route: ActivatedRoute,
    private runnerService: RunnerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load current user from sessionStorage
    this.currentUser = JSON.parse(sessionStorage.getItem('userData') || 'null');
    console.log('Current User:', this.currentUser);

    // Use currentUser.userId if available, otherwise get from route
    const userId = this.currentUser?.userId ?? Number(this.route.snapshot.paramMap.get('id'));
    
    if (!userId || isNaN(userId)) {
      console.error('Invalid runner ID');
      this.isLoading = false;
      this.router.navigate(['/home']);
      return;
    }

    // Ensure the user is a runner (roleId === 2)
    if (this.currentUser && this.currentUser.roleId !== 2) {
      console.error('User is not a runner');
      this.isLoading = false;
      this.router.navigate(['/home']);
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
        console.log('Runner data received:', data);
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
        
        console.log('Runner object:', this.runner);
        console.log('Target Amount:', this.runner?.targetAmount);
        console.log('Donations:', this.donations);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading runner:', err);
        this.isLoading = false;
        this.router.navigate(['/home']);
      }
    });
  }

  getImageUrl(path: string): string {
    if (!path?.trim()) {
      return 'assets/Images/default-avatar.png';
    }
    return `https://localhost:7158/${path}`;
  }

  handleImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.onerror = null; // Prevent infinite loop
    target.src = 'assets/Images/default-avatar.png';
  }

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

  isUserLoggedIn(): boolean {
    return !!this.currentUser;
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
  }

  openEditProfile(): void {
    this.showDropdown = false;
    this.router.navigate(['/edit-user-profile']);
  }

  getInitials(firstName?: string, surname?: string): string {
    if (!firstName) return 'U';
    const firstInitial = firstName.charAt(0).toUpperCase();
    const lastInitial = surname ? surname.charAt(0).toUpperCase() : '';
    return firstInitial + lastInitial;
  }

  goBack(): void {
    this.router.navigate(['/runner-page']);
  }

  logout(): void {
    sessionStorage.removeItem('userData');
    this.currentUser = null;
    this.showDropdown = false;
    this.router.navigate(['/home']);
  }

  // Navigation methods
  navigateToRunnerpage(): void {
    this.router.navigate(['/runner-page']);
  }

  navigateToAbout(): void {
    this.router.navigate(['/about']);
  }

  navigateYToHelp(): void {
    this.router.navigate(['/help-section']);
  }

  navigateToShop(): void {
    this.router.navigate(['/shop']);
  }

  navigateToSignIn(): void {
    this.router.navigate(['/signIn']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }

  navigateToRunnerMilestone(): void {
    this.router.navigate(['/runner-milestone']);
  }
}