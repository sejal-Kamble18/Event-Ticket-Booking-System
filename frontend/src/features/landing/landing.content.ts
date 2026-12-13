import { brand } from "../../config/brand";
import businessConference from "../../assets/landing/business_conference_networking_1797173694795.jpg";
import charityVolunteers from "../../assets/landing/charity_volunteers_event_1797173696758.jpg";
import communityGathering from "../../assets/landing/community_gathering_hero_1797173693588.jpg";
import concertCrowd from "../../assets/landing/concert-crowd.jpg";
import conferenceAudience from "../../assets/landing/conference-audience.jpg";
import cultureGallery from "../../assets/landing/culture_art_gallery_1797173695623.jpg";
import nightStage from "../../assets/landing/night-stage.jpg";
import sportsRunners from "../../assets/landing/sports_stadium_runners_1797173695528.jpg";
import supportTeam from "../../assets/landing/support_team_collaboration_1797173696403.jpg";

export const media = {
  businessConference,
  charityVolunteers,
  communityGathering,
  concertCrowd,
  conferenceAudience,
  cultureGallery,
  nightStage,
  sportsRunners,
  supportTeam,
} as const;

export const hero = {
  eyebrow: "Event ticketing & booking platform",
  title: "Event Booking made simple",
  copy: "An easy-to-use event ticketing platform with clear pricing, atomic seat inventory, and all the tools organisers need in one connected workspace.",
  primaryAction: "Create Event",
  secondaryAction: "Book A Demo · Coming Soon",
} as const;

export const search = {
  eyebrow: "Find the right room",
  title: "Discover what is happening next.",
  copy: `Search live listings published by organizers on ${brand.name}.`,
} as const;

export const eventPageFeatures = [
  {
    id: "responsive",
    tone: "rose",
    title: "Responsive event page",
    copy: "Guests can browse details and reserve seats smoothly from mobile, tablet, or desktop.",
  },
  {
    id: "access",
    tone: "sky",
    title: "Controlled event visibility",
    copy: "Manage Draft, Published, or Cancelled listings with role-enforced administrator controls.",
  },
  {
    id: "deadline",
    tone: "emerald",
    title: "Live countdown & seat guard",
    copy: "Real-time start guard blocks late bookings automatically and prevents overselling.",
  },
  {
    id: "tiers",
    tone: "violet",
    title: "Multi-tier ticket types",
    copy: "Offer General, Group, and VIP passes with transparent INR pricing per tier.",
  },
  {
    id: "capacity",
    tone: "amber",
    title: "Instant seat top-ups",
    copy: "Add inventory in one click and track remaining capacity in real time.",
  },
  {
    id: "custom",
    tone: "cyan",
    title: "Shareable event pages",
    copy: "Unique event codes, rich descriptions, venue details, and instant link sharing.",
  },
] as const;

export const steps = [
  {
    number: "1",
    title: "Create",
    copy: "Publish an event with a unique event code, venue, date, INR ticket price, and seat capacity.",
  },
  {
    number: "2",
    title: "Customise",
    copy: "Tailor ticket tiers, event descriptions, and visuals—and top up seats anytime from your console.",
  },
  {
    number: "3",
    title: "Promote & Manage",
    copy: "Share your live event link, accept Direct UPI or Pay at Venue bookings, and track attendance.",
  },
] as const;

export const categories = [
  { name: "Business", query: "Business", image: businessConference },
  { name: "Conferences", query: "Conference", image: conferenceAudience },
  { name: "Academic", query: "Education", image: supportTeam },
  { name: "Charity", query: "Charity", image: charityVolunteers },
  { name: "Communities", query: "Communities", image: communityGathering },
  { name: "Sports", query: "Sports", image: sportsRunners },
  { name: "Entertainment", query: "Entertainment", image: nightStage },
  { name: "Music", query: "Music", image: concertCrowd },
  { name: "Culture", query: "Culture", image: cultureGallery },
  { name: "Technology", query: "Technology", image: supportTeam },
  { name: "Hospital & Healthcare", query: "Healthcare", image: charityVolunteers },
  { name: "Food & Drink", query: "Food", image: communityGathering },
] as const;

export const faq = {
  eyebrow: "Clear answers",
  title: "Questions, made easy.",
  items: [
    {
      question: "Who can create and manage platform events?",
      answer:
        "Platform administrators manage event creation, editing, seat additions, and deletion via role-protected endpoints while organizers can review their managed listings.",
    },
    {
      question: "How is seat availability kept accurate under concurrent bookings?",
      answer:
        "Every booking executes inside a serializable database transaction with atomic conditional seat updates, preventing overselling and rejecting bookings once an event starts.",
    },
    {
      question: "How are payments and cancellations handled?",
      answer:
        "Checkout supports key-free Direct UPI App links and Pay at Venue settlement out of the box, plus optional Razorpay verification when configured. Customers can cancel confirmed bookings before event start to restore seats once.",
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
      { label: "Admin portal", href: "/admin" },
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
