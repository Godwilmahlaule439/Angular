import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../API-Services/user.service';
import { DonationService } from '../../API-Services/donation.service';
import { CartComponent } from '../shop/cart/cart.component';
import { Iproduct } from '../../Interfaces/iproduct';
import { IDonation } from '../../Interfaces/Idonation';
import { NavBarDefaultComponent } from "../../nav-bar-default/nav-bar-default.component";
import { HelpSectionComponent } from "../help-section/help-section.component";

@Component({
  selector: 'app-runner-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './runner-page.component.html',
  styleUrl: './runner-page.component.css'
})
export class RunnerPageComponent {

  
 constructor(private router: Router) { }

  currentUser: any = null;
  userIsLoggedIn: boolean = false;
  userService: any;


  ngOnInit(): void {

    this.currentUser = JSON.parse(sessionStorage.getItem('userData') || 'null');
    console.log("Current User:", this.currentUser)

  }

  isUserLoggedIn(): boolean {

    if (this.currentUser != null)
      return true;
      else
        return false;
  }


  // Add to your component class
showDropdown = false;

openEditProfile(): void {
  this.showDropdown = false;
  this.router.navigate(['/edit-user-profile']);
}

getInitials(firstName: string, lastName?: string): string {
  if (!firstName) return 'U';
  const firstInitial = firstName.charAt(0).toUpperCase();
  const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
  return firstInitial + lastInitial;
}

//navigations

navigateToMilestone() { // add page here when a runner is registered.
  //this.router.navigate[""];

}


navigateYToHelp() {
this.router.navigate(['/help-section']);
}

navigateToRunnerpage() {
this.router.navigate(['/runner-page']);
}

navigateToSignIn() {
  this.router.navigate(['/signIn']);
}

navigateToRunnerMilestone() {
  this.router.navigate(['/runner-milestone']);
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
navigateToRegisterToRun() {

this.router.navigate(['runners/register']);
}
navigateToRegister() {
    this.router.navigate(['/register']);
  }
 logout(): void {
    sessionStorage.removeItem('userData');
    this.currentUser = null;
    this.userIsLoggedIn = false;
    this.showDropdown = false;
     this.router.navigate(['/home']);
  }


}
