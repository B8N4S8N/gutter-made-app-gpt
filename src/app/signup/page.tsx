import { Access } from "../auth/access";
export const metadata = { title: "Sign up" };
export default function Signup(
  props: Omit<Parameters<typeof Access>[0], "join">,
) {
  return <Access {...props} join />;
}
