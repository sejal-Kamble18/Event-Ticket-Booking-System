import { brand } from "../../config/brand";

export const hero = {
  eyebrow: "A clearer way to bring people together",
  title: "Event Booking made simple",
  copy: "An easy-to-use event booking platform with clear event details and connected tools for organisers. Create, publish and manage events from one workspace.",
  primaryAction: "Create Event",
  secondaryAction: "Book A Demo · Coming Soon",
} as const;
export const search = {
  eyebrow: "Find the right room",
  title: "Discover what is happening next.",
  copy: `Search live listings published by organizers on ${brand.name}.`,
} as const;
export const steps = [
  {
    number: "01",
    title: "Create your account",
    copy: "Register with your name, email and password, then sign in. Google sign-in is not currently available.",
  },
  {
    number: "02",
    title: "Create your event",
    copy: "Enter the event name, category, venue, city, date, and the details attendees need.",
  },
  {
    number: "03",
    title: "Set tickets and capacity",
    copy: "Add ticket types with their own prices and capacities before confirmed bookings begin.",
  },
  {
    number: "04",
    title: "Publish and share",
    copy: "Choose Published to make the event discoverable, then share its event page.",
  },
  {
    number: "05",
    title: "Manage bookings",
    copy: "Attendees book available tickets while signed in. Review attendee bookings and keep availability up to date from your organizer workspace.",
  },
  {
    number: "06",
    title: "Track payments and performance",
    copy: "The dashboard reports confirmed bookings, tickets sold, and booking revenue. Razorpay checkout is available only when configured; organizer payout timing is not provided by this app.",
  },
] as const;
export const categories = [
  {
    name: "Charity",
    query: "Charity",
    image:
      "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Education",
    query: "Education",
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Hospital & Healthcare",
    query: "Healthcare",
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Culture",
    query: "Culture",
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Entertainment",
    query: "Entertainment",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Business",
    query: "Business",
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Communities",
    query: "Communities",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Conferences",
    query: "Conference",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Sports",
    query: "Sports",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Music",
    query: "Music",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Technology",
    query: "Technology",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=960&q=85",
  },
  {
    name: "Food & Drink",
    query: "Food",
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=960&q=85",
  },
] as const;
export const faq = {
  eyebrow: "Clear answers",
  title: "Questions, made easy.",
  items: [
    {
      question: "Can anyone create an event?",
      answer:
        "Registered users can create and manage events they own. Platform administrators retain global moderation permissions.",
    },
    {
      question: "How is availability kept accurate?",
      answer:
        "Seat availability is reserved by the backend inside a database transaction, so the availability you see is always supplied by the platform.",
    },
    {
      question: "How are payments handled?",
      answer:
        "Razorpay orders and payment signatures are verified by the server. Checkout becomes available only when Razorpay credentials are configured for the environment.",
    },
  ],
} as const;
export const footerGroups = [
  {
    title: "Discover",
    links: [
      { label: "Explore events", href: "/events" },
      { label: "Categories", href: "/categories" },
    ],
  },
  {
    title: "Organise",
    links: [
      { label: "Create event", href: "/organizer/events/new" },
      { label: "Organizer workspace", href: "/organizer" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help centre", href: "/help" },
      { label: "Contact", href: "/contact" },
    ],
  },
] as const;
