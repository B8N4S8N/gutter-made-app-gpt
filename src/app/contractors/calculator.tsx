"use client";
import { useState } from "react";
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
  ["Free", 0, 50, 10, "1/day · 10/month", "Standard access"],
  ["Hustler", 14, 60, 20, "2/day · 20/month", "1 hour early"],
  ["Pro", 29, 70, Infinity, "Unlimited jobs", "2 hours early"],
  ["GutterGod", 49, 75, Infinity, "Unlimited jobs", "2 hours early"],
] as const;
export default function Calculator() {
  const [values, change] = useState([8, 4, 1, 0, 250]);
  const [one, two, locations, count, average] = values;
  const gross = one * 199 + two * 249,
    own = count * average,
    fee = count * (average * 0.05 + 1);
  const results = plans.map(([, monthly, pct, limit], i) => {
    const cost = monthly + (i === 3 ? 5 * Math.max(0, locations - 3) : 0);
    const reason =
      i !== 3 && locations > 1
        ? "Single location only"
        : one + two > limit
          ? "Over monthly cap"
          : "";
    return { cost, reason, net: (gross * pct) / 100 - cost + own - fee };
  });
  const best = Math.max(...results.filter((x) => !x.reason).map((x) => x.net));
  function field(i: number, label: string, min: number, max: number) {
    return (
      <label key={label}>
        <span>{label}</span>
        <output>{i === 4 ? money(values[i]) : values[i]}</output>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          value={values[i]}
          onChange={(e) =>
            change(values.map((v, j) => (i === j ? Number(e.target.value) : v)))
          }
        />
      </label>
    );
  }
  return (
    <div className="calc">
      <div className="inputs">
        <div>
          <h3>Marketplace cleanings</h3>
          {field(0, "One story · $199", 0, 60)}
          {field(1, "Two stories · $249", 0, 60)}
          {field(2, "Company locations", 1, 50)}
        </div>
        <div id="fees">
          <h3>Your own card payments</h3>
          {field(3, "Payments per month", 0, 100)}
          {field(4, "Average payment", 10, 2000)}
          <p>
            5% + $1 per payment, processing included. You keep{" "}
            <b>{money(own - fee)}</b> after {money(fee)} in fees.
          </p>
        </div>
      </div>
      <div className="tiers" aria-live="polite">
        {plans.map(([name, price, pct, , cap, priority], i) => {
          const { cost, reason, net } = results[i],
            winner = !reason && net === best;
          return (
            <article key={name} className={winner ? "winner" : ""}>
              <small>{winner ? "Highest take-home" : "Monthly plan"}</small>
              <h3>{name}</h3>
              <p>{money(cost)}/mo</p>
              <strong>{reason ? "—" : money(net)}</strong>
              <span>{reason || "Monthly take-home"}</span>
              <ul>
                <li>{pct}% of marketplace sales</li>
                <li>{cap}</li>
                <li>{priority}</li>
                <li>{i === 3 ? "3 locations, then $5 each" : "1 location"}</li>
                <li>
                  {i === 3
                    ? "Unlimited team members"
                    : i === 2
                      ? "3 team members"
                      : "Solo access"}
                </li>
              </ul>
              {i === 3 && cost > price && (
                <span>$49 base + ${cost - price} locations</span>
              )}
            </article>
          );
        })}
      </div>
      <p className="fine">
        Illustration only. Take-home includes marketplace share and your own
        card receipts, less processing on those receipts and monthly plan costs.
        Before expenses and taxes. Assumes daily caps are met. No guaranteed
        jobs. Only free signup is live.
      </p>
      <button className="reset" onClick={() => change([8, 4, 1, 0, 250])}>
        Reset example ↺
      </button>
    </div>
  );
}
