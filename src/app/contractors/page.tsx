import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDown,
  Route,
  Mail,
  Camera,
  Users,
  ChartNoAxesCombined,
  FileCheck,
  CalendarDays,
} from "lucide-react";
import Calculator, { Tour } from "./calculator";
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
          <a href="#plans">Plans & earnings</a>
          <a href="#faq">FAQ</a>
        </nav>
        <Link href="/auth">Sign in</Link>
        <Start />
      </header>
      <div className="miniNav">
        <a href="#tour">Demo</a>
        <a href="#jobs">Jobs</a>
        <a href="#plans">Calculator</a>
        <a href="#faq">FAQ</a>
      </div>
      <section className="front" id="tour">
        <div>
          <small>CRM for gutter companies</small>
          <h1>
            Win the job.
            <br />
            Keep the
            <br />
            <em>customer.</em>
          </h1>
          <p>
            Turn a missed call into a quote, a quote into a paid invoice, and
            this fall’s cleaning into next spring’s work.
          </p>
          <div className="actions">
            <Start />
            <a href="#plans">
              Calculate earnings <ArrowDown size={16} />
            </a>
          </div>
          <span>Free workspace · No credit card required</span>
        </div>
        <Tour />
      </section>
      <section className="workflows">
        <small>From the truck to the office</small>
        <h2>
          What’s slipping through
          <br /> the cracks?
        </h2>
        <div className="three">
          {(
            [
              [
                CalendarDays,
                "“I forgot to call them back.”",
                "Add a lead from your phone. Save the property notes, quote value and next call date. Open Due to see today’s follow-ups.",
              ],
              [
                FileCheck,
                "“Did they pay that invoice?”",
                "Turn your estimate into a printable invoice. Record cash or a check and see the unpaid balance across your company.",
              ],
              [
                ChartNoAxesCombined,
                "“What’s next week worth?”",
                "Filter the pipeline by Scheduled and review each job’s value and next action date. Keep completed work out of your open total.",
              ],
            ] as const
          ).map(([Icon, h, b]) => (
            <article key={h}>
              <Icon />
              <h3>{h}</h3>
              <p>{b}</p>
            </article>
          ))}
        </div>
        <Link href="/company">Open your workspace ↗</Link>
      </section>
      <section id="jobs">
        <div>
          <small>Marketplace · Registration open</small>
          <h2>
            One more job.
            <br />
            Same neighborhood.
          </h2>
          <p>
            Set a 5–100 mile radius, choose the home heights you service and
            pause availability whenever you need.
          </p>
          <p>
            Once dispatch launches, eligible crews sharing location on shift
            could get a five-minute hold on a nearby prepaid cleaning. Take it
            or pass. You decide.
          </p>
          <Start />
        </div>
      </section>
      <section>
        <small>Planned features · In development</small>
        <h2>More ways to fill the calendar.</h2>
        <div className="road">
          {(
            [
              [
                Mail,
                "Bring customers back",
                "Seasonal email campaigns, automated maintenance reminders, drip sequences and review requests.",
              ],
              [
                Route,
                "Cut windshield time",
                "Nearby holds, route planning and crew scheduling across locations.",
              ],
              [
                Camera,
                "Close out work in the field",
                "Job messaging, multiple completion photos, homeowner sign-off and payout tracking.",
              ],
              [
                Users,
                "Grow beyond one truck",
                "Crew logins, branch permissions, company reporting, referral rewards and recurring services.",
              ],
            ] as const
          ).map(([Icon, title, copy]) => (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="plans">
        <small>Proposed memberships · Earnings calculator</small>
        <h2>Which plan pays you more?</h2>
        <p>
          Try a month of marketplace cleanings. Compare the same workload across
          plans, then add payments from customers you brought in yourself.
        </p>
        <Calculator />
      </section>
      <section id="faq">
        <small>Before you join</small>
        <h2>Good questions.</h2>
        {[
          [
            "What can I use for free right now?",
            "Company profiles, customer search, maintenance dates, sales stages, job notes, follow-ups, estimates, printable invoices and offline payment records. Set up your service area separately in the contractor hub.",
          ],
          [
            "Can I get paid through GutterMade today?",
            "Online processing and marketplace payouts are still in development. Today you collect payment directly. Recording cash or checks is free.",
          ],
          [
            "Who sets the price?",
            "Quote your own cleaning customers at your own price. Planned marketplace rates are $199 for one story and $249 for two, prepaid by the homeowner. No extra invoice processing fee on marketplace jobs.",
          ],
          [
            "Do I need approval or a license?",
            "Confirm your email to use the CRM. Marketplace eligibility is reviewed separately. Check local licensing and insurance rules. GutterMade only offers cleaning, never installation or repairs.",
          ],
          [
            "Can my whole team join?",
            "Today each workspace has one owner and one service area. Planned Pro accounts include three team members. GutterGod adds unlimited team members and three locations, then $5 monthly per extra location.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>
        <h2>Give every lead a next step.</h2>
        <Start />
      </footer>
    </main>
  );
}
