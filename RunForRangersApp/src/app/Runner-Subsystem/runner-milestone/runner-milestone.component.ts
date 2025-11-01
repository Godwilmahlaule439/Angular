import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RunnerService } from '../../API-Services/runner.service';
import { DonationService, CreateDonationDto, RunnerSelfDonationDto } from '../../API-Services/donation.service';
import { UserDataService } from '../../API-Services/user-data.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NavBarDefaultComponent } from "../../nav-bar-default/nav-bar-default.component";
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-runner-milestone',
  standalone: true,
  imports: [CommonModule, FormsModule, NavBarDefaultComponent],
  templateUrl: './runner-milestone.component.html',
  styleUrls: ['./runner-milestone.component.css']
})
export class RunnerMilestoneComponent implements OnInit, OnDestroy {
  currentUser: any = null;
  runner: any;
  donations: any[] = [];
  totalDonations: number = 0;
  progress: number = 0;
  progressPercentage: number = 0;
  milestoneReached: boolean = false;
  isLoading: boolean = true;
  showDropdown: boolean = false;
  currentMilestone: number = 0; // Add milestone tracking
  private userDataSubscription: Subscription | null = null;

  // Donation form properties
  donationAmount: number = 0;
  donationMessage: string = '';
  isDonating: boolean = false;

  // For circular progress bar
  radius = 65;
  circumference = 2 * Math.PI * this.radius;

  constructor(
    private route: ActivatedRoute,
    private runnerService: RunnerService,
    private donationService: DonationService,
    private userDataService: UserDataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Load current user from sessionStorage
    this.currentUser = JSON.parse(sessionStorage.getItem('userData') || 'null');
    console.log('Current User:', this.currentUser);

    // Subscribe to user data updates
    this.userDataSubscription = this.userDataService.userDataUpdated$.subscribe((userData: any) => {
      console.log('Runner Milestone: Received user data update', userData);
      this.currentUser = userData;
      
      // Update runner user data if it exists
      if (this.runner && this.runner.user) {
        this.runner.user.firstName = userData.firstName;
        this.runner.user.surname = userData.surname;
        this.runner.user.cellphone = userData.cellphone;
        this.runner.user.email = userData.email;
      }
    });

    // Use currentUser.userId if available, otherwise get from route
    const userId = this.currentUser?.userId ?? Number(this.route.snapshot.paramMap.get('id'));
    
    if (!userId || isNaN(userId)) {
      console.error('Invalid runner ID:', userId);
      this.isLoading = false;
      alert('No valid user ID found. Please log in again.');
      this.router.navigate(['/sign-in']);
      return;
    }

    // More flexible role checking - allow if no role or if role is 2
    if (this.currentUser && this.currentUser.roleId && this.currentUser.roleId !== 2) {
      console.error('User is not a runner. Role ID:', this.currentUser.roleId);
      this.isLoading = false;
      alert('Access denied. This page is only available for runners.');
      this.router.navigate(['/home']);
      return;
    }

    console.log('Loading runner data for user ID:', userId);
    this.loadRunnerData(userId);
  }

  ngOnDestroy(): void {
    if (this.userDataSubscription) {
      this.userDataSubscription.unsubscribe();
    }
  }

