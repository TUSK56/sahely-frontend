export interface BookingBase {
  id: string;
  propertyName: string;
  propertyInfo: string;
  image: string;
  hostName: string;
  hostAvatar: string;
  rating: number;
  dateRange: string;
  guestsInfo: string;
  price: number;
}

export interface ActiveBooking extends BookingBase {
  statusNote: string;
  showRateGuest?: boolean;
}

export interface PastBooking extends BookingBase {
  statusNote: string;
  guestRating?: number;
  starsEarned?: number;
  showRateGuest?: boolean;
}
