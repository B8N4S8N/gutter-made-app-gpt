import Link from "next/link";
import { MapPin, Users, FileText, ArrowUpRight } from "lucide-react";
import Calculator from "./calculator";
import "./pros.css";
export const metadata = {
  title: "For gutter professionals",
  description:
    "Manage customers, quote cleanings and register your crew for nearby prepaid work.",
};
const join = "/signup?pro=yes";
export default function Pros() {
  return (
    <main className="pros">
      <header>
        <Link href="/" className="mark">
          guttermade
        </Link>
        <Link href="/auth">Sign in</Link>
        <Link className="hot" href={join}>
          Start free <ArrowUpRight size={17} />
        </Link>
      </header>
      <nav>
        <a href="#tools">Tools</a>
        <a href="#jobs">Nearby jobs</a>
        <a href="#plans">Plans</a>
        <a href="#fees">Fees</a>
        <a href="#questions">FAQ</a>
      </nav>
      <section className="pitch">
        <div>
          <small>For gutter professionals</small>
          <h1>
            Run your crew.
            <br />
            <em>Fill the gaps.</em>
          </h1>
          <p>
            Keep your customers, estimates and invoices in one place. Register
            your service area for prepaid gutter cleanings as we open your
            market.
          </p>
          <Link href={join} className="hot">
            Create a free account <ArrowUpRight />
          </Link>
          <p>
            Already registered?{" "}
            <Link href="/company">Open your workspace →</Link>
          </p>
        </div>
      </section>
      <section id="tools">
        <small>Available today</small>
        <h2>From first call to final invoice.</h2>
        <div className="trip">
          {(
            [
              [
                Users,
                "Know who’s due",
                "Save customer details, addresses and the next cleaning date. See who needs a follow-up.",
              ],
              [
                FileText,
                "Quote your own price",
                "Create a cleaning estimate, turn it into an invoice and save or print a PDF for your customer.",
              ],
              [
                MapPin,
                "Draw your service area",
                "Pin your base, set a radius and choose one or two stories. Pause availability whenever you need.",
              ],
            ] as const
          ).map(([Icon, title, body]) => (
            <article key={String(title)}>
              <Icon size={32} />
              <h3>{String(title)}</h3>
              <p>{String(body)}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="jobs">
        <div>
          <small>Coming next · Nearby opportunities</small>
          <h2>
            Three blocks away?
            <br />
            Get first look.
          </h2>
          <p>
            When an eligible cleaning comes in near your working crew, we plan
            to hold it for five minutes. Your crew decides whether to take it
            today. No automatic acceptance.
          </p>
          <p>
            Location sharing will be optional and on shift only. Dispatch, photo
            sign-off and payouts are still in development.
          </p>
        </div>
      </section>
      <section id="plans">
        <small>Proposed marketplace plans</small>
        <h2>See what you’d keep.</h2>
        <p>
          Free accounts are open. Paid plans and job dispatch haven’t launched.
          Job limits are caps, not guaranteed volume.
        </p>
        <Calculator />
        <p>
          GutterGod includes three locations. Each additional location would
          cost $5 per month. Pro and GutterGod get the same two-hour head start
          on standard jobs. Hustler gets one hour.
        </p>
      </section>
      <section id="fees">
        <small>Your customers · Planned online payments</small>
        <h2>5% + $1 per card payment.</h2>
        <p>
          Processing included. On a $200 payment, you’d keep $189. Creating and
          printing invoices is free. The fee would only apply when you collect a
          payment online through GutterMade.
        </p>
        <p>
          Marketplace cleanings use the plan split above. We won’t add the
          invoice fee on top.
        </p>
      </section>
      <section id="questions">
        <small>FAQ</small>
        <h2>Before you sign up</h2>
        {[
          [
            "Do I need approval?",
            "You can use the customer and document tools after confirming your email. Marketplace access requires separate review.",
          ],
          [
            "Can I bid on repairs or installations?",
            "GutterMade only offers gutter cleaning. We don’t sell, assign or take payment for construction work. Check licensing requirements wherever you work.",
          ],
          [
            "Can I bring my team?",
            "Start with one company owner and one service area. Crew invitations, branch permissions and multi-location billing are planned.",
          ],
          [
            "Are automated reminders live?",
            "You can track due dates now. Automated maintenance messages and email campaigns are planned.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Link href={join} className="hot">
          Start free <ArrowUpRight />
        </Link>
      </section>
    </main>
  );
}
