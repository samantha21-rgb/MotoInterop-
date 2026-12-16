# MotoInterop Rider App rebuild

The STK-003 Rider / Motorcycle Owner and STK-004 Driver / Ride Provider workspace routes now open the same dedicated ride-hailing rider console.

## Rider workflow
- Online/offline availability uses `PATCH /api/mobility/driver-profile/`.
- Rider profile onboarding uses `POST /api/mobility/driver-profile/`.
- Passenger ride requests load from `GET /api/mobility/bookings/` and refresh every five seconds.
- New request alerts appear in-app; browser notifications are requested when the rider goes online.
- Accept, arrival and completion use the existing booking action endpoint.
- During an assigned trip, GPS is watched and posted to the booking location-ping endpoint.
- Active trip shows passenger identity, phone contact when authorized, route preview, trip milestones and completion OTP.
- Earnings are calculated from completed booking records. No payout or M-Pesa settlement is claimed.

## Backend access
`BookingListCreateView` now returns the open dispatch queue for authenticated accounts with role `DRIVER` or `RIDER` only when they have a mobility driver profile. Acceptance still requires an approved, online and available driver profile.

## Important limits
- Account approval remains controlled by platform operations.
- Browser notification permission and GPS permission must be granted.
- The route map is a Google Maps embed/directions link, not in-app turn-by-turn navigation.
- Live rider position is shared through the existing location-ping API while a trip is active.
- Rider-to-passenger chat, in-app call relay, payment settlement and real push notification infrastructure are not implemented by this change.
- The front-end production build and browser QA still need to be run locally after `npm install`.
