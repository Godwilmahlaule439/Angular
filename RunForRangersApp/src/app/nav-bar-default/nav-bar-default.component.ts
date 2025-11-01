import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nav-bar-default',
  imports: [CommonModule, FormsModule],
  templateUrl: './nav-bar-default.component.html',
  styleUrl: './nav-bar-default.component.css'
})
export class NavBarDefaultComponent {

  constructor(private router: Router) { }

  currentUser: any = null;
  userIsLoggedIn: boolean = false;
  userService: any;

  // Dropdown state - this controls the hover dropdown visibility
  showDropdown = false;
  private hideDropdownTimeout: any;

  ngOnInit(): void {
    this.currentUser = JSON.parse(sessionStorage.getItem('userData') || 'null');
    console.log("Current User:", this.currentUser);
  }

  isUserLoggedIn(): boolean {
    if (this.currentUser != null)
      return true;
    else
      return false;
  }

  // Dropdown Methods
  showUserDropdown(): void {
    // Clear any existing timeout
    if (this.hideDropdownTimeout) {
      clearTimeout(this.hideDropdownTimeout);
      this.hideDropdownTimeout = null;
    }
    this.showDropdown = true;
  }

  hideUserDropdown(): void {
    // Add 1 second delay before hiding dropdown
    this.hideDropdownTimeout = setTimeout(() => {
      this.showDropdown = false;
    }, 1000);
  }



  logout(): void {
    sessionStorage.removeItem('userData');
    this.currentUser = null;
    this.userIsLoggedIn = false;
    this.showDropdown = false;
    this.router.navigate(['/home']);
  }

  // Utility Methods
  getInitials(firstName: string, lastName?: string): string {
    if (!firstName) return 'U';
    const firstInitial = firstName.charAt(0).toUpperCase();
    const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
    return firstInitial + lastInitial;
  }

  getProfileImageSrc(): string | null {
    if (!this.currentUser) return null;
    
    // Check if profileImageBase64 exists and has data
    const base64Data = this.currentUser.profileImageBase64 || this.currentUser.profileImageData;
    
    if (!base64Data || base64Data === 'null') return null;
    
    // If the base64 string already has data URL prefix, return as is
    if (base64Data.startsWith('data:image/')) {
      return base64Data;
    }
    
    // If it's just the base64 string without prefix, add the data URL prefix
    // Assuming it's a JPEG image - you can modify this based on your image type
    return `data:image/jpeg;base64,${base64Data}`;
  }

  // Navigation Methods

  // Profile and Authentication Methods
  openEditProfile(): void {
    this.showDropdown = false;
    this.router.navigate(['/edit-user-profile']);
  }


  navigateToRunnerMilestone() {
    this.router.navigate(['/runner-milestone']);
  }

  navigateYToHelp() {
    this.router.navigate(['/help-section']);
  }

  navigateTHome() {
    this.router.navigate(['/home']);
  }

  navigateToSignIn() {
    this.router.navigate(['/signIn']);
  }

  navigateToRegister() {
    this.router.navigate(['/register']);
  }

  navigateToAbout() {
    this.router.navigate(['/about']);
  }

  navigateToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  navigateToShop() {
    this.router.navigate(['/shop']);
  }

navigateToEvents() {
  this.router.navigate(['/events-page']);
}


  navigateToRegisterToRun() {
    this.router.navigate(['runners/register']);
  }
}