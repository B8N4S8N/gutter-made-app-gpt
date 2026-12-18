"use client";
import { useState, useEffect, useRef } from "react";
import { ArrowRight, Check, Clock3, RotateCcw } from "lucide-react";
const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const steps = ["Lead", "Quote", "Invoice", "Paid"];
export function Tour() {
  const [step, set] = useState(0);
  return (
    <div className="demo">
      <div className="spread">
        <b>Sales pipeline</b>
        <span>Interactive example</span>
      </div>
      <div className="spread figures">
        <div>
          <span>{step === 3 ? "Collected" : "Open value"}</span>
          <strong key={step}>{money(step === 3 ? 250 : 1200)}</strong>
        </div>
        <svg viewBox="0 0 200 70" aria-hidden>
          <defs>
            <linearGradient id="fade" x2="0" y2="1">
              <stop stopColor="#ff701e" stopOpacity=".4" />
              <stop offset="1" stopColor="#ff701e" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            fill="url(#fade)"
            d="M0 60L30 44L53 50L85 27L113 38L135 18L158 23L196 5V70H0Z"
          />
          <path
            key={step}
            className="draw"
            fill="none"
            stroke="#ff721c"
            strokeWidth="3"
            d="M0 60L30 44L53 50L85 27L113 38L135 18L158 23L196 5"
          />
        </svg>
      </div>
      <div className="steps">
        {steps.map((s, i) => (
          <button key={s} aria-pressed={i === step} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className="sample" key={step}>
        <div className="spread">
          <b>Maple Street</b>
          <b>$250</b>
        </div>
        <p>
          {
            [
              "New lead · Two-story cleaning",
              "Estimate ready · Follow up Friday",
              "Invoice open · Payment due",
              "Check recorded · Balance $0",
            ][step]
          }
        </p>
        <button onClick={() => set((step + 1) % 4)}>
          {
            [
              "Create estimate",
              "Convert to invoice",
              "Record check",
              "Restart demo",
            ][step]
          }
          {step === 3 ? <RotateCcw /> : <ArrowRight />}
        </button>
      </div>
      <div className="spread rowPro">
        <Clock3 />
        Oak Avenue <span>Follow up</span>
        <b>$400</b>
      </div>
      <div className="spread rowPro">
        <Check />
        Pine Lane <span>Scheduled</span>
        <b>$550</b>
      </div>
    </div>
  );
}
const plans = [
  ["Free", 0, 50, 10, "1 per day · 10 per month", "Standard access"],
  ["Hustler", 19, 60, 20, "2 per day · 20 per month", "1 hour early"],
  ["Pro", 49, 70, Infinity, "Unlimited marketplace jobs", "2 hours early"],
  ["Elite", 99, 80, Infinity, "Unlimited marketplace jobs", "2 hours early"],
  [
    "GutterGod",
    199,
    90,
    Infinity,
    "Unlimited marketplace jobs",
    "2 hours early",
  ],
] as const;

type Plan = (typeof plans)[number];
function Tier({ plan, index }: { plan: Plan; index: number }) {
  const [name, base, pct, limit, cap, priority] = plan;
  const [one, setOne] = useState(1),
    [two, setTwo] = useState(3);
  const gross = one * 199 + two * 249,
    share = (gross * (100 - pct)) / 100,
    monthly = base;
  const [cards, setCards] = useState(0),
    [average, setAverage] = useState(250);
  const receipts = cards * average,
    processing = cards * (average * 0.05 + 1);
  const net = gross - share - monthly + receipts - processing;
  function slider(
    label: string,
    value: number,
    other: number,
    set: (v: number) => void,
    max = Math.min(limit - other, 100),
  ) {
    return (
      <label>
        {label}
        <b>{value}</b>
        <input
          type="range"
          aria-label={name + " " + label}
          min={0}
          disabled={limit === other}
          max={max}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
    );
  }
  return (
    <article className={index === 2 ? "winner" : ""}>
      <small>
        {
          [
            "Weekend work",
            "Steady side work",
            "Small crews",
            "Growing teams",
            "Multiple crews",
          ][index]
        }
      </small>
      <h3>{name}</h3>
      <strong>
        ${base}
        <span> / month</span>
      </strong>
      <ul>
        <li>Keep {pct}% of each cleaning</li>
        <li>{cap}</li>
        <li>Job access · {priority}</li>
        <li>Customer records & follow-ups</li>
        <li>Estimates & invoices</li>
        <li>
          {
            [
              "Manual follow-ups · No AI",
              "Email & text campaigns",
              "Campaigns + AI receptionist",
              "Pro + route planning & reports",
              "Elite + multi-location dispatch",
            ][index]
          }
        </li>
        <li>
          {
            [
              "Solo · 1 location",
              "Solo · 1 location",
              "3 users · 1 location",
              "10 users · 1 location",
              "25 users · 3 locations",
            ][index]
          }
        </li>
      </ul>
      <div className="mix">
        <b>
          {one + two}
          {Number.isFinite(limit) ? " of " + limit : ""} jobs / month
        </b>
        {slider("1 story · $199", one, two, setOne)}
        {slider("2 stories · $249", two, one, setTwo)}
        {one + two === limit && (
          <p className="fine">
            At the monthly cap. Lower one count to raise the other.
          </p>
        )}
        <details>
          <summary>Own card sales</summary>
          <p className="fine">
            Optional · 5% + $1 per payment, processing included. No marketplace
            split.
          </p>
          {slider("Payments", cards, 0, setCards, 100)}
          <label>
            Average · {money(average)}
            <input
              type="range"
              min={10}
              max={2000}
              value={average}
              onChange={(e) => setAverage(Number(e.target.value))}
            />
          </label>
        </details>
        <button
          className="reset"
          onClick={() => {
            setCards(0);
            setAverage(250);
            setOne(1);
            setTwo(3);
          }}
        >
          Reset mix ↺
        </button>
      </div>
      <div className="receipt" aria-live="polite">
        <div>
          Gross <b>{money(gross + receipts)}</b>
        </div>
        <div>
          Job fee ({100 - pct}%) <b>−{money(share)}</b>
        </div>
        {cards > 0 && (
          <div>
            Processing <b>−{money(processing)}</b>
          </div>
        )}
        <div>
          Membership <b>−{money(monthly)}</b>
        </div>
        <small>Monthly net after fees</small>
        <strong>{money(net)}</strong>
      </div>
      <a className="start" href="/signup?pro=yes">
        {index ? "Start on Free" : "Start free"} ↗
      </a>
    </article>
  );
}
export function Pricing() {
  return (
    <>
      <p className="fine">
        Adjust each card independently. Add your own card payments separately.
        Net excludes labor, fuel, insurance and taxes. Job availability varies.
        Daily limits apply.
      </p>
      <div className="tiers">
        {plans.map((plan, index) => (
          <Tier key={plan[0]} plan={plan} index={index} />
        ))}
      </div>
      <p className="fine">
        Compare up to 100 jobs of each height on unlimited plans. Only Free is
        open for enrollment.
      </p>
    </>
  );
}
const stories = [
  [
    "Business line",
    "On a ladder when the phone rings?",
    "Let the call go. Your AI receptionist picks up on your business line. By the time you’re back at the truck, you’ve got a name, an address and a good time to call.",
    "Incoming call · Jamie Reed",
    "10 seconds · No answer",
    "AI receptionist · What can we help with?",
    "Jamie Reed · Two stories on Oak St. Call after 4 PM.",
  ],
  [
    "Automatic follow-up",
    "Remember that quote from last fall?",
    "They said “maybe in spring.” When the first downpour hits, put your estimate back in their inbox with a simple question.",
    "Oct 14 · Estimate sent · $249",
    "Mar 12 · Spring follow-up",
    "Jamie, want us to clear those downspouts before the next storm?",
    "Jamie replied · Can you do Friday?",
  ],
  [
    "Email & text campaigns",
    "Still texting past customers one at a time?",
    "Reach the customers who opted in and tagged themselves as veterans. Write one offer and preview each personalized message before it goes out.",
    "Audience · Veterans",
    "Email subscribers · 24 selected",
    "Jim, thank you for serving. Book November 11 for 30% off.",
    "Campaign scheduled · Nov 11, 8 AM",
  ],
  [
    "Dispatch & messaging",
    "Who’s coming, and when?",
    "Give homeowners a name and a way to reach the crew as soon as someone accepts the cleaning. Keep calls and messages tied to the job.",
    "Oak St · Prepaid cleaning",
    "Armando accepted · 9:14 AM",
    "Armando will be there within 48 hours. Call or message to pick a time.",
    "Jamie · Tomorrow at 10 works for me.",
  ],
  [
    "Field notes",
    "What did you find up there?",
    "Talk through the job from your truck. Review the notes and set the next service date while the details are fresh.",
    "Voice note · 12 seconds",
    "Rear downspout cleared. Dog in yard. Call before opening gate.",
    "Access note · Call before entry",
    "Service reminder · Six months",
  ],
  [
    "Routes",
    "Why cross town twice?",
    "Group nearby cleanings before the trucks leave. Fit an extra stop between two houses on the same block.",
    "Friday · 3 cleanings",
    "Oak Street → Hill Road → Oak Street",
    "Group the Oak Street jobs",
    "Crew 1 · Both Oak Street stops before lunch",
  ],
  [
    "Photos & sign-off",
    "Show them what came out.",
    "Your customer is at work. Send the before and after photos, collect their sign-off and keep the proof with the job.",
    "Maple Street · 2 stories",
    "Before · Downspout blocked",
    "After · Water flowing freely",
    "Homeowner approved · 3:18 PM",
  ],
  [
    "Crew dashboard",
    "What’s booked? Who still owes you?",
    "See the week across your crews. Find the invoice that needs a call before you close up Friday.",
    "Friday · 2 crews",
    "Scheduled · 6 stops",
    "Completed · 5 of 6",
    "Oak Avenue · $199 outstanding",
  ],
];
function Story({ item }: { item: string[] }) {
  const [step, set] = useState(0);
  const [tag, title, copy, ...frames] = item;
  const ref = useRef<HTMLDivElement>(null);
  const [visible, show] = useState(false),
    [paused, pause] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => show(entry.isIntersecting && entry.intersectionRatio >= 0.5),
      { threshold: 0.5 },
    );
    if (ref.current) watch.observe(ref.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      pause(true);
    return () => watch.disconnect();
  }, []);
  const last = step === frames.length - 1;
  useEffect(() => {
    if (!visible || paused || last) return;
    const timer = setTimeout(() => set((s) => s + 1), 3200);
    return () => clearTimeout(timer);
  }, [visible, paused, last, step]);
  return (
    <section className="gmStory">
      <div>
        <small>{tag}</small>
        <h2>{title}</h2>
        <p>{copy}</p>
      </div>
      <div
        ref={ref}
        className="gmScreen"
        role="group"
        aria-label={tag + " preview"}
      >
        <small>
          Product preview · {step + 1} / {frames.length}
        </small>
        <div className="gmFeed">
          {frames.slice(0, step + 1).map((line, i) => (
            <div key={line} className={i === step ? "gmActive" : ""}>
              <span>0{i + 1}</span>
              {line}
            </div>
          ))}
        </div>
        <progress max={frames.length} value={step + 1} />
        <div className="spread">
          <button
            className="start"
            onClick={() => {
              if (last) {
                set(0);
                pause(false);
              } else pause(!paused);
            }}
          >
            {last ? "Replay ↺" : paused ? "Play ▶" : "Pause Ⅱ"}
          </button>
          <button
            onClick={() => {
              pause(true);
              set(last ? 0 : step + 1);
            }}
          >
            {last ? "Start over" : "Next step →"}
          </button>
        </div>
      </div>
    </section>
  );
}
export function Stories() {
  return (
    <>
      {stories.map((item) => (
        <Story key={item[0]} item={item} />
      ))}
    </>
  );
}
export function Opportunity() {
  const [quotes, setQuotes] = useState(10),
    [won, setWon] = useState(2),
    [price, setPrice] = useState(225);
  return (
    <section className="gmStory" id="missed">
      <div>
        <small>Your own customers · Free CRM</small>
        <h2>How much work is sitting in your texts?</h2>
        <p>
          Think of the estimates you sent last month that never got a yes or a
          no. How many might book if you called again?
        </p>
        <p>
          Open your follow-up list each morning. See who’s due, what you quoted
          and which invoices still need collecting. You set the price and keep
          the full amount when you collect cash or checks.
        </p>
        <a className="start" href="/signup?pro=yes">
          Track my first quote ↗
        </a>
      </div>
      <div className="gmScreen mix">
        <small>Follow-up calculator</small>
        <label>
          Unanswered quotes <b>{quotes}</b>
          <input
            type="range"
            min="0"
            max="50"
            value={quotes}
            onChange={(e) => {
              setQuotes(+e.target.value);
              setWon(Math.min(won, +e.target.value));
            }}
          />
        </label>
        <label>
          Jobs you could recover <b>{won}</b>
          <input
            type="range"
            min="0"
            max={quotes}
            disabled={!quotes}
            value={won}
            onChange={(e) => setWon(+e.target.value)}
          />
        </label>
        <label>
          Average quote <b>{money(price)}</b>
          <input
            type="range"
            min="50"
            max="750"
            step="5"
            value={price}
            onChange={(e) => setPrice(+e.target.value)}
          />
        </label>
        <div aria-live="polite">
          <h2>
            <em>{money(won * price)}</em>
          </h2>
          in potential bookings
        </div>
        <p className="fine">
          Your scenario, before labor and expenses. No marketplace jobs
          required.
        </p>
      </div>
    </section>
  );
}
