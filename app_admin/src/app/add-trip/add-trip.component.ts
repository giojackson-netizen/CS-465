import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Trip } from '../models/trip';
import { TripDataService } from '../services/trip-data.service';

@Component({
  selector: 'app-add-trip',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './add-trip.component.html'
})
export class AddTripComponent {
  private readonly tripData = inject(TripDataService);
  private readonly router = inject(Router);

  trip: Trip = {
    code: '', name: '', resort: '', length: '',
    start: '', perPerson: '', image: '', description: ''
  };

  readonly editCode = inject(ActivatedRoute).snapshot.paramMap.get('code');
  ready = !this.editCode;
  saving = false;
  error = '';

  ngOnInit(): void {
    if (!this.editCode) return;

    this.tripData.getTrip(this.editCode).subscribe({
      next: trip => {
        this.trip = { ...trip, start: trip.start.slice(0, 10) };
        this.ready = true;
      },
      error: response => {
        this.error = response.error?.message || 'Unable to load this trip.';
      }
    });
  }

  deleteTrip(): void {
    const code = this.editCode;
    if (!code || !this.ready || this.saving) return;
    if (!window.confirm('Delete ' + this.trip.name + ' (' + code + ')?')) return;

    this.saving = true;
    this.error = '';
    this.tripData.deleteTrip(code).subscribe({
      next: () => { void this.router.navigateByUrl('/'); },
      error: response => {
        this.error = response.error?.message || 'Unable to delete this trip.';
        this.saving = false;
      }
    });
  }

  save(form: NgForm): void {
    if (!this.ready || form.invalid || this.saving) return;
    this.saving = true;
    this.error = '';

    const request = this.editCode
      ? this.tripData.updateTrip(this.editCode, this.trip)
      : this.tripData.addTrip(this.trip);

    request.subscribe({
      next: () => { void this.router.navigateByUrl('/'); },
      error: response => {
        this.error = response.error?.message || 'Unable to save the trip. Try again.';
        this.saving = false;
      }
    });
  }
}
