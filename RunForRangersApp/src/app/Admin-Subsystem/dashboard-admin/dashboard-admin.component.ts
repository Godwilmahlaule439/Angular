import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { NavBarAdminComponent } from '../../Nav-Bar-Admin/nav-bar-admin/nav-bar-admin.component';
import { UserService } from '../../API-Services/user.service';
import { OrderService } from '../../API-Services/order.service';
import { DeliveryService } from '../../API-Services/delivery.service';
import { DonationService } from '../../API-Services/donation.service';
import { ProductService } from '../../API-Services/product.service';
import { InventoryService } from '../../API-Services/inventory.service';

Chart.register(...registerables);

interface DashboardAnalytics {
  totalUsers: number;
  totalSales: number;
  totalEmployees: number;
  totalRunners: number;
  pendingDeliveries: number;
  lowStockItems: number;
  monthlyOrders: { month: string; count: number }[];
  monthlyDonations: { month: string; amount: number }[];
  newUsersPerMonth: { month: string; count: number }[];
  newRunnersPerMonth: { month: string; count: number }[];
}

interface SettingsData {
  youtubeVideoUrl: string;
  companyName: string;
  contactEmail: string;
  welcomeMessage: string;
}

@Component({
  selector: 'app-dashboard-admin',
  imports: [CommonModule, FormsModule, NavBarAdminComponent],
  templateUrl: './dashboard-admin.component.html',
  styleUrls: ['./dashboard-admin.component.css']
})
export class DashboardAdminComponent implements OnInit, AfterViewInit {
  
  // Dashboard Data
  analytics: DashboardAnalytics = {
    totalUsers: 0,
    totalSales: 0,
    totalEmployees: 0,
    totalRunners: 0,
    pendingDeliveries: 0,
    lowStockItems: 0,
    monthlyOrders: [],
    monthlyDonations: [],
    newUsersPerMonth: [],
    newRunnersPerMonth: []
  };

  // Chart instances
  ordersChart: Chart | null = null;
  donationsChart: Chart | null = null;
  usersChart: Chart | null = null;
  runnersChart: Chart | null = null;

  // UI State
  isLoading: boolean = true;
  error: string = '';
  selectedFilter: string = '6'; // Default to 6 months
  showSettings: boolean = false;

  // Settings
  settings: SettingsData = {
    youtubeVideoUrl: 'https://www.youtube.com/embed/XxUrC1v8zp8',
    companyName: 'Run For Rangers',
    contactEmail: 'info@runforrangers.com',
    welcomeMessage: 'Challenge yourself with the ultimate endurance test'
  };

  // Recent data for tables
  pendingDeliveries: any[] = [];
  lowStockInventory: any[] = [];

  constructor(
    private router: Router,
    private userService: UserService,
    private orderService: OrderService,
    private deliveryService: DeliveryService,
    private donationService: DonationService,
    private productService: ProductService,
    private inventoryService: InventoryService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
    this.loadSettings();
  }

  ngAfterViewInit(): void {
    // Charts will be initialized after data is loaded
  }

  ngOnDestroy(): void {
    // Clean up charts
    if (this.ordersChart) this.ordersChart.destroy();
    if (this.donationsChart) this.donationsChart.destroy();
    if (this.usersChart) this.usersChart.destroy();
    if (this.runnersChart) this.runnersChart.destroy();
  }

