# MotoInterop Passenger Experience Update

This update replaces the former passenger workspace with a journey-first rider dashboard and extends the Django mobility API.

## Passenger experience
- Welcome dashboard with live account-derived journey counts and confirmed wallet balance.
- Destination and pickup search using OpenStreetMap Nominatim, with browser GPS for either endpoint.
- OpenStreetMap map preview and route directions link.
- Four electric motorcycle service classes: Moto Swift, Moto Comfort, Moto Range+ and Moto Utility.
- Indicative fare display with a server-calculated quote stored on the booking.
- Immediate and scheduled pickup.
- Book-for-another-person details (name and Kenyan phone number).
- Journey activity, active booking status, rider/location polling, and journey sharing via the device share sheet or clipboard.
- Completed-trip star ratings stored through a dedicated API.
- Live wallet ledger and M-Pesa STK top-up request through the existing Daraja integration.
- Support tickets created and listed through the existing support API.

## Backend changes
- `MobilityBooking` now stores scheduled pickup, ride class, payment preference, passenger count, book-for-other details and notes.
- Booking API validates the booking-for-another-person phone, future scheduled time and one-passenger motorcycle limit.
- Booking API computes an indicative fare server-side using straight-line distance with a road-distance multiplier and class tariff.
- New `TripRating` model and `POST /api/mobility/bookings/<id>/rating/` endpoint; only the owning passenger may rate a completed journey, once.
- Migration: `api/migrations/0007_passenger_journey_features.py`.

## Install
1. Replace the project with this integrated folder after backing up your local copy.
2. In `backend`, activate your existing virtual environment and run `python manage.py migrate`.
3. In `frontend`, run `npm install` if dependencies are not installed, then `npm run dev`.
4. Start the Django backend in a separate terminal using your existing project command.

## Important operational boundaries
- M-Pesa top-up requests use the existing Daraja STK endpoint. A wallet balance changes only after the verified Safaricom callback. Valid Daraja credentials, callback URL and network reachability are required.
- Booking creation records the payment preference; it does not automatically collect the ride fare. A dedicated ride-payment capture/reconciliation workflow is still required.
- The fare is an indicative estimate, not a guaranteed quote from a live routing/traffic engine. It uses a simple distance approximation and the selected ride class.
- OpenStreetMap Nominatim search is subject to public-service usage policies and rate limits. OpenStreetMap attribution is displayed.
- The map preview is not live turn-by-turn navigation. Driver position is polled from the existing booking-location endpoint when a booking has an assigned rider.
- Journey sharing sends booking details and available rider/location information using the operating system share sheet or clipboard. It is not a public, continuously updating tracking link.
- Ratings are stored against completed bookings.
- A full Vite build and Django runtime tests were not run in this packaging environment: Django is not installed here, and the frontend dependencies are not installed. Changed Python files passed `py_compile`; the migration file also passed syntax compilation.
