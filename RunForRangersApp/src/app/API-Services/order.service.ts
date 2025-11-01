import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

// Initial Order DTOs
export interface CreateInitialOrderDto {
  userId: number;
  cartId: number;
}

export interface InitialOrderResponseDto {
  orderId: number;
  userId: number;
  cartId: number;
  orderStatusId: number;
  orderStatusName: string;
  createdAt: Date;
  message: string;
}

// Address Selection DTOs
export interface SelectAddressDto {
  useExistingAddress: boolean;
  userAddressId?: number;
  streetAddress?: string;
  suburb?: string;
  postalCode?: string;
  cityId: number;
  provinceId: number;
}

export interface SelectBillingAddressDto {
  useSameAsShipping: boolean;
  userAddressId?: number;
}

export interface AddressSelectionResponseDto {
  orderId: number;
  shippingAddressId: number;
  deliveryAmount: number;
  totalAmount: number;
  orderStatusId: number;
  message: string;
}

// Payment DTOs
export interface ProcessPaymentDto {
  paymentMethod: string;
  billingDetails: string;
  paymentReference?: string;
}

export interface UpdatePaymentDto {
  paymentMethod: string;
  billingDetails: string;
  paymentReference?: string;
  paymentStatus: string;
}

export interface PaymentUpdateResponseDto {
  orderId: number;
  invoiceId: number;
  invoiceNumber: string;
  orderStatusId: number;
  totalAmountPaid: number;
  paymentDate: Date;
  message: string;
}

// Complete Checkout DTOs
export interface CreateUserAddressDto {
  streetAddress: string;
  suburb: string;
  postalCode: string;
  cityId: number;
  provinceId: number;
  isDefault: boolean;
}

export interface CompleteCheckoutDto {
  userId: number;
  cartId: number;
  useExistingShippingAddress: boolean;
  shippingAddressId?: number;
  shippingAddress?: CreateUserAddressDto;
  useSameAddressForBilling: boolean;
  useExistingBillingAddress: boolean;
  billingAddressId?: number;
  billingAddress?: CreateUserAddressDto;
  paymentMethod: string;
  paymentReference?: string;
  customerNotes?: string;
}

export interface CheckoutAddressDto {
  addressId: number;
  streetAddress: string;
  suburb: string;
  postalCode: string;
  cityId: number;
  provinceId: number;
  countryId: number;
}

export interface CheckoutOrderItemDto {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productColorId: number;
  productSizeId: number;
}

export interface CompleteCheckoutResponseDto {
  orderId: number;
  orderNumber: string;
  userId: number;
  cartId: number;
  orderStatus: string;
  orderStatusId: number;
  shippingAddress: CheckoutAddressDto;
  billingAddressId?: number;
  useSameAddressForBilling: boolean;
  subTotal: number;
  deliveryFee: number;
  taxAmount: number;
  totalAmount: number;
  invoiceId: number;
  invoiceNumber: string;
  orderItems: CheckoutOrderItemDto[];
  paymentMethod: string;
  paymentReference: string;
  paymentStatus: string;
  orderDate: Date;
  paymentDate: Date;
  message: string;
}

// Order Response DTO
export interface UserAddressDto {
  userAddressId: number;
  streetAddress: string;
  suburb: string;
  postalCode: string;
  cityId: number;
  cityName: string;
  provinceId: number;
  provinceName: string;
  countryId: number;
  countryName: string;
  isDefault: boolean;
}

