import { FormEvent, useEffect, useRef, useState } from "react";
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
  if (/\b(refund|payout|paid|payment|razorpay)\b/.test(text)) {
    return {
      text: "Checkout is processed through Razorpay only when its backend credentials are configured. Payment status is recorded after server verification. This app does not currently provide a refund workflow, organizer payouts or payout timelines, and I cannot view individual payment details.",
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

export function EventGuide() {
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
      {open && (
        <section
          id="event-guide-panel"
          className="event-guide-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="event-guide-title"
        >
          <header>
            <div>
              <p>Buddy · automated help, not human support</p>
              <h2 id="event-guide-title">Buddy</h2>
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
              <div
                key={message.id}
                className={`event-guide-message ${message.sender}`}
              >
                <p>{message.text}</p>
                {message.href && (
                  <Link to={message.href} onClick={() => setOpen(false)}>
                    {message.linkLabel} →
                  </Link>
                )}
              </div>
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
        </section>
      )}
      <button
        type="button"
        className="event-guide-toggle"
        aria-expanded={open}
        aria-controls="event-guide-panel"
        onClick={() => setOpen(!open)}
      >
        <span aria-hidden="true">{open ? "×" : "✦"}</span>{" "}
        {open ? "Close Buddy" : "Buddy"}
      </button>
    </div>
  );
}
