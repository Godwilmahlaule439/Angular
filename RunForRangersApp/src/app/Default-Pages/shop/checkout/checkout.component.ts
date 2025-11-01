import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { CartService, CartDto, CartItemDto } from '../../../API-Services/cart.service';
import { OrderService, CreateInitialOrderDto, InitialOrderResponseDto, SelectAddressDto, SelectBillingAddressDto, ProcessPaymentDto, CompleteCheckoutDto, CompleteCheckoutResponseDto } from '../../../API-Services/order.service';
import { UserAddressService, UserAddressDto, CreateUserAddressDto } from '../../../API-Services/user-address.service';
import { AuthService } from './auth-service.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


interface Province {
  provinceId: number;
  provinceName: string;
}

interface City {
  cityId: number;
  cityName: string;
  provinceId: number;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  currentStep = 1;
  maxCompletedStep = 0;
  userId: number | null = null;
  cartId: number | null = null;
  orderId: number | null = null;
  cart: CartDto | null = null;
  cartItems: CartItemDto[] = [];
  currentUser: any = null;
  error: string | null = null;
  isLoading: boolean = false;
  userAddresses: UserAddressDto[] = [];
  provinces: Province[] = [
    { provinceId: 1, provinceName: 'Gauteng' },
    { provinceId: 2, provinceName: 'Western Cape' },
    { provinceId: 3, provinceName: 'KwaZulu-Natal' },
    // Add more provinces as needed
  ];
  cities: City[] = [
    { cityId: 1, cityName: 'Johannesburg', provinceId: 1 },
    { cityId: 2, cityName: 'Cape Town', provinceId: 2 },
    { cityId: 3, cityName: 'Durban', provinceId: 3 },
    // Add more cities as needed
  ];
  selectedShippingAddress: UserAddressDto | null = null;
  selectedBillingAddress: UserAddressDto | null = null;
  useSameAddressForBilling = true;
  showNewShippingForm = false;
  showNewBillingForm = false;
  saveShippingAddress = false;
  saveBillingAddress = false;
  subtotal = 0;
  deliveryFee = 50;
  taxRate = 0.15;
  total = 0;
  shippingForm: FormGroup;
  billingForm: FormGroup;
  paymentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private cartService: CartService,
    private orderService: OrderService,
    private userAddressService: UserAddressService,
    private authService: AuthService
  ) {
    this.shippingForm = this.fb.group({
      streetAddress: ['', [Validators.required, Validators.maxLength(200)]],
      suburb: ['', [Validators.required, Validators.maxLength(100)]],
      postalCode: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
      provinceId: [null, Validators.required],
      cityId: [null, Validators.required]
    });
    this.billingForm = this.fb.group({
      streetAddress: ['', [Validators.required, Validators.maxLength(200)]],
      suburb: ['', [Validators.required, Validators.maxLength(100)]],
      postalCode: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]],
      provinceId: [null, Validators.required],
      cityId: [null, Validators.required]
    });
    this.paymentForm = this.fb.group({
      paymentMethod: ['Credit Card', Validators.required],
      cardholderName: ['', [Validators.required, Validators.maxLength(100)]],
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      expiryMonth: [null, [Validators.required, Validators.min(1), Validators.max(12)]],
      expiryYear: [null, Validators.required],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]]
    });
  }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser || !this.currentUser.userId) {
      this.router.navigate(['/signIn']);
      return;
    }
    this.userId = this.currentUser.userId;
    this.route.queryParams.subscribe(params => {
      this.orderId = +params['orderId'] || null;
      this.cartId = +params['cartId'] || null;
      this.userId = +params['userId'] || this.userId;
      this.loadInitialData();
    });
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private loadInitialData() {
    this.isLoading = true;
    this.error = null;

    if (!this.userId || !this.cartId || !this.orderId) {
      this.error = 'Missing required checkout parameters.';
      this.isLoading = false;
      this.router.navigate(['/cart']);
      return;
    }

    const cartSub = this.cartService.getCart(this.userId).subscribe({
      next: (cart) => {
        this.cart = cart;
        this.cartItems = cart.cartItems || [];
        this.subtotal = this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        this.total = this.subtotal + this.deliveryFee + this.getTaxAmount();
        this.loadUserAddresses();
      },
      error: (err) => {
        this.error = 'Failed to load cart. Please try again.';
        this.isLoading = false;
      }
    });

    this.subscriptions.push(cartSub);
  }

  private loadUserAddresses() {
    this.userAddressService.getUserAddresses(this.userId!).subscribe({
      next: (addresses) => {
        this.userAddresses = addresses;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Failed to load addresses. Please try again.';
        this.isLoading = false;
      }
    });
  }

  selectShippingAddress(address: UserAddressDto) {
    this.selectedShippingAddress = address;
    this.showNewShippingForm = false;
    if (this.useSameAddressForBilling) {
      this.selectedBillingAddress = address;
    }
  }

  selectBillingAddress(address: UserAddressDto) {
    this.selectedBillingAddress = address;
    this.showNewBillingForm = false;
  }

  toggleNewShippingForm() {
    this.showNewShippingForm = !this.showNewShippingForm;
    this.selectedShippingAddress = null;
    this.shippingForm.reset();
  }

  toggleNewBillingForm() {
    this.showNewBillingForm = !this.showNewBillingForm;
    this.selectedBillingAddress = null;
    this.billingForm.reset();
  }

  nextStep() {
    if (this.currentStep === 1) {
      if (this.cartItems.length === 0) {
        this.error = 'Cart is empty. Please add items to proceed.';
        return;
      }
      this.currentStep = 2;
      this.maxCompletedStep = Math.max(this.maxCompletedStep, 1);
    } else if (this.currentStep === 2) {
      if (!this.selectedShippingAddress && this.shippingForm.invalid) {
        this.markFormGroupTouched(this.shippingForm);
        return;
      }
      this.handleShippingAddress().then(() => {
        this.currentStep = 3;
        this.maxCompletedStep = Math.max(this.maxCompletedStep, 2);
      }).catch(err => {
        this.error = 'Failed to process shipping address. Please try again.';
      });
    } else if (this.currentStep === 3) {
      if (!this.useSameAddressForBilling && !this.selectedBillingAddress && this.billingForm.invalid) {
        this.markFormGroupTouched(this.billingForm);
        return;
      }
      this.handleBillingAddress().then(() => {
        this.currentStep = 4;
        this.maxCompletedStep = Math.max(this.maxCompletedStep, 3);
      }).catch(err => {
        this.error = 'Failed to process billing address. Please try again.';
      });
    } else if (this.currentStep === 4) {
      if (this.paymentForm.invalid && this.paymentForm.get('paymentMethod')?.value !== 'EFT') {
        this.markFormGroupTouched(this.paymentForm);
        return;
      }
      this.processPayment();
    }
  }

  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  private async handleShippingAddress() {
  if (this.selectedShippingAddress) {
    const selectAddressDto: SelectAddressDto = {
      useExistingAddress: true,
      userAddressId: this.selectedShippingAddress.userAddressId,
      cityId: this.selectedShippingAddress.cityId,
      provinceId: this.selectedShippingAddress.provinceId
    };
    await this.orderService.selectShippingAddress(this.orderId!, selectAddressDto).toPromise();
  } else if (this.showNewShippingForm && this.shippingForm.valid) {
    const formValue = this.shippingForm.value;
    const newAddressDto: CreateUserAddressDto = {
      streetAddress: formValue.streetAddress,
      suburb: formValue.suburb,
      postalCode: formValue.postalCode,
      cityId: formValue.cityId,
      provinceId: formValue.provinceId,
      isDefault: this.saveShippingAddress
    };

    // Add null check and type assertion
    const savedAddress = await this.userAddressService.createUserAddress(this.userId!, newAddressDto).toPromise();
    if (!savedAddress) {
      throw new Error('Failed to create address');
    }

    const selectAddressDto: SelectAddressDto = {
      useExistingAddress: true,
      userAddressId: savedAddress.userAddressId,
      cityId: savedAddress.cityId,
      provinceId: savedAddress.provinceId
    };

    await this.orderService.selectShippingAddress(this.orderId!, selectAddressDto).toPromise();
    this.userAddresses.push(savedAddress);
    this.selectedShippingAddress = savedAddress;
  }
}


  private async handleBillingAddress() {
  if (this.useSameAddressForBilling && this.selectedShippingAddress) {
    const selectBillingDto: SelectBillingAddressDto = {
      useSameAsShipping: true
    };
    await this.orderService.selectBillingAddress(this.orderId!, selectBillingDto).toPromise();
    this.selectedBillingAddress = this.selectedShippingAddress;
  } else if (this.selectedBillingAddress) {
    const selectBillingDto: SelectBillingAddressDto = {
      useSameAsShipping: false,
      userAddressId: this.selectedBillingAddress.userAddressId
    };
    await this.orderService.selectBillingAddress(this.orderId!, selectBillingDto).toPromise();
  } else if (this.showNewBillingForm && this.billingForm.valid) {
    const formValue = this.billingForm.value;
    const newAddressDto: CreateUserAddressDto = {
      streetAddress: formValue.streetAddress,
      suburb: formValue.suburb,
      postalCode: formValue.postalCode,
      cityId: formValue.cityId,
      provinceId: formValue.provinceId,
      isDefault: this.saveBillingAddress
    };

    // Add null check and type assertion
    const savedAddress = await this.userAddressService.createUserAddress(this.userId!, newAddressDto).toPromise();
    if (!savedAddress) {
      throw new Error('Failed to create address');
    }

    const selectBillingDto: SelectBillingAddressDto = {
      useSameAsShipping: false,
      userAddressId: savedAddress.userAddressId
    };

    await this.orderService.selectBillingAddress(this.orderId!, selectBillingDto).toPromise();
    this.userAddresses.push(savedAddress);
    this.selectedBillingAddress = savedAddress;
  }
}

  private async processPayment() {
    this.isLoading = true;
    this.error = null;

    try {
      const paymentMethod = this.paymentForm.get('paymentMethod')?.value;
      const paymentDto: ProcessPaymentDto = {
        paymentMethod: paymentMethod,
        billingDetails: paymentMethod === 'EFT' ? 'EFT Payment' : JSON.stringify({
          cardholderName: this.paymentForm.get('cardholderName')?.value,
          cardNumber: this.paymentForm.get('cardNumber')?.value,
          expiryMonth: this.paymentForm.get('expiryMonth')?.value,
          expiryYear: this.paymentForm.get('expiryYear')?.value,
          cvv: this.paymentForm.get('cvv')?.value
        }),
        paymentReference: this.orderId!.toString()
      };

      await this.orderService.processPayment(this.orderId!, paymentDto).toPromise();

      const completeCheckoutDto: CompleteCheckoutDto = {
        userId: this.userId!,
        cartId: this.cartId!,
        useExistingShippingAddress: !!this.selectedShippingAddress,
        shippingAddressId: this.selectedShippingAddress?.userAddressId,
        shippingAddress: this.showNewShippingForm && this.shippingForm.valid ? this.shippingForm.value : undefined,
        useSameAddressForBilling: this.useSameAddressForBilling,
        useExistingBillingAddress: !!this.selectedBillingAddress,
        billingAddressId: this.selectedBillingAddress?.userAddressId,
        billingAddress: this.showNewBillingForm && this.billingForm.valid ? this.billingForm.value : undefined,
        paymentMethod: paymentDto.paymentMethod,
        paymentReference: paymentDto.paymentReference,
        customerNotes: ''
      };

      const checkoutResponse = await this.orderService.completeCheckout(completeCheckoutDto).toPromise();

      if (!checkoutResponse) {
      throw new Error('Checkout response is undefined');
      }

      await this.cartService.clearCart(this.cartId!).toPromise();
      localStorage.removeItem(`cart_user_${this.userId}`);
      this.router.navigate(['/order-success'], { queryParams: { orderId: checkoutResponse.orderId } });
    } catch (err) {
      this.error = 'Failed to process payment or complete checkout. Please try again.';
      this.isLoading = false;
    }
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
    });
  }

  getTaxAmount(): number {
    return this.subtotal * this.taxRate;
  }

  getYearOptions(): number[] {
    const currentYear = new Date().getFullYear();
    const years: number[] = [];
    for (let i = 0; i < 10; i++) {
      years.push(currentYear + i);
    }
    return years;
  }

  getFilteredCities(): City[] {
    const provinceId = this.shippingForm.get('provinceId')?.value || this.billingForm.get('provinceId')?.value;
    return this.cities.filter(city => city.provinceId === provinceId);
  }

  getErrorMessage(form: FormGroup, fieldName: string): string {
    const control = form.get(fieldName);
    if (!control) return '';

    if (control.hasError('required')) {
      return 'This field is required';
    }

    switch (fieldName) {
      case 'streetAddress':
        return control.hasError('minlength') ? 'Address must be at least 5 characters' : '';

      case 'postalCode':
        return control.hasError('pattern') ? 'Invalid postal code format' : '';

      case 'cardNumber':
        return control.hasError('pattern') ? 'Invalid card number' : '';

      case 'cvv':
        return control.hasError('pattern') ? 'Invalid CVV' : '';

      case 'cardholderName':
        return control.hasError('pattern') ? 'Invalid cardholder name' : '';

      default:
        return '';
    }
  }


  public navigateToCart() {
    this.router.navigate(['/cart']);
  }

  public navigateToHome() {
    this.router.navigate(['/home']);
  }

  public navigateToCheckout() {
    this.router.navigate(['/checkout']);
  }

  public navigateToShop(): void {
    this.router.navigate(['/shop']);
  }

}
