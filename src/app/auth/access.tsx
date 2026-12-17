import Link from "next/link";
import { login, signup } from "./actions";
import { ArrowRight } from "lucide-react";
export const metadata = { title: "Sign in" };
type Props = {
  searchParams: Promise<{ pro?: string; error?: string; message?: string }>;
};
export default function Login(props: Props) {
  return <Access {...props} join={false} />;
}
export async function Access({
  searchParams,
  join,
}: Props & { join: boolean }) {
  const { pro, error, message } = await searchParams;
  return (
    <main className="night access">
      <div className="portrait">
        <b>
          Bring on
          <br />
          the rain.
        </b>
      </div>
      <section>
        <Link className="logo" href="/">
          guttermade
        </Link>
        <h1>{join ? "Create account" : "Welcome back"}</h1>
        {(error || message) && <p role="status">{error || message}</p>}
        <form action={join ? signup : login}>
          {join && (
            <>
              <label>
                Account type
                <select
                  name="role"
                  defaultValue={pro ? "contractor" : "homeowner"}
                >
                  <option value="homeowner">Homeowner</option>
                  <option value="contractor">Contractor</option>
                </select>
              </label>
              <label>
                Full name
                <input
                  name="fullName"
                  minLength={2}
                  required
                  autoComplete="name"
                />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              minLength={8}
              placeholder={join ? "8 or more characters" : ""}
              required
              autoComplete={join ? "new-password" : "current-password"}
            />
          </label>
          <button>
            {join ? "Create account" : "Sign in"} <ArrowRight size={18} />
          </button>
        </form>
        <p>
          {join ? "Already registered? " : "New to GutterMade? "}
          <Link href={join ? "/auth" : "/signup"}>
            {join ? "Sign in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
