import { Injectable, inject } from '@angular/core';
import type { NewRideInput, Review, Ride, RideFilters, User } from '../types';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class RidesService {
  private readonly api = inject(ApiService);

  async listRides(f: RideFilters = {}): Promise<Ride[]> {
    const params: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(f)) {
      if (value !== undefined && value !== null && value !== '') {
        params[key] = value;
      }
    }
    return await this.api.rides.list(params);
  }

  async getRide(id: string): Promise<Ride | null> {
    return await this.api.rides.get(id);
  }

  async getReviews(driverId: string): Promise<Review[]> {
    return await this.api.rides.reviews(driverId);
  }

  async createReview(driverId: string, authorName: string, rating: number, comment = ''): Promise<Review> {
    return await this.api.rides.createReview(driverId, authorName, rating, comment);
  }

  async createRide(input: NewRideInput, _driver?: User): Promise<Ride> {
    return await this.api.rides.create(input);
  }

  async listMyRides(_userId?: string): Promise<Ride[]> {
    return await this.api.rides.mine();
  }

  async cancelRide(rideId: string, _userId?: string): Promise<void> {
    return await this.api.rides.cancel(rideId);
  }
}