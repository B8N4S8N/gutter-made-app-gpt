"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function clean(formData: FormData, key: string) { return String(formData.get(key) ?? "").trim(); }

export async function login(formData: FormData) {
  const email = clean(formData, "email");
  const password = String(formData.get("password")??"");
  if (!email || password.length < 8) redirect("/auth?error=Enter+a+valid+email+and+password");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/auth?error=${encodeURIComponent(error.message)}`);
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const fullName = clean(formData, "fullName");
  const email = clean(formData, "email");
  const password = String(formData.get("password")??"");
  const requestedRole = clean(formData, "role") === "contractor" ? "contractor" : "homeowner";
  if (fullName.length < 2 || !email || password.length < 8) redirect("/signup?error=Use+your+name,+a+valid+email,+and+an+8-character+password");
  const supabase = await createClient();
  const { data,error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName, requested_role: requestedRole }, emailRedirectTo: `${process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://"+process.env.VERCEL_PROJECT_PRODUCTION_URL : "http://localhost:3000"}/auth/callback` } });
  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  if(data.session) redirect("/dashboard");
  redirect("/auth?message=Check+your+email+to+confirm+your+account");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
