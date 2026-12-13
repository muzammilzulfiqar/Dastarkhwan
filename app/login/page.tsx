import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Log in" };

export default async function LoginPage() {
  if (await getUser().catch(() => null)) redirect("/recipes");
  return (
    <AuthShell title="Welcome back 🌸" subtitle="Log in to open your recipe diary.">
      <LoginForm />
    </AuthShell>
  );
}
