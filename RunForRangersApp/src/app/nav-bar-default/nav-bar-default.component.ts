import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { UserDataService } from '../API-Services/user-data.service';
import { CartService, CartDto } from '../API-Services/cart.service'; // Add cart service import
import { ProductService } from '../API-Services/product.service'; // Add product service import
import { Iproduct } from '../Interfaces/iproduct'; // Add product interface import

@Component({
  selector: 'app-nav-bar-default',
  imports: [CommonModule, FormsModule],
  templateUrl: './nav-bar-default.component.html',
  styleUrl: './nav-bar-default.component.css'
})
export class NavBarDefaultComponent implements OnInit, OnDestroy {
  constructor(
    private router: Router, 
    private userDataService: UserDataService,
    private cartService: CartService, // Add cart service
    private productService: ProductService // Add product service
  ) { 
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });
  }

  currentUser: any = null;
  userIsLoggedIn: boolean = false;
  userService: any;
  currentRoute: string = '';
  private userDataSubscription: Subscription | null = null;

  // Cart functionality - copied from shop component
  cartItems: any[] = [];
  showCartDropdown: boolean = false;
  cartHoverTimeout: any = null;
  products: Iproduct[] = []; // For cart item details

  // Dropdown state
  showDropdown = false;
  private hideDropdownTimeout: any;

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadCart(); // Load cart on init
    this.loadProductsForCart(); // Load products for cart display
    
    this.userDataSubscription = this.userDataService.userDataUpdated$.subscribe((userData: any) => {
      console.log('Navigation: Received user data update', userData);
      this.currentUser = userData;
      this.loadCart(); // Reload cart when user changes
    });
    
    this.currentRoute = this.router.url;
  }

  ngOnDestroy(): void {
    if (this.userDataSubscription) {
      this.userDataSubscription.unsubscribe();
    }
    if (this.cartHoverTimeout) {
      clearTimeout(this.cartHoverTimeout);
    }
  }

  private loadCurrentUser(): void {
    this.currentUser = JSON.parse(sessionStorage.getItem('userData') || 'null');
    console.log("Current User:", this.currentUser);
  }

  // Cart functionality methods - copied from shop component
  loadCart(): void {
    if (this.isUserLoggedIn() && this.currentUser?.userId) {
      this.cartService.getCart(this.currentUser.userId).subscribe({
        next: (cartDto: CartDto) => {
          this.cartItems = cartDto.cartItems || [];
          console.log('Cart loaded from database:', this.cartItems);
        },
        error: (err) => {
          console.error('Error loading cart from database, falling back to localStorage:', err);
          this.loadCartFromLocalStorage();
        }
      });
    } else {
      this.loadCartFromLocalStorage();
    }
  }

  private loadCartFromLocalStorage(): void {
    const cartData = localStorage.getItem(this.getCartStorageKey());
    this.cartItems = cartData ? JSON.parse(cartData).map((item: any) => ({
      cartItemId: item.cartItemId || 0,
      cartId: item.cartId || 0,
      productId: item.productId || 0,
      productColorId: item.productColorId || item.productColourId || 0,
      productSizeId: item.productSizeId || 0,
      quantity: item.quantity ?? 1,
      price: item.price || 0
    })) : [];
  }

  private getCartStorageKey(): string {
    if (this.currentUser?.userId) {
      return `cart_user_${this.currentUser.userId}`;
    }
    return 'cart_guest';
  }

  private loadProductsForCart(): void {
    this.productService.GetAllProducts().subscribe({
      next: (products) => {
        this.products = products;
      },
      error: (err) => {
        console.error('Error loading products for cart:', err);
      }
    });
  }

  // Cart hover functionality
  showCartHover(): void {
    if (this.cartHoverTimeout) {
      clearTimeout(this.cartHoverTimeout);
    }
    this.showCartDropdown = true;
  }

  hideCartHover(): void {
    this.cartHoverTimeout = setTimeout(() => {
      this.showCartDropdown = false;
    }, 300);
  }

  getCartItemCount(): number {
    return this.cartItems.reduce((count, item) => count + item.quantity, 0);
  }

  getCartTotal(): number {
    return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getCartItemProductName(cartItem: any): string {
    const product = this.products.find(p => p.productId === cartItem.productId);
    return product?.productName || 'Unknown Product';
  }

  getCartItemProductImage(cartItem: any): string {
    const product = this.products.find(p => p.productId === cartItem.productId);
    return product?.productImage || '';
  }

  getCartItemColorName(cartItem: any): string {
    if (!cartItem.productColorId) return '';
    // Simplified - you might want to load color details as needed
    return cartItem.productColorId ? 'Selected Color' : '';
  }

  getCartItemSizeName(cartItem: any): string {
    if (!cartItem.productSizeId) return '';
    // Simplified - you might want to load size details as needed
    return cartItem.productSizeId ? 'Selected Size' : '';
  }

  // Rest of your existing methods...
  isRouteActive(route: string): boolean {
    if (route === '/home') {
      const isOnHome = this.currentRoute === '/' || this.currentRoute === '/home' || this.currentRoute === '';
      const isRunnerOnRunnerPage = this.currentUser && this.currentUser.roleId === 2 && this.currentRoute === '/runner-page';
      return isOnHome || isRunnerOnRunnerPage;
    }
    if (route === '/events-page') {
      return this.currentRoute === '/events-page' || this.currentRoute.startsWith('/events-page');
    }
    if (route === '/help-section') {
      return this.currentRoute === '/help-section' || this.currentRoute.startsWith('/help-section');
    }
    if (route === '/shop') {
      return this.currentRoute === '/shop' || this.currentRoute.startsWith('/shop') || 
             this.currentRoute === '/cart' || this.currentRoute === '/checkout';
    }
    if (route === '/runners/register') {
      return this.currentRoute === '/runners/register' || this.currentRoute.startsWith('/runners/register');
    }
    if (route === '/runner-milestone') {
      return this.currentRoute === '/runner-milestone' || this.currentRoute.startsWith('/runner-milestone');
    }
    return this.currentRoute === route || this.currentRoute.startsWith(route + '/');
  }

  isUserLoggedIn(): boolean {
    return !!this.currentUser;
  }

  showUserDropdown(): void {
    if (this.hideDropdownTimeout) {
      clearTimeout(this.hideDropdownTimeout);
      this.hideDropdownTimeout = null;
    }
    this.showDropdown = true;
  }

  hideUserDropdown(): void {
    this.hideDropdownTimeout = setTimeout(() => {
      this.showDropdown = false;
    }, 1000);
  }

  logout(): void {
    sessionStorage.removeItem('userData');
    this.currentUser = null;
    this.userIsLoggedIn = false;
    this.showDropdown = false;
    localStorage.removeItem('currentUserLoggedIn');
    this.router.navigate(['/home']);
  }

  getInitials(firstName: string, lastName?: string): string {
    if (!firstName) return 'U';
    const firstInitial = firstName.charAt(0).toUpperCase();
    const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : '';
    return firstInitial + lastInitial;
  }

  getProfileImageSrc(): string | null {
    if (!this.currentUser) return null;
    
    let base64Data = this.currentUser.profileImageBase64 || 
                     this.currentUser.profileImageData || 
                     this.currentUser.profileImage ||
                     this.currentUser.imageBase64 ||
                     this.currentUser.image ||
                     this.currentUser.profilePicture ||
                     this.currentUser.ProfilePicture ||
                     this.currentUser.avatar ||
                     this.currentUser.Avatar ||
                     this.currentUser.photo ||
                     this.currentUser.Photo;
    
    if ((!base64Data || base64Data === 'null' || base64Data === '' || base64Data === 'undefined') && 
        this.currentUser.roleId === 2) {
      base64Data = this.currentUser.runnerImage ||
                   this.currentUser.RunnerImage ||
                   this.currentUser.runnerImageBase64 ||
                   this.currentUser.RunnerImageBase64 ||
                   this.currentUser.runnerImageData ||
                   this.currentUser.RunnerImageData ||
                   this.currentUser.runnerProfileImage ||
                   this.currentUser.RunnerProfileImage;
    }
    
    if (!base64Data || base64Data === 'null' || base64Data === '' || base64Data === 'undefined') {
      return null;
    }
    
    if (base64Data.startsWith('data:image/')) {
      return base64Data;
    }
    
    const imagePrefix = base64Data.startsWith('/9j/') ? 'jpeg' : 
                       base64Data.startsWith('iVBORw0KGgo') ? 'png' : 
                       base64Data.startsWith('R0lGOD') ? 'gif' : 'jpeg';
    
    return `data:image/${imagePrefix};base64,${base64Data}`;
  }

  // Navigation methods...
  navigateTHome() {
    if (this.currentUser && this.currentUser.roleId === 2) {
      this.router.navigate(['/runner-page']);
    } else {
      this.router.navigate(['/home']);
    }
  }

  openEditProfile(): void {
    this.showDropdown = false;
    if (this.currentUser && this.currentUser.roleId === 2) {
      this.router.navigate(['/edit-runner-profile']);
    } else {
      this.router.navigate(['/edit-user-profile']);
    }
  }

  navigateToRunnerMilestone() {
    this.router.navigate(['/runner-milestone']);
  }

  navigateYToHelp() {
    this.router.navigate(['/help-section']);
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

  navigateToCart() { // Add this method
    this.showCartDropdown = false;
    this.router.navigate(['/cart']);
  }
}