import DispatchRefresh from "./dispatch-refresh";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../auth/actions";
import Link from "next/link";

async function account() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user?.email_confirmed_at) redirect("/auth");
  const { data: p } = await db
    .from("gm_profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!p) redirect("/auth?error=Profile+unavailable");
  return { db, p };
}
import Area from "./area";
import { admin, configured, payments, price } from "./pay";
import {
  LayoutDashboard,
  MapPinned,
  ClipboardList,
  LogOut,
} from "lucide-react";
function result(status: string): never {
  redirect("/dashboard?result=" + status);
}
async function claim(form: FormData) {
  "use server";
  const { db, p } = await account();
  if (p.role !== "contractor") result("failed");
  const { data, error } = await db.rpc("gm_claim", {
    job: String(form.get("job")),
  });
  result(error ? "failed" : data ? "claimed" : "unavailable");
}
async function save(f: FormData) {
  "use server";
  const { p, db } = await account();
  const get = (key: string) => String(f.get(key) ?? "").trim();
  const id = get("id");
  if (p.role === "owner") {
    const { error } = await db.rpc("gm_review", {
      person: id,
      decision: get("decision") === "yes",
    });
    result(error ? "failed" : "saved");
  }
  if (get("remove") && p.role === "homeowner") {
    const { error } = await db
      .from("gm_requests")
      .delete()
      .eq("id", id)
      .select()
      .single();
    result(error ? "failed" : "removed");
  }
  if (!get("lat") || !get("lng")) result("pin");
  const pin = { lat: +get("lat"), lng: +get("lng"), zip: get("zip") };
  const { error } =
    p.role === "contractor"
      ? await db
          .from("gm_profiles")
          .update({
            ...pin,
            phone: get("phone"),
            heights: +get("heights"),
            miles: +get("miles"),
            available: f.has("available"),
          })
          .eq("id", p.id)
      : await db.from("gm_requests").insert({
          ...pin,
          address: get("address"),
          stories: +get("stories"),
        });
  result(error ? (error.code === "23505" ? "duplicate" : "failed") : "saved");
}
async function pay(f: FormData) {
  "use server";
  const { p, db } = await account();
  if (!configured() || p.role !== "homeowner") result("failed");
  const { data: r } = await db
    .from("gm_requests")
    .select("*")
    .eq("customer", p.id)
    .eq("id", String(f.get("id")))
    .is("paid_at", null)
    .single();
  const { data: matches } = await db.rpc("gm_covered");
  if (!r || !matches?.includes(r.id)) result("failed");
  const stripe = payments();
  const origin = "https://guttermade-platform.vercel.app/dashboard";
  if (r.stripe_session) {
    const old = await stripe.checkout.sessions.retrieve(r.stripe_session);
    if (old.status === "open" && old.url) redirect(old.url);
    if (old.status !== "expired") result("processing");
  }
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      payment_method_types: ["card"],
      metadata: { gm: r.id },
      success_url: origin + "?result=processing",
      cancel_url: origin,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: price(r.stories) * 100,
            product_data: { name: r.stories + "-story gutter cleaning" },
          },
        },
      ],
    },
    { idempotencyKey: r.id + "-" + (r.stripe_session || "first") },
  );
  const update = admin()
    .from("gm_requests")
    .update({ stripe_session: session.id })
    .eq("id", r.id)
    .is("paid_at", null);
  const { error } = await (
    r.stripe_session
      ? update.eq("stripe_session", r.stripe_session)
      : update.is("stripe_session", null)
  )
    .select("id")
    .single();
  if (error || !session.url) result("failed");
  redirect(session.url);
}
const feedback: Record<string, string> = {
  claimed: "Job accepted. Check your deadline below.",
  unavailable: "This offer is no longer available. Refresh for current jobs.",
  saved: "Changes saved.",
  removed: "Request removed.",
  pin: "Select a pin on the map first.",
  failed: "Could not complete that action. Check the details and retry.",
  duplicate: "You already have a request for this ZIP and height.",
  processing: "Check the payment status below. Refresh if it is still pending.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { p, db } = await account();
  const offers =
    p.role === "contractor" && p.approved ? await db.rpc("gm_dispatch") : null;
  const owner = p.role === "owner",
    pro = p.role === "contractor";
  const { data: rows } = await db
    .from("gm_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  const { data: pros } = owner
    ? await db.from("gm_profiles").select("*").eq("role", "contractor")
    : { data: [] };
  const { data: matches } = await db.rpc("gm_covered");
  const companies = owner
    ? (await db.from("gm_companies").select("*")).data
    : [];
  if (!rows || !pros || !matches) throw Error("Dashboard unavailable");
  const days = Array.from({ length: 7 }, (_, i) =>
    new Date(new Date().getTime() - (6 - i) * 86400000)
      .toISOString()
      .slice(0, 10),
  );
  const counts = days.map(
    (d) => rows.filter((r) => r.created_at.startsWith(d)).length,
  );
  const notice = feedback[(await searchParams).result || ""];
  const paid = rows.filter((r) => r.paid_at);
  const metrics = pro
    ? {
        Application: p.approved
          ? "Approved"
          : p.miles
            ? "In review"
            : "Start here",
        Radius: p.miles ? p.miles + " mi" : "—",
        Stories: p.heights === 2 ? "1 + 2" : p.heights || "—",
        Availability: p.available ? "Open" : "Paused",
      }
    : {
        Requests: rows.length,
        "In range": rows.filter((r) => matches.includes(r.id)).length,
        Prepaid: paid.length,
        [owner ? "Contractors" : "Paid total"]: owner
          ? pros.length
          : "$" + paid.reduce((a, r) => a + price(r.stories), 0),
      };
  return (
    <div className="night desk">
      <aside>
        <Link href="/" className="logo">
          guttermade
        </Link>
        <nav>
          <a href="#overview">
            <LayoutDashboard />
            Overview
          </a>
          <a href="#setup">
            <MapPinned />
            {owner ? "Contractors" : pro ? "Coverage" : "Request service"}
          </a>
          <a href="#records">
            <ClipboardList />
            {pro ? "Application" : "Requests"}
          </a>
        </nav>
        <form action={logout}>
          <button aria-label="Sign out">
            <LogOut size={18} /> Sign out
          </button>
        </form>
      </aside>
      <main id="overview">
        <small>{p.role} / Overview</small>
        <h1>
          {owner ? "Operations" : pro ? "Contractor hub" : "My cleanings"}
        </h1>
        <p>
          Welcome, {p.full_name}.{" "}
          {pro
            ? "Set where you work and which homes you take."
            : owner
              ? "Showing the latest 500 requests."
              : "Prepay in full at booking. Joining the waitlist is free."}
        </p>
        {notice && <article role="status">{notice}</article>}
        {pro && (
          <article>
            <Link href="/company">Open company workspace →</Link>
            <p>Customers, maintenance dates, estimates and invoices</p>
          </article>
        )}
        <section className="stats">
          {Object.entries(metrics).map(([key, value]) => (
            <article key={key}>
              <small>{key}</small>
              <strong>{value}</strong>
            </article>
          ))}
        </section>
        {owner && (
          <article>
            <h2>Request activity</h2>
            <p>Last seven days · UTC</p>
            <div className="bars">
              {days.map((d, i) => (
                <div key={d}>
                  {counts[i]}
                  <i
                    style={{
                      height: (108 * counts[i]) / Math.max(1, ...counts),
                    }}
                  />
                  {d.slice(5)}
                </div>
              ))}
            </div>
          </article>
        )}
        <section className="columns">
          <article id="setup">
            {owner ? (
              <>
                <h2>Contractor review</h2>
                {!pros.length && <p>No applications yet.</p>}
                {pros.map((c) => (
                  <form key={c.id} action={save} className="entry">
                    <b>
                      {c.full_name} · {c.approved ? "Approved" : "Pending"}
                      {companies
                        ?.filter((x) => x.principal === c.id)
                        .map((x) => (
                          <span key={x.id} style={{ display: "block" }}>
                            {" "}
                            {x.state} · Registry {x.registry || "—"} · CCB{" "}
                            {x.ccb || "—"} (self-reported){" "}
                            {x.state === "OR" && (
                              <>
                                <a href="https://sos.oregon.gov/business/public-information-data/pages/active-business-registration-search.aspx">
                                  Business lookup ↗
                                </a>{" "}
                                ·{" "}
                                <a href="https://data.oregon.gov/business/CCB-Active-Licenses/g77e-6bhs">
                                  CCB lookup ↗
                                </a>
                              </>
                            )}
                          </span>
                        ))}
                    </b>
                    <p>
                      {companies?.find((x) => x.principal === c.id)?.name ||
                        c.business}{" "}
                      {c.phone}
                    </p>
                    {c.miles ? (
                      <>
                        <a
                          href={
                            "https://www.openstreetmap.org/?mlat=" +
                            c.lat +
                            "&mlon=" +
                            c.lng
                          }
                        >
                          {c.zip} · {c.miles} mi ↗
                        </a>
                        <p>
                          {c.heights === 2 ? "Both heights" : "One story"} ·{" "}
                          {c.available ? "Available" : "Paused"}
                        </p>
                      </>
                    ) : (
                      <p>Awaiting service area</p>
                    )}
                    <input type="hidden" name="id" value={c.id} />
                    <button
                      disabled={!c.miles && !c.approved}
                      name="decision"
                      value={c.approved ? "no" : "yes"}
                    >
                      {c.approved ? "Suspend" : "Approve"}
                    </button>
                  </form>
                ))}
              </>
            ) : (
              <form action={save}>
                <h2>{pro ? "Service area" : "Request a cleaning"}</h2>
                {pro ? (
                  <>
                    <Link href="/company">
                      Company profile, customers & invoices →
                    </Link>
                    <label>
                      Mobile number
                      <input
                        type="tel"
                        name="phone"
                        required
                        minLength={10}
                        maxLength={25}
                        defaultValue={p.phone || ""}
                      />
                    </label>
                  </>
                ) : (
                  <label>
                    Street, city and state
                    <input
                      name="address"
                      required
                      minLength={6}
                      maxLength={200}
                    />
                  </label>
                )}
                <label>
                  ZIP code
                  <input
                    name="zip"
                    required
                    defaultValue={p.zip || ""}
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                  />
                </label>
                <Area lat={p.lat} lng={p.lng} miles={p.miles} pro={pro} />
                <label>
                  {pro ? "Homes I service" : "Home height"}
                  <select
                    name={pro ? "heights" : "stories"}
                    defaultValue={p.heights || 1}
                  >
                    <option value="1">
                      {pro ? "One story only" : "One story · $199"}
                    </option>
                    <option value="2">
                      {pro ? "One and two stories" : "Two stories · $249"}
                    </option>
                  </select>
                </label>
                {pro && (
                  <label className="confirm">
                    <input
                      type="checkbox"
                      name="available"
                      defaultChecked={p.available}
                    />{" "}
                    Open to new jobs
                  </label>
                )}
                <button>
                  {pro ? "Save coverage" : "Check coverage & save"}
                </button>
              </form>
            )}
          </article>
          <article id="records">
            {pro ? (
              <>
                <h2>Application progress</h2>
                <progress
                  max={3}
                  value={1 + Number(!!p.miles) + Number(p.approved)}
                />
                <p>✓ Email verified</p>
                <p>{p.miles ? "✓" : "02"} Contact and coverage</p>
                <p>{p.approved ? "✓" : "03"} Owner approval</p>
                <hr />
                <h2>Cleaning offers</h2>
                {offers && !offers.error && <DispatchRefresh />}
                {offers?.data?.map(
                  (j: {
                    job_id: string;
                    street: string | null;
                    area: string;
                    height: number;
                    payable: number;
                    deadline: string | null;
                  }) => (
                    <div className="entry" key={j.job_id}>
                      <h3>{j.street || "ZIP " + j.area}</h3>
                      <p>
                        {j.height} story · Your share $
                        {(j.payable / 100).toFixed(2)}
                      </p>
                      {j.deadline ? (
                        <p>Finish by {new Date(j.deadline).toUTCString()}</p>
                      ) : (
                        <form action={claim}>
                          <button name="job" value={j.job_id}>
                            Accept · finish within 48 hours
                          </button>
                        </form>
                      )}
                    </div>
                  ),
                )}
                {!offers?.data?.length && <p>No active offers.</p>}
                <p>
                  Homeowners prepay for service. Only accept work you can finish
                  within 48 hours.
                </p>
                <p>
                  Plan to take completion photos for homeowner review. Payouts
                  are not enabled.
                </p>
              </>
            ) : (
              <>
                <h2>{owner ? "Service requests" : "Request history"}</h2>
                {!rows.length && (
                  <p>
                    No requests yet. Saved homes and payment status will appear
                    here.
                  </p>
                )}
                {rows.map((r) => {
                  const covered = matches.includes(r.id);
                  return (
                    <div key={r.id} className="entry">
                      <small>
                        {r.created_at.slice(0, 10)} · {r.zip}
                      </small>
                      <h3>{r.address || "ZIP only"}</h3>
                      <p>
                        {r.stories}-story · ${price(r.stories)} ·{" "}
                        {r.paid_at
                          ? r.due_at
                            ? "Assigned to " +
                              r.assigned_name +
                              " · Due " +
                              new Date(r.due_at).toUTCString()
                            : "Paid · awaiting assignment"
                          : !r.address
                            ? "Remove and add your address to check coverage"
                            : !covered
                              ? "Waitlisted · no local coverage"
                              : !configured()
                                ? "In range · checkout opening soon"
                                : "Payment due"}
                      </p>
                      {!owner && !r.paid_at && (
                        <form action={pay}>
                          <input type="hidden" name="id" value={r.id} />
                          {covered && configured() && (
                            <button>Prepay ${price(r.stories)}</button>
                          )}
                          {!r.stripe_session && (
                            <button
                              className="quiet"
                              formAction={save}
                              name="remove"
                              value="yes"
                            >
                              Remove request
                            </button>
                          )}
                        </form>
                      )}
                    </div>
                  );
                })}
              </>
            )}
          </article>
        </section>
      </main>
    </div>
  );
}
