import { configured, payments, admin, price } from "../../dashboard/pay";
export async function POST(req: Request) {
  if (!configured()) return new Response(null, { status: 503 });
  let event;
  try {
    event = payments().webhooks.constructEvent(
      await req.text(),
      req.headers.get("stripe-signature") || "",
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    if (s.payment_status === "paid" && s.metadata?.gm) {
      const db = admin().from("gm_requests");
      const { data } = await db
        .select("*")
        .eq("id", s.metadata.gm)
        .eq("stripe_session", s.id)
        .single();
      if (
        !data ||
        s.currency !== "usd" ||
        s.amount_total !== 100 * price(data.stories)
      )
        return new Response(null, { status: 409 });
      const { error } = await admin()
        .from("gm_requests")
        .update({ paid_at: new Date(event.created * 1000).toISOString() })
        .eq("id", data.id)
        .eq("stripe_session", s.id)
        .is("paid_at", null);
      if (error) return new Response(null, { status: 500 });
    }
  }
  return new Response("ok");
}
