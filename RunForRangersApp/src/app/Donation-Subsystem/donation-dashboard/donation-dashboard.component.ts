import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DonationService, Donation } from '../../API-Services/donation.service';
import { RouterLink } from '@angular/router';
import { NavBarAdminComponent } from "../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component";
import { HelpButtonComponent } from "../../Admin-Subsystem/help-button/help-button/help-button.component";
import { UserService } from '../../API-Services/user.service';

@Component({
  selector: 'app-donation-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, NavBarAdminComponent, HelpButtonComponent, FormsModule],
  templateUrl: './donation-dashboard.component.html',
  styleUrls: ['./donation-dashboard.component.css']
})
export class DonationDashboardComponent implements OnInit {
  showUserDropdown: boolean = false;
  currentUser: any = {};
  searchTerm: string = '';
  donations: Donation[] = [];
  filteredDonations: Donation[] = [];
  currentFilter: string = 'all';
  searchQuery: string = '';
  adminNames: Map<number, string> = new Map();

  constructor(
    private donationService: DonationService, 
    private router: Router,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadDonations();
    this.loadCurrentUser();
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (event) => {
      if (!event.target || !(event.target as Element).closest('.user-info')) {
        this.showUserDropdown = false;
      }
    });
  }

  private loadCurrentUser(): void {
    // Get current user from session storage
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

  getCurrentUserName(): string {
    if (this.currentUser?.firstName && this.currentUser?.surname) {
      return `${this.currentUser.firstName} ${this.currentUser.surname}`;
    }
    return this.currentUser?.name || 'Admin User';
  }

  getCurrentUserRole(): string {
    return this.currentUser?.role || 'Administrator';
  }

  getCurrentUserInitials(): string {
    const name = this.getCurrentUserName();
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  toggleUserDropdown(): void {
    this.showUserDropdown = !this.showUserDropdown;
  }

  editProfile(): void {
    this.showUserDropdown = false;
    this.router.navigate(['/update-admin']);
  }

  viewSettings(): void {
    this.showUserDropdown = false;
    this.router.navigate(['/otp-configure']);
  }

  logout(): void {
    localStorage.removeItem('currentUserLoggedIn');
    sessionStorage.clear();
    this.router.navigate(['/home']);
  }

  loadDonations(): void {
    this.donationService.getAllDonations().subscribe({
      next: (donations: Donation[]) => {
        this.donations = donations;
        this.loadAdminNames();
        this.applyFiltersAndSearch();
      },
      error: (error) => {
        console.error('Error loading donations:', error);
        alert('Failed to load donations.');
      }
    });
  }

  loadAdminNames(): void {
    this.userService.GetAllAdmins().subscribe({
      next: (admins: any[]) => {
        admins.forEach(admin => {
          const name = `${admin.firstName} ${admin.surname}`;
          this.adminNames.set(admin.userId, name);
        });
        this.applyFiltersAndSearch(); // Refresh the display
      },
      error: (error) => {
        console.error('Error loading admin names:', error);
      }
    });
  }

  getAdminName(adminId: number): string {
    return this.adminNames.get(adminId) || `Admin ${adminId}`;
  }

  filterDonations(filterType: string): void {
    this.currentFilter = filterType.toLowerCase();
    this.applyFiltersAndSearch();
  }

  searchDonations(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.applyFiltersAndSearch();
  }

  private applyFiltersAndSearch(): void {
    let result = [...this.donations];

    // Apply type filter
    if (this.currentFilter !== 'all') {
      result = result.filter(donation => donation.type.toLowerCase() === this.currentFilter);
    }

    // Apply search filter if query exists
    if (this.searchQuery) {
      result = result.filter(donation =>
        (donation.donorName?.toLowerCase().includes(this.searchQuery) || // Changed from user properties
        donation.donationID.toString().includes(this.searchQuery))
      );
    }

    this.filteredDonations = result;
  }

  editDonation(donationId: number): void {
    this.router.navigate(['/edit-donation', donationId]);
  }
 //Fix here if something goes wrong
 ownerId: any = JSON.parse(sessionStorage.getItem('adminData')!)


  deleteDonation(donationId: number): void {
    if (confirm('Are you sure you want to delete this donation?')) {
     this.donationService.deleteDonation(donationId, this.ownerId.userId).subscribe({
        next: () => {
          this.loadDonations();
          alert('Donation deleted successfully');
           console.log(this.ownerId.userId);
        },
        error: () => {
          alert('Failed to delete donation');
        }
      });
    }
  }

  navigateToUpload() {
  this.router.navigate(['/file-upload']);
}

  logDonation(): void {
    this.router.navigate(['/log-donation']);
  }
}
