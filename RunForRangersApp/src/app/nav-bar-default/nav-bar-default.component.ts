import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { filter, Subscription, interval, forkJoin } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserDataService } from '../API-Services/user-data.service';
import { SystemNotificationService, SystemNotification } from '../API-Services/system-notification.service';
import { MatDialog } from '@angular/material/dialog';
import { NotificationDetailComponent } from '../notification-detail/notification-detail.component';
import { CartService, CartDto, CartItemDto } from '../API-Services/cart.service';
import { ProductService } from '../API-Services/product.service';
import { Iproduct } from '../Interfaces/iproduct';

interface EnhancedCartItem extends CartItemDto {
  imageError?: boolean;
  productName?: string;
  productImage?: string;
  originalPrice?: number;
}

@Component({
  selector: 'app-nav-bar-default',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nav-bar-default.component.html',
  styleUrls: ['./nav-bar-default.component.css']
})
export class NavBarDefaultComponent implements OnInit, OnDestroy {
  currentUser: any = null;
  userIsLoggedIn: boolean = false;
  currentRoute: string = '';
  showDropdown = false;
  showNotifications = false;
  private hideDropdownTimeout: any;
  private userDataSubscription: Subscription | null = null;
  private notificationSubscription: Subscription | null = null;
  private cartSubscription: Subscription | null = null;

  // Notification properties
  systemNotifications: SystemNotification[] = [];
  unreadCount: number = 0;

  // Cart properties
  cartItems: EnhancedCartItem[] = [];
  showCartDropdown: boolean = false;
  private cartHoverTimeout: any = null;
  products: Iproduct[] = [];

