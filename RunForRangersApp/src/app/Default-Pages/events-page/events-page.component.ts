import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavBarDefaultComponent } from "../../nav-bar-default/nav-bar-default.component";
import { UserEventCalendarComponent } from "../../events/user-event-calendar/user-event-calendar.component";

@Component({
  selector: 'app-events-page',
  standalone: true,
  imports: [CommonModule, NavBarDefaultComponent, UserEventCalendarComponent],
  templateUrl: './events-page.component.html',
  styleUrls: ['./events-page.component.css']
})
export class EventsPageComponent {
  
  constructor(private router: Router) {}

  // Navigation methods
  navigateToHome(): void {
    this.router.navigate(['/home']);
  }

  navigateToAbout(): void {
    this.router.navigate(['/about']);
  }

  navigateToEvents(): void {
    this.router.navigate(['/events-page']);
  }

  navigateToContact(): void {
    this.router.navigate(['/contact']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }

  navigateToShop(): void {
    this.router.navigate(['/shop']);
  }
}
