import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Print from "./print";
import "./work.css";
async function session() {
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user?.email_confirmed_at) redirect("/auth");
  const { data: company } = await db
    .from("gm_companies")
    .select("*")
    .eq("principal", user.id)
    .single();
  if (!company) redirect("/dashboard");
  return { company, db };
}
async function save(form: FormData) {
  "use server";
  const { company, db } = await session();
  const get = (k: string) => String(form.get(k) || "").trim();
  const action = get("action"),
    id = get("id");
  const contact = {
    name: get("name"),
    email: get("email") || null,
    phone: get("phone") || null,
    address: get("address") || null,
    next_service: get("date") || null,
  };
  const result =
    action === "company"
      ? await db
          .from("gm_companies")
          .update({
            name: get("name"),
            state: get("state").toUpperCase() || null,
            registry: get("registry") || null,
            ccb: get("ccb") || null,
          })
          .eq("id", company.id)
          .select()
          .single()
      : action === "convert"
        ? await db
            .from("gm_documents")
            .update({ kind: "Invoice" })
            .eq("company", company.id)
            .eq("id", id)
            .eq("kind", "Estimate")
            .select()
            .single()
        : action === "document"
          ? await db
              .from("gm_documents")
              .insert({
                company: company.id,
                contact: id,
                kind: get("kind"),
                cents: Math.round(Number(get("amount")) * 100),
              })
              .select()
              .single()
          : id
            ? await db
                .from("gm_contacts")
                .update(contact)
                .eq("company", company.id)
                .eq("id", id)
                .select()
                .single()
            : await db
                .from("gm_contacts")
                .insert({ ...contact, company: company.id })
                .select()
                .single();
  redirect(
    "/company?" +
      (result.error
        ? "failed=yes"
        : action === "convert" || action === "document"
          ? "doc=" + result.data.id
          : "saved=yes"),
  );
}
export default async function Company({
  searchParams,
}: {
  searchParams: Promise<{
    doc?: string;
    edit?: string;
    failed?: string;
    saved?: string;
    q?: string;
  }>;
}) {
  const { db, company: c } = await session(),
    params = await searchParams;
  const { data: contacts } = await db
    .from("gm_contacts")
    .select("*")
    .eq("company", c.id)
    .order("next_service", { nullsFirst: false });
  const { data: docs } = await db
    .from("gm_documents")
    .select("*")
    .eq("company", c.id)
    .order("created_at", { ascending: false });
  if (!contacts || !docs) throw Error("Workspace unavailable");
  const doc = docs.find((d) => d.id === params.doc);
  const edit = contacts.find((x) => x.id === params.edit);
  const today = new Date().toISOString().slice(0, 10);
  const money = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(n / 100);
  if (doc) {
    const x = contacts.find((x) => x.id === doc.contact);
    return (
      <main className="night workspace sheet">
        <Link href="/company">← Workspace</Link>
        <article>
          <small>{c.name}</small>
          <h1>{doc.kind}</h1>
          <p>
            #{doc.id.slice(0, 8)} · {doc.created_at.slice(0, 10)}
          </p>
          <hr />
          <h2>{x.name}</h2>
          <p>
            {x.address}
            <br />
            {x.email} {x.phone}
          </p>
          <hr />
          <h2>Gutter cleaning · {money(doc.cents)}</h2>
          <p>
            Issued by {c.name}. Contact the provider directly for scheduling and
            payment.
          </p>
        </article>
        <Print />
        {doc.kind === "Estimate" && (
          <form action={save}>
            <input type="hidden" name="id" value={doc.id} />
            <button name="action" value="convert">
              Convert to invoice
            </button>
          </form>
        )}
      </main>
    );
  }
  return (
    <main className="night workspace">
      <header>
        <Link href="/dashboard">← Contractor hub</Link>
        <Link href="/contractors#plans">{c.plan} plan ↗</Link>
      </header>
      <h1>{c.name}</h1>
      <p>
        {contacts.length} customers ·{" "}
        {
          contacts.filter((x) => x.next_service && x.next_service <= today)
            .length
        }{" "}
        due for follow-up · {docs.length} documents
      </p>
      {params.failed && (
        <p role="alert">Couldn’t save. Check your entries and retry.</p>
      )}
      {params.saved && <p role="status">Saved.</p>}
      <details>
        <summary>Company profile & registration</summary>
        <form action={save}>
          <label>
            Company name
            <input name="name" required maxLength={100} defaultValue={c.name} />
          </label>
          <label>
            State abbreviation
            <input
              name="state"
              maxLength={2}
              pattern="[a-zA-Z]{2}"
              defaultValue={c.state || ""}
            />
          </label>
          <label>
            Business registry number (optional)
            <input
              name="registry"
              maxLength={30}
              defaultValue={c.registry || ""}
            />
          </label>
          <label>
            Oregon CCB number (optional)
            <input
              name="ccb"
              pattern="[0-9]{1,12}"
              defaultValue={c.ccb || ""}
            />
          </label>
          <p>
            Changing company details pauses marketplace approval for review.
            Registration numbers are self-reported. Marketplace work is limited
            to cleaning.
          </p>
          <button name="action" value="company">
            Save company
          </button>
        </form>
      </details>
      <section className="columns">
        <article>
          <h2>Customers</h2>
          <form>
            <label>
              Find a customer
              <input name="q" type="search" defaultValue={params.q} />
            </label>
            <button>Search</button>
          </form>
          {params.q && <Link href="/company">Clear search</Link>}
          {contacts
            .filter((x) =>
              x.name.toLowerCase().includes((params.q || "").toLowerCase()),
            )
            .map((x) => (
              <div className="entry" key={x.id}>
                <b>{x.name}</b>
                <p>
                  {x.address}
                  <br />
                  {x.phone} {x.email}
                </p>
                {x.next_service && (
                  <p>
                    {x.next_service <= today ? "Due" : "Next visit"} ·{" "}
                    {x.next_service}
                  </p>
                )}
                <Link href={"/company?edit=" + x.id + "#customer"}>
                  Edit customer →
                </Link>
                <details>
                  <summary>Create document</summary>
                  <form action={save}>
                    <input name="id" type="hidden" value={x.id} />
                    <label>
                      Gutter cleaning
                      <select name="kind">
                        <option>Estimate</option>
                        <option>Invoice</option>
                      </select>
                    </label>
                    <label>
                      Total ($)
                      <input
                        required
                        type="number"
                        name="amount"
                        min="1"
                        step=".01"
                        max="999999.99"
                      />
                    </label>
                    <button name="action" value="document">
                      Create document
                    </button>
                  </form>
                </details>
              </div>
            ))}
          {!contacts.length && (
            <p>Add a customer to prepare your first estimate.</p>
          )}
        </article>
        <div>
          <article id="customer">
            <h2>{edit ? "Edit customer" : "New customer"}</h2>
            <form key={edit?.id || "new"} action={save}>
              <input type="hidden" name="id" value={edit?.id || ""} />
              <label>
                Name
                <input
                  name="name"
                  required
                  maxLength={100}
                  defaultValue={edit?.name}
                />
              </label>
              <label>
                Email
                <input name="email" type="email" defaultValue={edit?.email} />
              </label>
              <label>
                Phone
                <input name="phone" type="tel" defaultValue={edit?.phone} />
              </label>
              <label>
                Property address
                <input name="address" defaultValue={edit?.address} />
              </label>
              <label>
                Next cleaning
                <input
                  type="date"
                  name="date"
                  defaultValue={edit?.next_service}
                />
              </label>
              <button>Save customer</button>
            </form>
            {edit && <Link href="/company">Cancel</Link>}
          </article>
          <article>
            <h2>Documents</h2>
            {!docs.length && <p>No documents yet.</p>}
            {docs.map((d) => (
              <div key={d.id} className="entry">
                <Link href={"/company?doc=" + d.id}>
                  {d.kind} · {money(d.cents)} ↗
                </Link>
                <p>
                  {contacts.find((x) => x.id === d.contact)?.name} ·{" "}
                  {d.created_at.slice(0, 10)}
                </p>
              </div>
            ))}
          </article>
        </div>
      </section>
    </main>
  );
}
