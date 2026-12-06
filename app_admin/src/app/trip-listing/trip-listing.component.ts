import { Component, OnInit, inject } from '@angular/core';
import { Trip } from '../models/trip';
import { TripCardComponent } from '../trip-card/trip-card.component';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [TripCardComponent],
  templateUrl: './trip-listing.component.html'
})
export class TripListingComponent implements OnInit {
  private readonly tripData = inject(TripDataService);
  trips: Trip[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.tripData.getTrips().subscribe({
      next: trips => {
        this.trips = trips;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load trips. Check the Express server and API proxy.';
        this.loading = false;
      }
    });
  }
}
