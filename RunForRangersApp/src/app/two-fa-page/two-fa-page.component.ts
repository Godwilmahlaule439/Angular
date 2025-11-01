import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../API-Services/user.service';
import { Router } from '@angular/router';
import { NavBarDefaultComponent } from '../nav-bar-default/nav-bar-default.component';
import { FormsModule } from '@angular/forms'; // Add this import
import { setEngine } from 'crypto';
import { NavBarAdminComponent } from '../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';

@Component({
  selector: 'app-two-fa-page',
  imports: [CommonModule,  FormsModule], // Add FormsModule here
  templateUrl: './two-fa-page.component.html',
  styleUrl: './two-fa-page.component.css'
})
export class TwoFAPageComponent implements OnInit {

  email: string = '';
  showCodeInput: boolean = false;
  code: string[] = ['', '', '', '', ''];
  userId: number = 0; // Add userId property
  isLoading: boolean = false; // Add loading state

  constructor(private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.code = ['', '', '', '', ''];
    
    // Get user data and extract email and userId
    const userData = sessionStorage.getItem('userData');
    const adminData = sessionStorage.getItem('adminData');
    
    if (userData) {
      const user = JSON.parse(userData);
      this.email = user.email || '';
      this.userId = user.userId || 0;
    } else if (adminData) {
      const admin = JSON.parse(adminData);
      this.email = admin.email || '';
      this.userId = admin.userId || 0;
    }
    
    console.log('Initialized with email:', this.email, 'userId:', this.userId);
  }

  onCodeInput(event: any, index: number) {
    const value = event.target.value;

    // Only allow digits
    if (!/^\d*$/.test(value)) {
      event.target.value = '';
      this.code[index] = '';
      return;
    }

    this.code[index] = value;

    // Move to next input if current field has value and it's not the last field
    if (value && index < 4) {
      const nextInput = document.querySelector(`input[name="code${index + 2}"]`) as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
      }
    }
  }

  onKeyDown(event: any, index: number) {
    if (event.key === 'Backspace' && !this.code[index] && index > 0) {
      // Move to previous input on backspace if current field is empty
      const prevInput = document.querySelector(`input[name="code${index}"]`) as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  onCodeSubmit() {
    if (!this.isCodeComplete()) {
      console.log('Code is not complete');
      return;
    }

    if (!this.userId || !this.email) {
      console.error('Missing userId or email');
      
      this.router.navigate(['/login']);
      return;
    }

    const fullCode = this.code.join('');
    this.isLoading = true;

    console.log('Verifying code:', fullCode, 'for userId:', this.userId);

    // ✅ Fixed: Use userId instead of email for the API call
    this.userService.TwoFAVerfication(this.userId, fullCode).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        console.log("2FA Verification successful:", response);
        
        // Check which type of user and navigate accordingly
        const userData = sessionStorage.getItem('userData');
        const adminData = sessionStorage.getItem('adminData');
        
        if (userData) {
          this.navigateToUserProfile();
        } else if (adminData) {
          this.navigateToAdminProfile();
        } else {
          // Fallback navigation
          this.router.navigate(['/home']);
        }
      },
      error: (error: any) => {
        this.isLoading = false;
        console.error('Error with 2FA verification:', error);
        
        
        // Clear the code inputs on error
        this.code = ['', '', '', '', ''];
        this.focusFirstInput();
      }
    });
  }

  isCodeComplete(): boolean {
    return this.code.every(digit => digit !== '' && digit.length === 1);
  }

  goBack() {
    this.showCodeInput = false;
    this.code = ['', '', '', '', ''];
    // Navigate back to login or previous page
    sessionStorage.removeItem('userData');
    sessionStorage.removeItem('adminData');
   
    this.router.navigate(['/home']);
  }

  navigateToUserProfile() {
    // Get user data to check role
    const userData = sessionStorage.getItem('userData');
    if (userData) {
      const user = JSON.parse(userData);
      // Check user role and redirect accordingly
      if (user.roleId === 2) {
        // Runner role - redirect to runner page
        this.router.navigate(['/runner-page']);
      } else if (user.roleId === 1) {
        // Regular user role - redirect to home
        this.router.navigate(['/home']);
      } else {
        // Fallback to home for any other user roles
        this.router.navigate(['/home']);
      }
    } else {
      // No user data found, redirect to home
      this.router.navigate(['/home']);
    }
  }

  navigateToAdminProfile() {
    this.router.navigate(['/admin-home']);
  }

  private focusFirstInput() {
    setTimeout(() => {
      const firstInput = document.querySelector('input[name="code1"]') as HTMLInputElement;
      if (firstInput) {
        firstInput.focus();
      }
    }, 100);
  }

  
}