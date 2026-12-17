import Link from "next/link";
import { login, signup } from "./actions";

export const metadata = { title: "Sign in" };

export default async function AuthPage({ searchParams }: { searchParams: Promise<{ pro?:string; error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <main className="auth-wrap">
      <section className="auth-art"><Link href="/" className="brand"><span className="brand-mark" />guttermade</Link><div className="auth-quote">The weather is unpredictable. The price isn&apos;t.</div><span style={{color:"rgba(255,255,255,.5)"}}>One account. Every cleaning. Total visibility.</span></section>
      <section className="auth-panel"><div className="auth-card"><h1>Welcome in.</h1><p>Sign in, or create the account that fits how you use GutterMade.</p>{params.error && <div className="notice">{params.error}</div>}{params.message && <div className="notice" style={{background:"#edf5e8",color:"#275d35"}}>{params.message}</div>}<form><div className="field"><label htmlFor="fullName">Full name <small>(new accounts)</small></label><input className="input" id="fullName" name="fullName" autoComplete="name" /></div><div className="field"><label htmlFor="email">Email</label><input className="input" id="email" name="email" type="email" required autoComplete="email" /></div><div className="field"><label htmlFor="password">Password</label><input className="input" id="password" name="password" type="password" minLength={8} required autoComplete="current-password" /></div><div className="field"><label>I&apos;m here to</label><div className="role-grid"><label className="role-option"><input type="radio" name="role" value="homeowner" defaultChecked={!params.pro} /><span><strong>Book service</strong><br /><small>Homeowner</small></span></label><label className="role-option"><input type="radio" name="role" value="contractor" defaultChecked={!!params.pro} /><span><strong>Complete jobs</strong><br /><small>Contractor</small></span></label></div></div><div className="auth-buttons"><button className="btn btn-light" formAction={login}>Sign in</button><button className="btn btn-dark" formAction={signup}>Create account</button></div></form><p style={{marginTop:24,fontSize:12}}>Owner access is never available through public signup. It is assigned securely at the database level.</p></div></section>
    </main>
  );
}
