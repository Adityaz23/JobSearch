import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex h-full flex-col items-center justify-center p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back{user?.email ? `, ${user.email}` : ""}
        </h1>
        <p className="mt-2 text-muted-foreground">
          You are signed in and ready to go.
        </p>
      </div>
    </div>
  );
}