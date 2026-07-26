"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Profile } from "@/lib/types";

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data;
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const profile: Partial<Profile> = {
    id: user.id,
    full_name: formData.get("full_name") as string || null,
    job_title: formData.get("job_title") as string || null,
    professional_summary: formData.get("professional_summary") as string || null,
    phone: formData.get("phone") as string || null,
    location: formData.get("location") as string || null,
    updated_at: new Date().toISOString(),
  };

  try {
    const skillsRaw = formData.get("skills") as string;
    profile.skills = skillsRaw ? skillsRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];

    const experienceRaw = formData.get("experience") as string;
    profile.experience = experienceRaw ? JSON.parse(experienceRaw) : [];

    const educationRaw = formData.get("education") as string;
    profile.education = educationRaw ? JSON.parse(educationRaw) : [];

    const projectsRaw = formData.get("projects") as string;
    profile.projects = projectsRaw ? JSON.parse(projectsRaw) : [];

    const certificationsRaw = formData.get("certifications") as string;
    profile.certifications = certificationsRaw ? JSON.parse(certificationsRaw) : [];

    const linksRaw = formData.get("links") as string;
    profile.links = linksRaw ? JSON.parse(linksRaw) : [];

    const { error } = await supabase.from("profiles").upsert(profile, {
      onConflict: "id",
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/dashboard/profile");
    return { success: true };
  } catch {
    return { error: "Invalid form data" };
  }
}

export async function checkProfileComplete(): Promise<{
  hasResume: boolean;
  hasProfile: boolean;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { hasResume: false, hasProfile: false };
  }

  const { data: resumes } = await supabase
    .from("resumes")
    .select("id")
    .eq("user_id", user.id)
    .limit(1);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, skills, experience")
    .eq("id", user.id)
    .single();

  const hasResume = (resumes?.length ?? 0) > 0;
  const hasProfile =
    !!profile?.full_name ||
    (profile?.skills && profile.skills.length > 0) ||
    (profile?.experience && profile.experience.length > 0);

  return { hasResume, hasProfile };
}
