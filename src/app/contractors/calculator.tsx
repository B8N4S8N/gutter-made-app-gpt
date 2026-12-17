"use client";
import { useState } from "react";
export default function Calculator() {
  const [two, toggle] = useState(false);
  return (
    <>
      <div className="switches">
        {["One story · $199", "Two stories · $249"].map((label, i) => (
          <button
            key={i}
            aria-pressed={two === !!i}
            onClick={() => toggle(!!i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="tiers" aria-live="polite">
        {(
          [
            ["Free", 0, 50, "1/day · 10/month"],
            ["Hustler", 14, 60, "2/day · 20/month"],
            ["Pro", 29, 70, "Unlimited"],
            ["GutterGod", 49, 75, "Unlimited"],
          ] as const
        ).map(([name, price, pct, limit]) => (
          <article key={name}>
            <h3>{name}</h3>
            <p>${price}/month</p>
            <strong>${(((two ? 249 : 199) * pct) / 100).toFixed(2)}</strong>
            <p>{pct}% per cleaning</p>
            {limit}
          </article>
        ))}
      </div>
    </>
  );
}
