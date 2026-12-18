import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { Opportunity, Tour, Pricing, Stories } from "./calculator";
import "./pros.css";
export const metadata = {
  title: "Gutter cleaning CRM for contractors",
  description:
    "Track leads, quote cleanings, manage invoices and bring past customers back. Start your GutterMade company workspace for free.",
};
function Start() {
  return (
    <Link className="start" href="/signup?pro=yes">
      Start free <ArrowUpRight size={18} />
    </Link>
  );
}
export default function Contractors() {
  return (
    <main className="pros">
      <header>
        <Link className="brandPro" href="/">
          guttermade
        </Link>
        <nav>
          <a href="#tour">Product tour</a>
          <a href="#jobs">Marketplace</a>
          <a href="#plans">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <Link href="/auth">Sign in</Link>
        <Start />
      </header>
      <div className="miniNav">
        <a href="#tour">Demo</a>
        <a href="#jobs">Jobs</a>
        <a href="#plans">Pricing</a>
        <a href="#faq">FAQ</a>
      </div>
      <section className="front">
        <div>
          <small>Born in the gutters · CRM for gutter crews</small>
          <h1>
            You quoted it.
            <br />
            Who called
            <br />
            <em>back?</em>
          </h1>
          <p>
            You quoted a two-story cleaning on Monday. They said “try me
            Friday.” Put the price, property notes and callback date in one
            place so Friday’s work doesn’t get buried in your texts.
          </p>
          <div className="actions">
            <Start />
            <a href="#missed">
              See what’s at stake <ArrowDown size={16} />
            </a>
          </div>
          <span>Free workspace · No credit card required</span>
        </div>
        <Tour />
      </section>
      <Opportunity />
      <section id="jobs">
        <small>Marketplace · Contractor registration</small>
        <h2>
          Already on
          <br />
          the block?
          <br />
          <em>Pick up another.</em>
        </h2>
        <p>
          You’ve got an hour before your next stop. What would a prepaid
          cleaning two streets over be worth? Compare your payout below, then
          register your service area. We’re recruiting crews before dispatch
          opens.
        </p>
        <a className="start" href="#plans">
          Run the numbers ↓
        </a>
      </section>
      <div id="tour" style={{ scrollMarginTop: 114 }}>
        <Stories />
      </div>
      <section id="plans">
        <small>Marketplace · Compare proposed plans</small>
        <h2>
          Which plan <em>pays off?</em>
        </h2>
        <p>
          Would a higher payout cover the monthly fee? Try the same mix of one-
          and two-story homes on each plan. See what lands in your pocket before
          fuel, labor and taxes.
        </p>
        <Pricing />
      </section>

      <section id="faq">
        <small>Contractor FAQ</small>
        <h2>Before you sign up</h2>
        {[
          [
            "What do I get when I sign up?",
            "Your free workspace includes customer records, follow-ups, maintenance dates, estimates, printable invoices and cash or check records. One owner, one service area. No credit card required.",
          ],
          [
            "Can I take a marketplace job today?",
            "Registration is open. Dispatch and payouts aren’t active yet. Choose your service radius and home heights when you register. Marketplace eligibility is reviewed separately.",
          ],
          [
            "Who sets my prices?",
            "You set your own rates for your customers. Marketplace cleanings are priced at $199 for one story and $249 for two. Your plan determines your share. There’s no second processing fee on marketplace work.",
          ],
          [
            "How do I collect payment?",
            "Collect directly and log cash or checks for free. Your own card payments are priced separately from marketplace work. Online payments and paid subscriptions are not enabled.",
          ],
          [
            "Does this cover installs and repairs?",
            "The marketplace covers gutter cleaning only. Check the licensing and insurance requirements for your area.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>
        <small>GutterMade for contractors</small>
        <h2>Start with one open quote.</h2>
        <Start />
      </footer>
    </main>
  );
}
