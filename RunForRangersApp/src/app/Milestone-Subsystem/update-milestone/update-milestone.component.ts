import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RunnerService } from '../../API-Services/runner.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';

@Component({
  selector: 'app-update-milestone',
  standalone: true,
  imports: [CommonModule, FormsModule, NavBarAdminComponent],
  templateUrl: './update-milestone.component.html',
  styleUrls: ['./update-milestone.component.css']
})
export class UpdateMilestoneComponent implements OnInit {
  milestoneValue: number = 0;
  currentMilestone: number = 0;
  isLoading = false;
  lastUpdatedDate: Date = new Date();

  constructor(
    private runnerService: RunnerService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentMilestone();
  }

  loadCurrentMilestone() {
    this.isLoading = true;
    this.runnerService.getCurrentMilestone().subscribe({
      next: (data) => {
        this.currentMilestone = data?.milestoneNumber || 40000;
        this.isLoading = false;
      },
      error: () => {
        this.currentMilestone = 40000; // Default fallback
        this.isLoading = false;
      }
    });
  }

  updateMilestone() {
    if (!this.milestoneValue || this.milestoneValue <= 0) {
      this.snackBar.open('Please enter a valid milestone amount', 'Close', { 
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.isLoading = true;
    this.runnerService.setMilestone(this.milestoneValue).subscribe({
      next: (res) => {
        this.snackBar.open('✅ Milestone updated successfully!', 'Close', { 
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.currentMilestone = res?.milestoneNumber || this.milestoneValue;
        this.lastUpdatedDate = new Date();
        this.milestoneValue = 0; // Reset form
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('❌ Failed to update milestone', 'Close', { 
          duration: 3000,
          panelClass: ['error-snackbar']
        });
        this.isLoading = false;
      }
    });
  }

  resetForm(): void {
    this.milestoneValue = this.currentMilestone;
  }

  resetToCurrentMilestone(): void {
    this.milestoneValue = this.currentMilestone;
  }

  getLastUpdatedDate(): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return this.lastUpdatedDate.toLocaleDateString('en-US', options);
  }

  getFormattedDate(): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return this.lastUpdatedDate.toLocaleDateString('en-US', options);
  }

  goBack() {
    this.router.navigate(['/runners']);
  }
}
