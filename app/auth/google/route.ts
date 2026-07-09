import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    return NextResponse.redirect(new URL("/sign-in?error=oauth_error", process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"));
  }

  return NextResponse.redirect(data.url);
}