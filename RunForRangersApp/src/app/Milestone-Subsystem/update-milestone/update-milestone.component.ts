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
  milestoneValue: number = 40000;
  currentMilestone: number | null = null;
  isLoading = false;

  constructor(
    private runnerService: RunnerService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCurrentMilestone();
  }

  loadCurrentMilestone() {
    this.runnerService.getCurrentMilestone().subscribe({
      next: (data) => this.currentMilestone = data.milestoneNumber,
      error: () => this.currentMilestone = null
    });
  }

  updateMilestone() {
    if (!this.milestoneValue || this.milestoneValue <= 0) {
      this.snackBar.open('Please enter a valid milestone amount', 'Close', { duration: 3000 });
      return;
    }

    this.isLoading = true;
    this.runnerService.setMilestone(this.milestoneValue).subscribe({
      next: (res) => {
        this.snackBar.open('✅ Milestone updated successfully!', 'Close', { duration: 3000 });
        this.currentMilestone = res.milestoneNumber;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('❌ Failed to update milestone', 'Close', { duration: 3000 });
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/runners']);
  }
}