  loadRunnerData(userId: number): void {
    console.log('Starting to load runner data for userId:', userId);
    this.isLoading = true;
    
    // First, get the current milestone which might be used as target
    this.runnerService.getCurrentMilestone().subscribe({
      next: (milestone) => {
        this.currentMilestone = milestone?.milestoneAmount || milestone?.amount || 0;
        console.log('Current milestone loaded successfully:', this.currentMilestone);
      },
      error: (err) => {
        console.error('Error loading milestone (non-critical):', err);
        this.currentMilestone = 10000; // Default fallback value
        console.log('Using default milestone value:', this.currentMilestone);
      }
    });

    console.log('Attempting to load runner data with donations...');
    this.runnerService.getRunnerWithDonations(userId).subscribe({
      next: (data) => {
        console.log('✅ Runner data with donations loaded successfully:', data);
        this.runner = data.runner;
        this.donations = data.donations || [];
        this.totalDonations = data.totalDonations || 0;
        this.progress = data.progressPercentage || 0;
        this.progressPercentage = this.progress;
        this.milestoneReached = data.milestoneReached || false;
        
        // Ensure targetAmount is available - try multiple possible properties
        if (!this.runner.targetAmount) {
          this.runner.targetAmount = data.targetAmount || 
                                   data.target || 
                                   this.currentMilestone || 
                                   this.runner.target ||
                                   10000; // Default fallback
        }
        
        console.log('✅ Final runner object processed:', this.runner);
        console.log('✅ Target Amount set to:', this.runner?.targetAmount);
        console.log('✅ Total donations:', this.totalDonations);
        console.log('✅ Progress percentage:', this.progressPercentage);
        console.log('✅ Donations array:', this.donations);
        
        // Debug donation structure
        if (this.donations && this.donations.length > 0) {
          console.log('📋 First donation structure:', this.donations[0]);
          console.log('📋 Available donation fields:', Object.keys(this.donations[0]));
        }
        
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading runner data:', err);
        
        // Instead of redirecting immediately, try to create a fallback runner object
        console.log('Creating fallback runner data...');
        
        this.runner = {
          userId: this.currentUser?.userId,
          user: {
            firstName: this.currentUser?.firstName || 'Unknown',
            surname: this.currentUser?.surname || 'Runner',
            email: this.currentUser?.email || '',
            cellphone: this.currentUser?.cellphone || ''
          },
          nationality: 'Not specified',
          countryOfResidence: 'Not specified',
          shoeSize: 'Not specified',
          clothingSize: 'Not specified',
          allergies: 'None reported',
          medicalHistory: 'None reported',
          runnerImage: '',
          targetAmount: this.currentMilestone || 10000
        };
        
        this.donations = [];
        this.totalDonations = 0;
        this.progress = 0;
        this.progressPercentage = 0;
        this.milestoneReached = false;
        
        this.isLoading = false;
        
        // Show a message but don't redirect
        console.warn('Using fallback data due to API error. Some features may be limited.');
      }
    });
  }

  // Donation form methods
  setQuickAmount(amount: number): void {
    this.donationAmount = amount;
  }

  async submitSelfDonation(): Promise<void> {
    if (!this.donationAmount || this.donationAmount <= 0) {
      alert('Please enter a valid donation amount');
      return;
    }

    if (!this.runner?.userId) {
      console.error('Runner data missing:', this.runner);
      alert('Runner information not found. Please try refreshing the page.');
      return;
    }

    if (!this.currentUser?.userId) {
      console.error('Current user data missing:', this.currentUser);
      alert('User session not found. Please log in again.');
      return;
    }

    console.log('Submitting donation with data:', {
      runner: this.runner,
      currentUser: this.currentUser,
      amount: this.donationAmount
    });

    this.isDonating = true;

    try {
      const selfDonationData: RunnerSelfDonationDto = {
        amount: this.donationAmount,
        donorName: `${this.currentUser?.firstName} ${this.currentUser?.lastName}` || 'Anonymous',
        userId: this.runner.userId
      };

      console.log('Sending self-donation data:', selfDonationData);
      
      try {
        // First try with the standard fallback method (admin ID 1)
        await this.donationService.createRunnerSelfDonationWithFallback(selfDonationData).toPromise();
      } catch (firstError: any) {
        console.log('First attempt with admin ID 1 failed, trying multiple admin IDs:', firstError);
        // If admin ID 1 doesn't work, try multiple admin IDs
        if (firstError.error?.message?.includes('LoggedByAdminId') || 
            firstError.error?.includes('role ID')) {
          await this.donationService.createRunnerSelfDonationMultipleAttempts(selfDonationData).toPromise();
        } else {
          throw firstError; // Re-throw if it's a different error
        }
      }
      
      // Reset form
      this.donationAmount = 0;
      this.donationMessage = '';
      
      // Reload data
      this.loadRunnerData(this.currentUser.userId);
      
      alert('Thank you for supporting your own cause! This contribution will help inspire others to donate.');
      
    } catch (error: any) {
      console.error('Error submitting donation:', error);
      let errorMessage = 'Failed to process donation. Please try again.';
      
      if (error.error?.errors) {
        // Handle validation errors
        const errors = Object.values(error.error.errors).flat();
        errorMessage += ' ' + errors.join(' ');
      } else if (error.error?.error) {
        errorMessage += ' ' + error.error.error;
      } else if (error.message) {
        errorMessage += ' ' + error.message;
      }
      
      alert(errorMessage);
    } finally {
      this.isDonating = false;
    }
  }