export interface OrderResponseDto {
  orderId: number;
  userId: number;
  cartId: number;
  shippingAddressId: number;
  billingAddressId?: number;
  orderStatusId: number;
  orderStatusName: string;
  orderInvoiceId: number;
  deliveryAmountId: number;
  deliveryAmount: number;
  totalAmount: number;
  createdAt: Date;
  shippingAddress: UserAddressDto;
  billingAddress?: UserAddressDto;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'https://localhost:7158/api/OnlineStore';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('currentUserLoggedIn');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${JSON.parse(token).token}` : ''
    });
  }

  // POST: api/OnlineStore/InitialOrder
  createInitialOrder(dto: CreateInitialOrderDto): Observable<InitialOrderResponseDto> {
    return this.http.post<InitialOrderResponseDto>(
      `${this.apiUrl}/InitialOrder`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  // GET: api/OnlineStore/Orders/{id}
  getOrder(orderId: number): Observable<OrderResponseDto> {
    return this.http.get<OrderResponseDto>(
      `${this.apiUrl}/Orders/${orderId}`,
      { headers: this.getHeaders() }
    );
  }

  // POST: api/OnlineStore/Orders/{orderId}/SelectShippingAddress
  selectShippingAddress(orderId: number, dto: SelectAddressDto): Observable<AddressSelectionResponseDto> {
    return this.http.post<AddressSelectionResponseDto>(
      `${this.apiUrl}/Orders/${orderId}/SelectShippingAddress`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  // POST: api/OnlineStore/Orders/{orderId}/SelectBillingAddress
  selectBillingAddress(orderId: number, dto: SelectBillingAddressDto): Observable<AddressSelectionResponseDto> {
    return this.http.post<AddressSelectionResponseDto>(
      `${this.apiUrl}/Orders/${orderId}/SelectBillingAddress`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  // POST: api/OnlineStore/Orders/{orderId}/ProcessPayment
  processPayment(orderId: number, dto: ProcessPaymentDto): Observable<PaymentUpdateResponseDto> {
    return this.http.post<PaymentUpdateResponseDto>(
      `${this.apiUrl}/Orders/${orderId}/ProcessPayment`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  // PUT: api/OnlineStore/Orders/{orderId}/ProcessPayment
  updatePayment(orderId: number, dto: UpdatePaymentDto): Observable<PaymentUpdateResponseDto> {
    return this.http.put<PaymentUpdateResponseDto>(
      `${this.apiUrl}/Orders/${orderId}/ProcessPayment`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  // POST: api/OnlineStore/CompleteCheckout
  completeCheckout(dto: CompleteCheckoutDto): Observable<CompleteCheckoutResponseDto> {
    return this.http.post<CompleteCheckoutResponseDto>(
      `${this.apiUrl}/CompleteCheckout`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  // Legacy methods to maintain backwards compatibility
  createOrder(order: any): Observable<any> {
    // This could map to completeCheckout or createInitialOrder depending on your needs
    console.warn('createOrder is deprecated, use completeCheckout or createInitialOrder instead');
    return this.completeCheckout(order);
  }

  updateOrderStatus(orderId: number, orderStatusId: number): Observable<any> {
    console.warn('updateOrderStatus may need backend implementation for direct status updates');
    // This might need a separate endpoint on your backend
    return this.http.put(`${this.apiUrl}/Orders/${orderId}/status`,
      { orderStatusId },
      { headers: this.getHeaders() }
    );
  }

  updatePaymentStatus(orderId: number, paymentStatusId: number): Observable<any> {
    console.warn('updatePaymentStatus should use updatePayment method instead');
    // Map to the new payment update structure
    return this.updatePayment(orderId, {
      paymentMethod: 'Unknown',
      billingDetails: 'Status update',
      paymentStatus: paymentStatusId.toString()
    });
  }

  getAllOrders(): Observable<OrderResponseDto[]> {
    console.warn('getAllOrders may need backend implementation');
    return this.http.get<OrderResponseDto[]>(`${this.apiUrl}/GetAllOrders`, { headers: this.getHeaders() });
  }

  getOrderStatuses(): Observable<any[]> {
    console.warn('getOrderStatuses may need backend implementation');
    return this.http.get<any[]>(`${this.apiUrl}/GetOrderStatuses`, { headers: this.getHeaders() });
  }

  getPaymentStatuses(): Observable<any[]> {
    console.warn('getPaymentStatuses may need backend implementation');
    return this.http.get<any[]>(`${this.apiUrl}/GetPaymentStatuses`, { headers: this.getHeaders() });
  }
}