  constructor(
    private router: Router,
    private userDataService: UserDataService,
    private systemNotificationService: SystemNotificationService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private cartService: CartService,
    private productService: ProductService
  ) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
      });
  }

  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadCart();

    // Subscribe to cart updates with debounce to prevent rapid refreshes
    this.cartSubscription = this.cartService.cartUpdated$.subscribe(() => {
      console.log('Cart update detected in nav-bar');
      this.loadCart();
      // Force update the cart total and count
      setTimeout(() => {
        this.getCartTotal();
        this.getCartItemCount();
      }, 0);
    });

    // Subscribe to user data updates
    this.userDataSubscription = this.userDataService.userDataUpdated$.subscribe(userData => {
      this.currentUser = userData;
      this.userIsLoggedIn = !!this.currentUser;
      this.loadCart(); // Reload cart when user changes
      if (this.currentUser?.roleId === 2) {
        this.refreshNotifications();
      } else {
        this.clearNotifications();
      }
    });

    // Set initial route
    this.currentRoute = this.router.url;

    // Load notifications for runners
    if (this.currentUser?.roleId === 2) {
      this.refreshNotifications();
      this.notificationSubscription = interval(60000).subscribe(() => this.refreshNotifications());
    }
  }

  ngOnDestroy(): void {
    this.userDataSubscription?.unsubscribe();
    this.notificationSubscription?.unsubscribe();
    this.cartSubscription?.unsubscribe();
    if (this.cartHoverTimeout) {
      clearTimeout(this.cartHoverTimeout);
    }
  }

  private loadCurrentUser(): void {
    this.currentUser = JSON.parse(sessionStorage.getItem('userData') || 'null');
    this.userIsLoggedIn = !!this.currentUser;
  }

  // Cart functionality
  loadCart(): void {
    console.log('Loading cart in nav-bar...');
    if (this.isUserLoggedIn() && this.currentUser?.userId) {
      // Load cart first
      this.cartService.getCart(this.currentUser.userId).subscribe({
        next: (cartDto: CartDto) => {
          this.cartItems = cartDto.cartItems || [];
          console.log('Cart loaded from database:', this.cartItems);
          
          if (this.cartItems.length > 0) {
            // Load detailed product information for each cart item
            const productObservables = this.cartItems.map(item =>
              this.productService.GetProductById(item.productId)
            );

            forkJoin(productObservables).subscribe({
              next: (products: Iproduct[]) => {
                this.products = products;
                console.log('Products loaded for cart:', products);
                
                // Update cart items with product details
                this.cartItems = this.cartItems.map(item => {
                  const product = products.find(p => p.productId === item.productId);
                  if (product) {
                    return {
                      ...item,
                      productImage: product.productImage,
                      productName: product.productName
                    };
                  }
                  return item;
                });
                
                // Force change detection
                setTimeout(() => {
                  this.getCartTotal();
                  this.getCartItemCount();
                }, 0);
              },
              error: (error: Error) => {
                console.error('Error loading product details:', error);
              }
            });
          }
        },
        error: (err) => {
          console.error('Error loading cart from database, falling back to localStorage:', err);
          this.loadCartFromLocalStorage();
          this.loadProductsForCart();
        }
      });
    } else {
      // For guest users, load from localStorage and then get product details
      this.loadCartFromLocalStorage();
      this.loadProductsForCart();
      setTimeout(() => {
        this.getCartTotal();
        this.getCartItemCount();
      }, 0);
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
    if (!this.cartItems.length) return;

    const productObservables = this.cartItems.map(item =>
      this.productService.GetProductById(item.productId)
    );

    forkJoin(productObservables).subscribe({
      next: (products: Iproduct[]) => {
        this.products = products;
        console.log('Products loaded for cart:', this.products);
        // Update cart items with product details
        this.cartItems = this.cartItems.map(item => {
          const product = this.products.find(p => p.productId === item.productId);
          if (product) {
            return {
              ...item,
              productImage: product.productImage,
              productName: product.productName
            };
          }
          return item;
        });
      },
      error: (error: Error) => {
        console.error('Error loading products for cart:', error);
      }
    });
  }

  showCartHover(): void {
    if (this.cartHoverTimeout) {
      clearTimeout(this.cartHoverTimeout);
    }
    this.showCartDropdown = true;
    this.showNotifications = false;
    this.showDropdown = false;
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

  getCartItemProductName(cartItem: EnhancedCartItem): string {
    const product = this.products.find(p => p.productId === cartItem.productId);
    return product?.productName || 'Unknown Product';
  }

  getCartItemProductImage(cartItem: EnhancedCartItem): string {
    console.log('Getting image for cart item:', cartItem);
    
    // If the image has previously failed to load, return empty string to trigger placeholder
    if (cartItem.imageError) {
      console.log('Image previously failed to load for product:', cartItem.productId);
      return '';
    }
    
    // First check if the cart item has the image directly
    if (cartItem.productImage) {
      console.log('Using cached product image:', cartItem.productImage);
      return cartItem.productImage;
    }
    
    // If not, try to find it in the products array
    const product = this.products.find(p => p.productId === cartItem.productId);
    if (product?.productImage) {
      // Cache the image URL on the cart item for future use
      cartItem.productImage = product.productImage;
      console.log('Found product image in products array:', product.productImage);
      return product.productImage;
    }
    
    console.log('No image found for product:', cartItem.productId);
    return '';
  }

  getCartItemColorName(cartItem: any): string {
    if (!cartItem.productColorId) return '';
    return cartItem.productColorId ? 'Selected Color' : '';
  }

  getCartItemSizeName(cartItem: any): string {
    if (!cartItem.productSizeId) return '';
    return cartItem.productSizeId ? 'Selected Size' : '';
  }

  async removeFromCart(cartItemId: number): Promise<void> {
    const itemIndex = this.cartItems.findIndex(i => i.cartItemId === cartItemId);
    if (itemIndex === -1) return;

    const removedItem = this.cartItems[itemIndex];
    this.cartItems.splice(itemIndex, 1);

    if (this.isUserLoggedIn() && this.currentUser?.userId && removedItem.cartId) {
      this.cartService.removeCartItem(removedItem.cartId, cartItemId).subscribe({
        next: () => {
          console.log('Cart item removed successfully');
          this.saveCartToLocalStorage();
          this.cartService.notifyCartUpdated();
        },
        error: (error) => {
          console.error('Error removing cart item:', error);
          this.cartItems.splice(itemIndex, 0, removedItem); // Revert on failure
          this.snackBar.open('Failed to remove item from cart', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.saveCartToLocalStorage();
      this.cartService.notifyCartUpdated();
    }
  }

  private saveCartToLocalStorage(): void {
    const storageKey = this.currentUser?.userId ? `cart_user_${this.currentUser.userId}` : 'cart_guest';
    localStorage.setItem(storageKey, JSON.stringify(this.cartItems));
    this.cartService.notifyCartUpdated();
  }

  navigateToCart(): void {
    this.showCartDropdown = false;
    this.router.navigate(['/cart']);
  }

  private clearNotifications(): void {
    this.systemNotifications = [];
    this.unreadCount = 0;
    this.showNotifications = false;
  }

  /** Notifications */
  refreshNotifications(): void {
    if (!this.currentUser?.userId || this.currentUser.roleId !== 2) {
      this.clearNotifications();
      return;
    }

    this.systemNotificationService.getRunnerNotifications(this.currentUser.userId).subscribe({
      next: notifications => {
        this.systemNotifications = notifications.slice(0, 5);
        this.unreadCount = notifications.filter(n => !n.isRead).length;
      },
      error: err => {
        console.error('Failed to load notifications:', err);
        this.snackBar.open('❌ Failed to load notifications.', 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
        this.clearNotifications();
      }
    });
  }

  viewNotification(notification: SystemNotification): void {
    if (!notification.isRead) {
      this.systemNotificationService.markAsRead(notification.notificationId).subscribe({
        next: () => {
          notification.isRead = true;
          this.unreadCount = this.systemNotifications.filter(n => !n.isRead).length;
        },
        error: err => {
          console.error('Failed to mark notification as read:', err);
          this.snackBar.open('❌ Failed to mark notification as read.', 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
        }
      });
    }

    this.showNotifications = false;
    this.dialog.open(NotificationDetailComponent, { width: '400px', data: notification });
  }

  viewAllNotifications(): void {
    this.showNotifications = false;
    this.showDropdown = false;
    this.router.navigate(['/runner-notifications']);
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showDropdown = false;
    this.showCartDropdown = false;
  }

  /** Dropdown */
  showUserDropdown(): void {
    clearTimeout(this.hideDropdownTimeout);
    this.showDropdown = true;
    this.showNotifications = false;
    this.showCartDropdown = false;
  }

  hideUserDropdown(): void {
    this.hideDropdownTimeout = setTimeout(() => {
      this.showDropdown = false;
    }, 1000);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-bell, .user-image-container, .cart-container')) {
      this.showNotifications = false;
      this.showDropdown = false;
      this.showCartDropdown = false;
    }
  }

  /** Routes */
  isRouteActive(route: string): boolean {
    if (route === '/home') {
      return this.currentRoute === '/' || this.currentRoute === '/home' || this.currentRoute === '';
    }
    if (route === '/shop') {
      return this.currentRoute === '/shop' || this.currentRoute.startsWith('/shop') ||
             this.currentRoute === '/cart' || this.currentRoute === '/checkout';
    }
    return this.currentRoute.startsWith(route);
  }

  isUserLoggedIn(): boolean {
    return !!this.currentUser;
  }

  logout(): void {
    sessionStorage.removeItem('userData');
    this.currentUser = null;
    this.userIsLoggedIn = false;
    this.clearNotifications();
    this.cartItems = [];
    localStorage.removeItem(this.getCartStorageKey());
    this.router.navigate(['/home']);
  }

  getInitials(firstName?: string, lastName?: string): string {
    const first = (firstName || '').trim();
    const last = (lastName || '').trim();
    return (first.charAt(0).toUpperCase() + last.charAt(0).toUpperCase()) || 'U';
  }

  getProfileImageSrc(): string | null {
    if (!this.currentUser) return null;
    let base64Data = this.currentUser.profileImageBase64 || this.currentUser.runnerImageBase64 || null;

    if (!base64Data || base64Data === 'null' || base64Data === 'undefined') return null;

    if (base64Data.startsWith('data:image/')) return base64Data;

    const imagePrefix = base64Data.startsWith('/9j/') ? 'jpeg' :
                        base64Data.startsWith('iVBORw0KGgo') ? 'png' :
                        base64Data.startsWith('R0lGOD') ? 'gif' : 'jpeg';

    return `data:image/${imagePrefix};base64,${base64Data}`;
  }

  /** Navigation */
  navigateTHome(): void {
    this.router.navigate([this.currentUser?.roleId === 2 ? '/runner-page' : '/home']);
  }

  openEditProfile(): void {
    this.showDropdown = false;
    this.router.navigate([this.currentUser?.roleId === 2 ? '/edit-runner-profile' : '/edit-user-profile']);
  }

  navigateToSettings(): void {
    this.showDropdown = false;
    this.router.navigate(['/otp-configure']);
  }

  navigateToRunnerMilestone(): void {
    this.router.navigate(['/runner-milestone']);
  }

  navigateYToHelp(): void {
    this.router.navigate(['/help-section']);
  }

  navigateToSignIn(): void {
    this.router.navigate(['/signIn']);
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }

  navigateToAbout(): void {
    this.router.navigate(['/about']);
  }

  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  navigateToShop(): void {
    this.router.navigate(['/shop']);
  }

  navigateToEvents(): void {
    this.router.navigate(['/events-page']);
  }

  navigateToRegisterToRun(): void {
    this.router.navigate(['runners/register']);
  }

  
}