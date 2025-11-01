import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CreateUserAddressDto {
  streetAddress: string;
  suburb: string;
  postalCode: string;
  cityId: number;
  provinceId: number;
  isDefault: boolean;
}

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

@Injectable({
  providedIn: 'root'
})
export class UserAddressService {
  private apiUrl = 'https://localhost:7158/api/OnlineStore'; // Updated to use OnlineStore controller

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('currentUserLoggedIn');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${JSON.parse(token).token}` : ''
    });
  }

  // GET: api/OnlineStore/Users/{userId}/Addresses
  getUserAddresses(userId: number): Observable<UserAddressDto[]> {
    return this.http.get<UserAddressDto[]>(
      `${this.apiUrl}/Users/${userId}/Addresses`,
      { headers: this.getHeaders() }
    );
  }

  // POST: api/OnlineStore/Users/{userId}/Addresses
  createUserAddress(userId: number, address: CreateUserAddressDto): Observable<UserAddressDto> {
    return this.http.post<UserAddressDto>(
      `${this.apiUrl}/Users/${userId}/Addresses`,
      address,
      { headers: this.getHeaders() }
    );
  }

  // GET: api/OnlineStore/Users/{userId}/Addresses/{addressId}
  getUserAddress(userId: number, addressId: number): Observable<UserAddressDto> {
    return this.http.get<UserAddressDto>(
      `${this.apiUrl}/Users/${userId}/Addresses/${addressId}`,
      { headers: this.getHeaders() }
    );
  }

  // Legacy support - maintaining the old interface signature
  createAddress(address: UserAddress): Observable<UserAddress> {
    console.warn('createAddress with UserAddress interface is deprecated, use createUserAddress instead');

    const createDto: CreateUserAddressDto = {
      streetAddress: address.streetAddress,
      suburb: address.suburb,
      postalCode: address.postalCode,
      cityId: address.cityId,
      provinceId: address.provinceId,
      isDefault: address.isDefault || false
    };

    return this.createUserAddress(address.userId, createDto) as Observable<any>;
  }
}

// Legacy interface for backwards compatibility
export interface UserAddress {
  userId: number;
  streetAddress: string;
  suburb: string;
  postalCode: string;
  cityId: number;
  cityName?: string;
  provinceId: number;
  provinceName?: string;
  countryId: number;
  countryName?: string;
  isDefault?: boolean;
}