  async loadDashboardData(): Promise<void> {
    try {
      this.isLoading = true;
      this.error = '';

      // Load all analytics data in parallel
      await Promise.all([
        this.loadUserAnalytics(),
        this.loadSalesAnalytics(),
        this.loadEmployeeAnalytics(),
        this.loadDeliveryAnalytics(),
        this.loadInventoryAnalytics(),
        this.loadMonthlyData()
      ]);

      // Initialize charts after data is loaded
      setTimeout(() => {
        this.initializeCharts();
      }, 100);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      this.error = 'Failed to load dashboard data. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }

  private async loadUserAnalytics(): Promise<void> {
    try {
      // Get total users - using placeholder for now
      this.analytics.totalUsers = 156; // Placeholder
    } catch (error) {
      console.error('Error in loadUserAnalytics:', error);
    }
  }

  private async loadSalesAnalytics(): Promise<void> {
    try {
      // Get total sales from orders
      this.orderService.getAllOrders().subscribe({
        next: (orders: any) => {
          this.analytics.totalSales = orders.reduce((total: number, order: any) => total + order.orderTotal, 0);
        },
        error: (error: any) => console.error('Error loading orders:', error)
      });
    } catch (error) {
      console.error('Error in loadSalesAnalytics:', error);
    }
  }

  private async loadEmployeeAnalytics(): Promise<void> {
    try {
      // For now, we'll use a placeholder. You can implement employee service if available
      this.analytics.totalEmployees = 25; // Placeholder
    } catch (error) {
      console.error('Error in loadEmployeeAnalytics:', error);
    }
  }

  private async loadDeliveryAnalytics(): Promise<void> {
    try {
      this.deliveryService.getAllDeliveries().subscribe({
        next: (deliveries: any) => {
          this.analytics.pendingDeliveries = deliveries.filter((d: any) => 
            d.deliveryStatus?.toLowerCase().includes('pending') || 
            d.deliveryStatus?.toLowerCase().includes('processing')
          ).length;
          
          // Get recent pending deliveries for table
          this.pendingDeliveries = deliveries
            .filter((d: any) => d.deliveryStatus?.toLowerCase().includes('pending'))
            .slice(0, 10);
        },
        error: (error: any) => console.error('Error loading deliveries:', error)
      });
    } catch (error) {
      console.error('Error in loadDeliveryAnalytics:', error);
    }
  }

  private async loadInventoryAnalytics(): Promise<void> {
    try {
      // Load inventory data - placeholder for now
      this.analytics.lowStockItems = 8; // Placeholder
      this.lowStockInventory = [
        { productName: 'T-Shirt Medium', currentStock: 5, minStock: 10 },
        { productName: 'Running Shoes Size 9', currentStock: 3, minStock: 15 },
        { productName: 'Water Bottle', currentStock: 12, minStock: 20 }
      ]; // Placeholder data
    } catch (error) {
      console.error('Error in loadInventoryAnalytics:', error);
    }
  }

  private async loadMonthlyData(): Promise<void> {
    try {
      const months = this.getLastNMonths(parseInt(this.selectedFilter));
      
      // Generate sample data for now - you can replace with actual API calls
      this.analytics.monthlyOrders = months.map(month => ({
        month: month,
        count: Math.floor(Math.random() * 50) + 10
      }));

      this.analytics.monthlyDonations = months.map(month => ({
        month: month,
        amount: Math.floor(Math.random() * 5000) + 1000
      }));

      this.analytics.newUsersPerMonth = months.map(month => ({
        month: month,
        count: Math.floor(Math.random() * 30) + 5
      }));

      this.analytics.newRunnersPerMonth = months.map(month => ({
        month: month,
        count: Math.floor(Math.random() * 20) + 3
      }));

      this.analytics.totalRunners = this.analytics.newRunnersPerMonth.reduce((total, month) => total + month.count, 0);
    } catch (error) {
      console.error('Error in loadMonthlyData:', error);
    }
  }

  private getLastNMonths(n: number): string[] {
    const months = [];
    const now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
    }
    return months;
  }

  private initializeCharts(): void {
    this.createOrdersChart();
    this.createDonationsChart();
    this.createUsersChart();
    this.createRunnersChart();
  }

  private createOrdersChart(): void {
    const ctx = document.getElementById('ordersChart') as HTMLCanvasElement;
    if (ctx) {
      this.ordersChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: this.analytics.monthlyOrders.map(item => item.month),
          datasets: [{
            label: 'Orders per Month',
            data: this.analytics.monthlyOrders.map(item => item.count),
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true
            }
          }
        }
      });
    }
  }

  private createDonationsChart(): void {
    const ctx = document.getElementById('donationsChart') as HTMLCanvasElement;
    if (ctx) {
      this.donationsChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: this.analytics.monthlyDonations.map(item => item.month),
          datasets: [{
            label: 'Donations per Month (R)',
            data: this.analytics.monthlyDonations.map(item => item.amount),
            backgroundColor: '#10b981',
            borderColor: '#059669',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true
            }
          }
        }
      });
    }
  }

  private createUsersChart(): void {
    const ctx = document.getElementById('usersChart') as HTMLCanvasElement;
    if (ctx) {
      this.usersChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: this.analytics.newUsersPerMonth.map(item => item.month),
          datasets: [{
            label: 'New Users per Month',
            data: this.analytics.newUsersPerMonth.map(item => item.count),
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true
            }
          }
        }
      });
    }
  }

  private createRunnersChart(): void {
    const ctx = document.getElementById('runnersChart') as HTMLCanvasElement;
    if (ctx) {
      this.runnersChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: this.analytics.newRunnersPerMonth.map(item => item.month),
          datasets: [{
            data: this.analytics.newRunnersPerMonth.map(item => item.count),
            backgroundColor: [
              '#667eea', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4'
            ],
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom'
            }
          }
        }
      });
    }
  }

  onFilterChange(): void {
    this.loadMonthlyData().then(() => {
      // Destroy existing charts
      if (this.ordersChart) this.ordersChart.destroy();
      if (this.donationsChart) this.donationsChart.destroy();
      if (this.usersChart) this.usersChart.destroy();
      if (this.runnersChart) this.runnersChart.destroy();

      // Recreate charts with new data
      setTimeout(() => {
        this.initializeCharts();
      }, 100);
    });
  }

  // Settings Methods
  private loadSettings(): void {
    const savedSettings = localStorage.getItem('dashboardSettings');
    if (savedSettings) {
      this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
    }
  }

  saveSettings(): void {
    localStorage.setItem('dashboardSettings', JSON.stringify(this.settings));
    this.showSettings = false;
    alert('Settings saved successfully!');
  }

  toggleSettings(): void {
    this.showSettings = !this.showSettings;
  }

  refreshData(): void {
    this.loadDashboardData();
  }

  // Navigation methods
  navigateToDeliveries(): void {
    this.router.navigate(['/deliveries']);
  }

  navigateToInventory(): void {
    this.router.navigate(['/inventory']);
  }

  navigateToUsers(): void {
    this.router.navigate(['/users']);
  }

  navigateToOrders(): void {
    this.router.navigate(['/orders']);
  }

  // --- Minimal user header helpers (safe defaults) ---
  showUserDropdown: boolean = false;

  toggleUserDropdown(): void {
    this.showUserDropdown = !this.showUserDropdown;
  }

  // Wrapper helpers to perform actions and close the dropdown for better UX
  refreshAndClose(): void {
    this.refreshData();
    this.showUserDropdown = false;
  }

  openSettingsAndClose(): void {
    this.toggleSettings();
    this.showUserDropdown = false;
  }

  getCurrentUserInitials(): string {
    // Prefer sessionStorage/adminData, then localStorage/currentUserLoggedIn, then userService
    try {
      // adminData in sessionStorage (some admin flows use this)
      const adminRaw = sessionStorage.getItem('adminData');
      if (adminRaw) {
        const a = JSON.parse(adminRaw);
        const first = (a.firstName || a.firstname || a.name || '').toString();
        const last = (a.lastName || a.surname || '').toString();
        const initials = ((first[0] || '') + (last[0] || '')).toUpperCase();
        if (initials.trim()) return initials;
      }

      const uRaw = localStorage.getItem('currentUserLoggedIn');
      if (uRaw) {
        const u = JSON.parse(uRaw);
        const first = (u.firstName || u.firstname || u.name || '').toString();
        const last = (u.lastName || u.surname || '').toString();
        const initials = ((first[0] || '') + (last[0] || '')).toUpperCase();
        if (initials.trim()) return initials;
      }

      // Fallback to injected userService currentUser if present
      const svc: any = (this as any).userService;
      if (svc && svc.currentUser) {
        const s = svc.currentUser;
        const first = (s.firstName || s.firstname || s.name || '').toString();
        const last = (s.lastName || s.surname || '').toString();
        const initials = ((first[0] || '') + (last[0] || '')).toUpperCase();
        if (initials.trim()) return initials;
      }
    } catch (e) {
      // ignore parse errors
    }
    return 'AD';
  }

  getCurrentUserName(): string {
    try {
      const adminRaw = sessionStorage.getItem('adminData');
      if (adminRaw) {
        const a = JSON.parse(adminRaw);
        const name = `${a.firstName || a.firstname || a.name || ''} ${a.lastName || a.surname || ''}`.trim();
        if (name) return name;
      }

      const uRaw = localStorage.getItem('currentUserLoggedIn');
      if (uRaw) {
        const u = JSON.parse(uRaw);
        const name = `${u.firstName || u.firstname || u.name || ''} ${u.lastName || u.surname || ''}`.trim();
        if (name) return name;
      }

      const svc: any = (this as any).userService;
      if (svc && svc.currentUser) {
        const s = svc.currentUser;
        const name = `${s.firstName || s.firstname || s.name || ''} ${s.lastName || s.surname || ''}`.trim();
        if (name) return name;
      }
    } catch (e) {}
    return 'Admin';
  }

  getCurrentUserRole(): string {
    try {
      const adminRaw = sessionStorage.getItem('adminData');
      if (adminRaw) {
        const a = JSON.parse(adminRaw);
        if (a.role) return a.role;
      }

      const uRaw = localStorage.getItem('currentUserLoggedIn');
      if (uRaw) {
        const u = JSON.parse(uRaw);
        if (u.role || u.userRole) return u.role || u.userRole;
      }

      const svc: any = (this as any).userService;
      if (svc && svc.currentUser) return svc.currentUser.role || 'Administrator';
    } catch (e) {}
    return 'Administrator';
  }

  // Logout helper used by header dropdown
  logout(): void {
    try {
      localStorage.removeItem('currentUserLoggedIn');
    } catch (e) { /* ignore */ }
    this.router.navigate(['/signin']);
  }
}
