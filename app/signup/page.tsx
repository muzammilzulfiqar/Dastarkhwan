import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { SignupForm } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Create account" };

export default async function SignupPage() {
  if (await getUser().catch(() => null)) redirect("/recipes");
  return (
    <AuthShell title="Start your recipe diary ✨" subtitle="Sign up with your email or phone number — it takes a few seconds.">
      <SignupForm />
    </AuthShell>
  );
}
