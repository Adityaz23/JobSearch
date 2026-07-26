"use client";

import { useState, useEffect } from "react";
import { getProfile, updateProfile } from "@/lib/actions/profile";
import type { Profile, Experience, Education, Project, Certification } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(formData: FormData) {
    setSaving(true);
    setSaved(false);
    try {
      const result = await updateProfile(formData);
      if (result.success) {
        setSaved(true);
        const data = await getProfile();
        if (data) setProfile(data);
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Auto-filled from your resume. Edit any field below.
        </p>
      </div>

      <form action={handleSave}>
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="mb-8 w-full justify-start overflow-x-auto">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="experience">Experience</TabsTrigger>
            <TabsTrigger value="education">Education</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="certifications">Certifications</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Your personal and professional details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input id="full_name" name="full_name" defaultValue={profile?.full_name ?? ""} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="job_title">Job Title</Label>
                    <Input id="job_title" name="job_title" defaultValue={profile?.job_title ?? ""} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="professional_summary">Professional Summary</Label>
                  <textarea
                    id="professional_summary"
                    name="professional_summary"
                    rows={5}
                    className="w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                    defaultValue={profile?.professional_summary ?? ""}
                  />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" name="phone" defaultValue={profile?.phone ?? ""} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" defaultValue={profile?.location ?? ""} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="experience">
            <SectionCard
              title="Work Experience"
              description="Your employment history"
              count={profile?.experience?.length ?? 0}
              onAdd={() =>
                setProfile((p) =>
                  p
                    ? {
                        ...p,
                        experience: [
                          ...p.experience,
                          { company: "", position: "", duration: "", responsibilities: [""] },
                        ],
                      }
                    : p
                )
              }
            >
              {profile?.experience?.map((item, i) => (
                <EditableBlock
                  key={i}
                  index={i}
                  label="Experience"
                  onRemove={() =>
                    setProfile((p) =>
                      p ? { ...p, experience: p.experience.filter((_, j) => j !== i) } : p
                    )
                  }
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Company</Label>
                      <Input
                        value={item.company}
                        onChange={(e) => updateNested(profile, setProfile, "experience", i, "company", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Position</Label>
                      <Input
                        value={item.position}
                        onChange={(e) => updateNested(profile, setProfile, "experience", i, "position", e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Duration</Label>
                    <Input
                      value={item.duration}
                      onChange={(e) => updateNested(profile, setProfile, "experience", i, "duration", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Responsibilities</Label>
                    {item.responsibilities.map((r, ri) => (
                      <div key={ri} className="flex gap-2">
                        <div className="mt-2 text-muted-foreground select-none text-sm">&bull;</div>
                        <Input
                          value={r}
                          onChange={(e) => {
                            const updated = [...item.responsibilities];
                            updated[ri] = e.target.value;
                            updateNested(profile, setProfile, "experience", i, "responsibilities", updated);
                          }}
                          placeholder="Add a responsibility"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => {
                            const updated = item.responsibilities.filter((_, j) => j !== ri);
                            updateNested(profile, setProfile, "experience", i, "responsibilities", updated);
                          }}
                        >
                          <Trash2 className="size-3 text-muted-foreground" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-1"
                      onClick={() => {
                        const updated = [...item.responsibilities, ""];
                        updateNested(profile, setProfile, "experience", i, "responsibilities", updated);
                      }}
                    >
                      <Plus className="size-3" /> Add responsibility
                    </Button>
                  </div>
                </EditableBlock>
              ))}
            </SectionCard>
          </TabsContent>

          <TabsContent value="education">
            <SectionCard
              title="Education"
              description="Your academic background"
              count={profile?.education?.length ?? 0}
              onAdd={() =>
                setProfile((p) =>
                  p
                    ? {
                        ...p,
                        education: [
                          ...p.education,
                          { institution: "", degree: "", field: "", duration: "" },
                        ],
                      }
                    : p
                )
              }
            >
              {profile?.education?.map((item, i) => (
                <EditableBlock
                  key={i}
                  index={i}
                  label="Education"
                  onRemove={() =>
                    setProfile((p) =>
                      p ? { ...p, education: p.education.filter((_, j) => j !== i) } : p
                    )
                  }
                >
                  <div className="space-y-1">
                    <Label>Institution</Label>
                    <Input
                      value={item.institution}
                      onChange={(e) => updateNested(profile, setProfile, "education", i, "institution", e.target.value)}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label>Degree</Label>
                      <Input
                        value={item.degree}
                        onChange={(e) => updateNested(profile, setProfile, "education", i, "degree", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Field</Label>
                      <Input
                        value={item.field}
                        onChange={(e) => updateNested(profile, setProfile, "education", i, "field", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Duration</Label>
                      <Input
                        value={item.duration}
                        onChange={(e) => updateNested(profile, setProfile, "education", i, "duration", e.target.value)}
                      />
                    </div>
                  </div>
                </EditableBlock>
              ))}
            </SectionCard>
          </TabsContent>

          <TabsContent value="skills">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Skills</CardTitle>
                    <CardDescription>Your technical and professional skills</CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setProfile((p) => (p ? { ...p, skills: [...p.skills, ""] } : p))
                    }
                  >
                    <Plus className="size-4" /> Add
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {(!profile?.skills || profile.skills.length === 0) && (
                  <p className="text-sm text-muted-foreground">No skills added yet.</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {profile?.skills?.map((skill, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 rounded-full border bg-muted/50 pl-3 pr-1.5 py-1 text-sm"
                    >
                      <input
                        className="w-24 bg-transparent outline-none text-sm"
                        value={skill}
                        onChange={(e) => {
                          const updated = [...(profile?.skills ?? [])];
                          updated[i] = e.target.value;
                          setProfile((p) => (p ? { ...p, skills: updated } : p));
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = profile?.skills.filter((_, j) => j !== i) ?? [];
                          setProfile((p) => (p ? { ...p, skills: updated } : p));
                        }}
                        className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects">
            <SectionCard
              title="Projects"
              description="Your notable projects"
              count={profile?.projects?.length ?? 0}
              onAdd={() =>
                setProfile((p) =>
                  p
                    ? {
                        ...p,
                        projects: [
                          ...p.projects,
                          { name: "", description: "", technologies: [], link: "" },
                        ],
                      }
                    : p
                )
              }
            >
              {profile?.projects?.map((item, i) => (
                <EditableBlock
                  key={i}
                  index={i}
                  label="Project"
                  onRemove={() =>
                    setProfile((p) =>
                      p ? { ...p, projects: p.projects.filter((_, j) => j !== i) } : p
                    )
                  }
                >
                  <div className="space-y-1">
                    <Label>Name</Label>
                    <Input
                      value={item.name}
                      onChange={(e) => updateNested(profile, setProfile, "projects", i, "name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Description</Label>
                    <textarea
                      rows={3}
                      className="w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                      value={item.description}
                      onChange={(e) =>
                        updateNested(profile, setProfile, "projects", i, "description", e.target.value)
                      }
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label>Technologies (comma separated)</Label>
                      <Input
                        value={item.technologies?.join(", ") ?? ""}
                        onChange={(e) =>
                          updateNested(
                            profile,
                            setProfile,
                            "projects",
                            i,
                            "technologies",
                            e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
                          )
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Link</Label>
                      <Input
                        value={item.link ?? ""}
                        onChange={(e) => updateNested(profile, setProfile, "projects", i, "link", e.target.value)}
                      />
                    </div>
                  </div>
                </EditableBlock>
              ))}
            </SectionCard>
          </TabsContent>

          <TabsContent value="certifications">
            <SectionCard
              title="Certifications"
              description="Your professional certifications"
              count={profile?.certifications?.length ?? 0}
              onAdd={() =>
                setProfile((p) =>
                  p
                    ? {
                        ...p,
                        certifications: [
                          ...p.certifications,
                          { name: "", issuer: "", date: "" },
                        ],
                      }
                    : p
                )
              }
            >
              {profile?.certifications?.map((item, i) => (
                <EditableBlock
                  key={i}
                  index={i}
                  label="Certification"
                  onRemove={() =>
                    setProfile((p) =>
                      p
                        ? { ...p, certifications: p.certifications.filter((_, j) => j !== i) }
                        : p
                    )
                  }
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label>Name</Label>
                      <Input
                        value={item.name}
                        onChange={(e) =>
                          updateNested(profile, setProfile, "certifications", i, "name", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Issuer</Label>
                      <Input
                        value={item.issuer ?? ""}
                        onChange={(e) =>
                          updateNested(profile, setProfile, "certifications", i, "issuer", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Date</Label>
                      <Input
                        value={item.date ?? ""}
                        onChange={(e) =>
                          updateNested(profile, setProfile, "certifications", i, "date", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </EditableBlock>
              ))}
            </SectionCard>
          </TabsContent>
        </Tabs>

        <div className="mt-8 flex items-center gap-3 border-t pt-6">
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="size-4" />
                Save Changes
              </>
            )}
          </Button>
          {saved && (
            <span className="text-sm font-medium text-green-600 dark:text-green-400">
              Changes saved successfully
            </span>
          )}
        </div>

        <input type="hidden" name="experience" value={JSON.stringify(profile?.experience ?? [])} />
        <input type="hidden" name="education" value={JSON.stringify(profile?.education ?? [])} />
        <input type="hidden" name="projects" value={JSON.stringify(profile?.projects ?? [])} />
        <input type="hidden" name="certifications" value={JSON.stringify(profile?.certifications ?? [])} />
        <input type="hidden" name="links" value={JSON.stringify(profile?.links ?? [])} />
        <input type="hidden" name="skills" value={profile?.skills?.join(", ") ?? ""} />
      </form>
    </div>
  );
}

function updateNested<T extends keyof Profile>(
  profile: Profile | null,
  setProfile: (updater: (prev: Profile | null) => Profile | null) => void,
  section: T,
  index: number,
  field: string,
  value: unknown
) {
  if (!profile) return;
  const items = [...(profile[section] as unknown[])] as any[];
  items[index] = { ...items[index], [field]: value };
  setProfile((p) => (p ? { ...p, [section]: items } : p));
}

function SectionCard({
  title,
  description,
  count,
  onAdd,
  children,
}: {
  title: string;
  description: string;
  count: number;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onAdd}>
            <Plus className="size-4" /> Add
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {count === 0 && (
          <p className="text-sm text-muted-foreground py-2">None added yet.</p>
        )}
        {children}
      </CardContent>
    </Card>
  );
}

function EditableBlock({
  index,
  label,
  onRemove,
  children,
}: {
  index: number;
  label: string;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {label} #{index + 1}
        </span>
        <Button type="button" variant="ghost" size="icon-xs" onClick={onRemove}>
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </div>
      {children}
    </div>
  );
}
