import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  IDelivery,
  IDeliveryStatus,
  ICourier,
  IDeliveryAddress,
  IDeliveryFee,
  IProvince,
  ICity,
  ISuburb,
  ICountry,
  IOrder,
  IUser
} from '../Interfaces/idelivery';

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
  private baseUrl = 'https://localhost:7158/api';

  constructor(private http: HttpClient) { }

  // Delivery Status Operations
  getDeliveryStatuses(): Observable<IDeliveryStatus[]> {
    return this.http.get<IDeliveryStatus[]>(`${this.baseUrl}/GetDeliveryStatuses`);
  }

  createDeliveryStatus(deliveryStatus: IDeliveryStatus): Observable<IDeliveryStatus> {
    return this.http.post<IDeliveryStatus>(`${this.baseUrl}/CreateDeliveryStatus`, deliveryStatus);
  }

  updateDeliveryStatus(id: number, deliveryStatus: IDeliveryStatus): Observable<any> {
    return this.http.post(`${this.baseUrl}/UpdateDeliveryStatus/${id}`, deliveryStatus);
  }

  // Delivery Management Operations
  getDeliveryById(id: number): Observable<IDelivery> {
    return this.http.get<IDelivery>(`${this.baseUrl}/GetDeliveryById/${id}`);
  }

  getAllDeliveries(): Observable<IDelivery[]> {
    return this.http.get<IDelivery[]>(`${this.baseUrl}/GetDeliveries`);
  }

  createDelivery(delivery: IDelivery): Observable<IDelivery> {
    return this.http.post<IDelivery>(`${this.baseUrl}/CreateDelivery`, delivery);
  }

  getDeliveryFeeByProvince(provinceId: number): Observable<IDeliveryFee> {
    return this.http.get<IDeliveryFee>(`${this.baseUrl}/GetDeliveryFeeByProvince/${provinceId}`);
  }

  // Courier Management Operations
  getCourierById(id: number): Observable<ICourier> {
    return this.http.get<ICourier>(`${this.baseUrl}/GetCourierById/${id}`);
  }

  createCourier(courier: ICourier): Observable<ICourier> {
    return this.http.post<ICourier>(`${this.baseUrl}/CreateCourier`, courier);
  }

  getAllCouriers(): Observable<ICourier[]> {
    return this.http.get<ICourier[]>(`${this.baseUrl}/GetCouriers`);
  }

  // Search and Filter Operations
  searchDeliveriesByStatus(status: string): Observable<IDelivery[]> {
    return this.http.get<IDelivery[]>(`${this.baseUrl}/SearchByStatus/${status}`);
  }

  filterDeliveriesByStatus(status: string): Observable<IDelivery[]> {
    return this.http.get<IDelivery[]>(`${this.baseUrl}/FilterByStatus?status=${status}`);
  }

  filterDeliveriesByDateRange(startDate: Date, endDate: Date): Observable<IDelivery[]> {
    const startDateStr = startDate.toISOString();
    const endDateStr = endDate.toISOString();
    return this.http.get<IDelivery[]>(`${this.baseUrl}/FilterByDateRange?startDate=${startDateStr}&endDate=${endDateStr}`);
  }

  filterDeliveriesByCourier(courierId: number): Observable<IDelivery[]> {
    return this.http.get<IDelivery[]>(`${this.baseUrl}/FilterByCourier/${courierId}`);
  }

  // Utility methods
  generateTrackingNumber(): string {
    return 'TRK' + Date.now() + Math.floor(Math.random() * 1000);
  }

  // Note: Delete operation not available in current backend API
  deleteDelivery(id: number): Observable<any> {
    // Since your backend doesn't have a delete endpoint, this is a placeholder
    // You would need to add a DELETE endpoint in your backend controller
    return this.http.delete(`${this.baseUrl}/DeleteDelivery/${id}`);
  }

  // Note: Update operation not available in current backend API
  updateDelivery(delivery: IDelivery): Observable<IDelivery> {
    // Since your backend doesn't have an update endpoint, this is a placeholder
    // You would need to add a PUT endpoint in your backend controller
    return this.http.put<IDelivery>(`${this.baseUrl}/UpdateDelivery`, delivery);
  }

  // Legacy methods for backward compatibility
  getDeliveriesByStatus(status: string): Observable<IDelivery[]> {
    return this.filterDeliveriesByStatus(status);
  }

  searchDeliveries(searchTerm: string): Observable<IDelivery[]> {
    return this.searchDeliveriesByStatus(searchTerm);
  }

  getDeliveriesByDateRange(startDate: Date, endDate: Date): Observable<IDelivery[]> {
    return this.filterDeliveriesByDateRange(startDate, endDate);
  }

  trackDelivery(trackingNumber: string): Observable<IDelivery> {
    // Implementation would depend on additional backend endpoint
    // For now, return search by tracking number if implemented
    return this.http.get<IDelivery>(`${this.baseUrl}/TrackDelivery/${trackingNumber}`);
  }

  // Courier management methods (updateCourier and deleteCourier)
  updateCourier(courier: ICourier): Observable<ICourier> {
    return this.http.put<ICourier>(`${this.baseUrl}/UpdateCourier/${courier.courierId}`, courier);
  }

  deleteCourier(courierId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/DeleteCourier/${courierId}`);
  }

  // Order management methods
  getAllOrders(): Observable<IOrder[]> {
    return this.http.get<IOrder[]>(`${this.baseUrl}/GetAllOrders`);
  }

  getOrdersWithoutDeliveries(): Observable<IOrder[]> {
    return this.http.get<IOrder[]>(`${this.baseUrl}/GetOrdersWithoutDeliveries`);
  }

  createDeliveryFromOrder(orderId: number): Observable<IDelivery> {
    return this.http.post<IDelivery>(`${this.baseUrl}/CreateDeliveryFromOrder/${orderId}`, {});
  }

  updateWaybill(deliveryId: number, waybill: string): Observable<IDelivery> {
    return this.http.put<IDelivery>(`${this.baseUrl}/UpdateWaybill/${deliveryId}`, { waybill });
  }

  assignCourier(deliveryId: number, courierId: number): Observable<IDelivery> {
    return this.http.put<IDelivery>(`${this.baseUrl}/AssignCourier/${deliveryId}`, { courierId });
  }

  // Province and City Management for Address Operations
  getAllProvinces(): Observable<IProvince[]> {
    return this.http.get<IProvince[]>(`${this.baseUrl}/Province/GetAllProvinces`);
  }

  getProvinceById(provinceId: number): Observable<IProvince> {
    return this.http.get<IProvince>(`${this.baseUrl}/GetProvince/${provinceId}`);
  }

  getCitiesByProvince(provinceId: number): Observable<ICity[]> {
    return this.http.get<ICity[]>(`${this.baseUrl}/City/GetCitiesByProvince?provinceId=${provinceId}`);
  }

  getCityById(cityId: number): Observable<ICity> {
    return this.http.get<ICity>(`${this.baseUrl}/GetCity/${cityId}`);
  }

  getAllCities(): Observable<ICity[]> {
    return this.http.get<ICity[]>(`${this.baseUrl}/City/GetAllCities`);
  }

  getAllCountries(): Observable<ICountry[]> {
    return this.http.get<ICountry[]>(`${this.baseUrl}/Country/GetAllCountries`);
  }

  getCountryById(countryId: number): Observable<ICountry> {
    return this.http.get<ICountry>(`${this.baseUrl}/GetCountry/${countryId}`);
  }
}