  // Helper methods
  getDonorInitials(donorName: string): string {
    if (!donorName) return 'A';
    const names = donorName.split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return donorName[0].toUpperCase();
  }

  getImageUrl(path: string): string {
    // Priority 1: Check current user profile image from session storage
    if (this.currentUser?.profileImageBase64) {
      // If it already has data URL prefix, return as is
      if (this.currentUser.profileImageBase64.startsWith('data:image/')) {
        return this.currentUser.profileImageBase64;
      }
      // If it's just base64, add prefix
      return `data:image/jpeg;base64,${this.currentUser.profileImageBase64}`;
    }
    
    // Priority 2: Check other user profile image fields
    if (this.currentUser?.profileImageData) {
      if (this.currentUser.profileImageData.startsWith('data:image/')) {
        return this.currentUser.profileImageData;
      }
      return `data:image/jpeg;base64,${this.currentUser.profileImageData}`;
    }
    
    if (this.currentUser?.profileImage) {
      if (this.currentUser.profileImage.startsWith('data:image/')) {
        return this.currentUser.profileImage;
      }
      return `data:image/jpeg;base64,${this.currentUser.profileImage}`;
    }
    
    // Priority 3: Check runner-specific image fields (for runners)
    if (this.currentUser?.roleId === 2) {
      const runnerImageFields = [
        this.currentUser?.runnerImage,
        this.currentUser?.RunnerImage,
        this.currentUser?.runnerImageBase64,
        this.currentUser?.RunnerImageBase64
      ];
      
      for (const imageField of runnerImageFields) {
        if (imageField && imageField !== 'null' && imageField !== '') {
          if (imageField.startsWith('data:image/')) {
            return imageField;
          }
          return `data:image/jpeg;base64,${imageField}`;
        }
      }
    }
    
    // Priority 4: Use the original path parameter (fallback)
    if (path && path.trim() && path !== 'null') {
      // If it's already a data URL, return as is
      if (path.startsWith('data:image/')) {
        return path;
      }
      // If it's a server path, construct URL
      return `https://localhost:7158/${path}`;
    }
    
    // Fallback to default avatar
    return 'assets/Images/default-avatar.png';
  }

  hasProfileImage(): boolean {
    // Check current user profile image fields from session storage
    if (this.currentUser?.profileImageBase64 && 
        this.currentUser.profileImageBase64 !== 'null' && 
        this.currentUser.profileImageBase64 !== '') {
      return true;
    }
    
    if (this.currentUser?.profileImageData && 
        this.currentUser.profileImageData !== 'null' && 
        this.currentUser.profileImageData !== '') {
      return true;
    }
    
    if (this.currentUser?.profileImage && 
        this.currentUser.profileImage !== 'null' && 
        this.currentUser.profileImage !== '') {
      return true;
    }
    
    // Check runner-specific image fields for runners
    if (this.currentUser?.roleId === 2) {
      const runnerImageFields = [
        this.currentUser?.runnerImage,
        this.currentUser?.RunnerImage,
        this.currentUser?.runnerImageBase64,
        this.currentUser?.RunnerImageBase64
      ];
      
      for (const imageField of runnerImageFields) {
        if (imageField && imageField !== 'null' && imageField !== '') {
          return true;
        }
      }
    }
    
    // Check the original runner image path
    if (this.runner?.runnerImage && 
        this.runner.runnerImage !== 'null' && 
        this.runner.runnerImage !== '') {
      return true;
    }
    
    return false;
  }

  handleImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.onerror = null; // Prevent infinite loop
    target.style.display = 'none'; // Hide the broken image, show avatar instead
  }

  get progressOffset(): number {
    return this.circumference - (this.progress / 100) * this.circumference;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Unknown date';
    
    try {
      const date = new Date(dateString);
      
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      
      return date.toLocaleDateString('en-ZA', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.error('Error formatting date:', dateString, error);
      return 'Date format error';
    }
  }

  // Improved method to get the donation date from multiple possible fields
  getDonationDate(donation: any): string {
    const possibleDateFields = [
      donation.donationDate,
      donation.createdAt,
      donation.dateCreated,
      donation.date,
      donation.timestamp
    ];
    
    for (const dateField of possibleDateFields) {
      if (dateField) {
        console.log('Found date field:', dateField);
        return this.formatDate(dateField);
      }
    }
    
    console.warn('No valid date field found in donation:', donation);
    return 'Date not available';
  }

  // Improved method to get donor name with fallback handling
  getDonorName(donation: any): string {
    console.log('Processing donor name for donation:', donation);
    
    // Try different possible name fields
    if (donation.donorName && donation.donorName !== 'undefined' && donation.donorName.trim() !== '') {
      // Clean up the donor name - remove any "undefined" parts
      const cleanName = donation.donorName.replace(/\bundefined\b/g, '').replace(/\s+/g, ' ').trim();
      if (cleanName && cleanName !== 'undefined') {
        console.log('Using cleaned donorName:', cleanName);
        return cleanName;
      }
    }
    
    // Try to construct name from separate fields
    if (donation.donorFirstName || donation.donorLastName) {
      const firstName = donation.donorFirstName || '';
      const lastName = donation.donorLastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      console.log('Constructed name from separate fields:', fullName);
      return fullName || 'Anonymous Donor';
    }
    
    // Try user-related fields
    if (donation.user) {
      const firstName = donation.user.firstName || '';
      const lastName = donation.user.surname || donation.user.lastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      console.log('Using user fields:', fullName);
      return fullName || 'Anonymous Donor';
    }
    
    // Try to extract first and last name from donorName if it contains spaces
    if (donation.donorName && typeof donation.donorName === 'string') {
      const parts = donation.donorName.split(' ').filter((part: string) => part && part !== 'undefined');
      if (parts.length > 0) {
        const cleanName = parts.join(' ');
        console.log('Extracted clean name:', cleanName);
        return cleanName;
      }
    }
    
    console.log('No valid name found, using Anonymous Donor');
    return 'Anonymous Donor';
  }

  trackByDonationId(index: number, donation: any): number {
    return donation.donationID || donation.id || index;
  }

  // Utility methods for template
  getProgressColor(): string {
    if (this.progressPercentage >= 100) return '#10b981'; // green
    if (this.progressPercentage >= 50) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  }

  getCompletionStatus(): string {
    if (this.progressPercentage >= 100) return 'Goal Achieved! 🎉';
    if (this.progressPercentage >= 75) return 'Almost There! 💪';
    if (this.progressPercentage >= 50) return 'Halfway Mark! 🏃‍♂️';
    if (this.progressPercentage >= 25) return 'Good Progress! 👍';
    return 'Just Getting Started! 🌟';
  }

  isUserLoggedIn(): boolean {
    return !!this.currentUser;
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
  }

  openEditProfile(): void {
    this.showDropdown = false;
    this.router.navigate(['/edit-runner-profile']);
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