import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
export function configured() {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_WEBHOOK_SECRET &&
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}
export function payments() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!);
}
export function admin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export function price(n: number) {
  return n === 1 ? 199 : 249;
}
