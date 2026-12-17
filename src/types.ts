export type Expense = {
  id: string;
  title: string;
  amount: number;
};

export type Booking = {
  id: string;
  title: string;
  detail: string;
};

export type ItineraryItem = {
  id: string;
  time: string;
  title: string;
  note: string;
};

export type Trip = {
  id: string;
  destination: string;
  country: string;
  date: string;
  days: number;
  image: string;
  budget: number;
  expenses: Expense[];
  bookings: Booking[];
  itinerary: ItineraryItem[];
  checklist: { id: string; label: string; done: boolean }[];
};

export type Profile = {
  name: string;
  email: string;
};
