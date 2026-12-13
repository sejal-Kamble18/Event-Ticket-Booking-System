import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { brand } from "../../config/brand";

type GuideReply = { text: string; href?: string; linkLabel?: string };
type Message = {
  id: number;
  sender: "you" | "guide";
  text: string;
  href?: string;
  linkLabel?: string;
};

const suggestions = [
  "How do I create an event?",
  "How do ticket bookings work?",
  "Can I cancel a booking?",
  "How are payments handled?",
];

function answerQuestion(question: string): GuideReply {
  const text = question.toLowerCase();
  if (/\b(refund|payout|paid|payment|razorpay|upi|venue)\b/.test(text)) {
    return {
      text: "Checkout supports Direct UPI App deep links and Pay at Venue confirmation out of the box, plus Razorpay when backend credentials are configured. This app does not currently provide a refund workflow or organizer payout schedule.",
      href: "/organizer/earnings",
      linkLabel: "Organizer earnings",
    };
  }
  if (/\b(cancel|cancellation)\b/.test(text)) {
    return {
      text: "A signed-in customer can cancel their own confirmed booking before the event starts. The booking is marked cancelled and its tickets are returned to availability. A booking cannot be cancelled twice.",
      href: "/account/bookings",
      linkLabel: "View my bookings",
    };
  }
  if (/\b(book|booking|ticket|attend)\b/.test(text)) {
    return {
      text: "Open a platform event, choose an available ticket type and quantity, then sign in to confirm your booking. Confirmed bookings appear in My Bookings. External Ticketmaster listings stay with their provider and cannot be purchased inside this app.",
      href: "/events",
      linkLabel: "Discover events",
    };
  }
  if (
    /\b(create|publish|organis|organize|event|ticket type|capacity|price)\b/.test(
      text,
    )
  ) {
    return {
      text: "Register or sign in, open Create Event, enter event details, and set ticket types, prices and capacity. Events marked Published appear in discovery. You can edit ticket types before confirmed bookings exist; the organizer workspace shows your events and booking metrics.",
      href: "/organizer/events/new",
      linkLabel: "Create an event",
    };
  }
  if (/\b(discover|search|find|country|city|explore)\b/.test(text)) {
    return {
      text: "Browse events published by organizers in Explore Events. Search and filter by event details, category, date, city and price. External listings are clearly marked and only available for countries the provider documents; the country selector is in the top navigation.",
      href: "/events",
      linkLabel: "Explore events",
    };
  }
  if (
    /\b(account|profile|register|registration|sign ?in|login|password)\b/.test(
      text,
    )
  ) {
    return {
      text: "Create an account with your name and email on the registration page, then sign in to manage your profile and bookings. Organizer event creation requires an authenticated account.",
      href: "/register",
      linkLabel: "Create an account",
    };
  }
  if (/\b(dashboard|attendee|performance|sales|organizer)\b/.test(text)) {
    return {
      text: "The organizer dashboard uses live platform data for your events, confirmed bookings, tickets sold and booking revenue. It does not expose third-party listings as your sales or show payout timelines.",
      href: "/organizer",
      linkLabel: "Open organizer workspace",
    };
  }
  if (/\b(help|human|support|contact|demo)\b/.test(text)) {
    return {
      text: "I’m an automated guide, not a human support agent. This app has a Help Centre but no configured support-ticket or demo-scheduling service. You can use the links here to navigate the available workflows.",
      href: "/help",
      linkLabel: "Help Centre",
    };
  }
  return {
    text: "I don’t have a verified answer for that yet, and I can’t access personal account or payment data. Try one of the suggested questions or open the Help Centre.",
    href: "/help",
    linkLabel: "Help Centre",
  };
}

function ChatBubbleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <circle cx="9.5" cy="12" r="0.8" fill="currentColor" />
      <circle cx="12.5" cy="12" r="0.8" fill="currentColor" />
      <circle cx="15.5" cy="12" r="0.8" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

export function EventGuide() {
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      sender: "guide",
      text: `Hi, I’m Buddy. I can guide you through the features available in ${brand.name}. I’m automated, not human support, and can’t access account details.`,
    },
  ]);
  const nextId = useRef(1);
  const messageEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messageEnd.current?.scrollIntoView?.({ block: "nearest" });
  }, [messages, open]);

  function ask(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    const reply = answerQuestion(trimmed);
    const userMessageId = nextId.current;
    nextId.current += 2;
    setMessages((current) => [
      ...current,
      { id: userMessageId, sender: "you", text: trimmed },
      { id: userMessageId + 1, sender: "guide", ...reply },
    ]);
    setQuestion("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }

  return (
    <div className="event-guide">
      <AnimatePresence>
        {open && (
          <m.section
            id="event-guide-panel"
            className="event-guide-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby="event-guide-title"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: reducedMotion ? 0.12 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <header>
              <div className="flex items-center gap-3">
                <span className="event-guide-avatar" aria-hidden="true">
                  <ChatBubbleIcon />
                </span>
                <div>
                  <p>Automated guide</p>
                  <h2 id="event-guide-title">Buddy</h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close Buddy"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="event-guide-messages" aria-live="polite">
              {messages.map((message) => (
                <m.div
                  key={message.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`event-guide-message ${message.sender}`}
                >
                  <p>{message.text}</p>
                  {message.href && (
                    <Link to={message.href} onClick={() => setOpen(false)}>
                      {message.linkLabel} →
                    </Link>
                  )}
                </m.div>
              ))}
              <div ref={messageEnd} />
            </div>
            {messages.length === 1 && (
              <div
                className="event-guide-suggestions"
                aria-label="Suggested questions"
              >
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => ask(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            <form onSubmit={submit} className="event-guide-form">
              <label htmlFor="event-guide-question" className="sr-only">
                Ask a question
              </label>
              <input
                id="event-guide-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about events or bookings"
                maxLength={300}
              />
              <button type="submit" disabled={!question.trim()}>
                Send
              </button>
            </form>
          </m.section>
        )}
      </AnimatePresence>
      <m.button
        type="button"
        className="event-guide-toggle"
        aria-label={open ? "Close Buddy" : "Buddy"}
        aria-expanded={open}
        aria-controls="event-guide-panel"
        title="Ask Buddy"
        onClick={() => setOpen(!open)}
        whileHover={reducedMotion ? undefined : { scale: 1.06 }}
        whileTap={reducedMotion ? undefined : { scale: 0.94 }}
      >
        {open ? <CloseIcon /> : <ChatBubbleIcon />}
        {!open && (
          <span className="event-guide-badge" aria-hidden="true">
            1
          </span>
        )}
      </m.button>
    </div>
  );
}
