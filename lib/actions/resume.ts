'use server'

import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'
import { revalidatePath } from 'next/cache'

export async function uploadResume(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const file = formData.get('file') as File
  if (!file) return { error: 'No file provided' }

  const fileExt = file.name.split('.').pop()?.toLowerCase()
  if (!fileExt || !['pdf', 'docx', 'doc'].includes(fileExt)) {
    return { error: 'Unsupported file format. Please upload PDF or DOCX.' }
  }

  const storagePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`

  const { error: uploadError } = await supabase.storage.from('resumes').upload(storagePath, file)

  if (uploadError) return { error: `Storage upload failed: ${uploadError.message}` }

  const { error: dbError } = await supabase.from('resumes').insert({
    user_id: user.id,
    file_name: file.name,
    storage_path: storagePath,
    mime_type: file.type || fileExt,
    file_size: file.size,
  })

  if (dbError) return { error: `Database insert failed: ${dbError.message}` }

  const parseResult = await parseResumeText(file, fileExt)
  console.log('=== PARSE RESULT ===', JSON.stringify(parseResult, null, 2))
  if (parseResult?.error) {
    return { error: parseResult.error, warning: 'Resume uploaded but parsing failed' }
  }

  if (parseResult?.data) {
    const { error: profileError } = await supabase.from('profiles').upsert(
      {
        id: user.id,
        ...parseResult.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    )

    if (profileError) return { error: `Profile update failed: ${profileError.message}` }
  }

  revalidatePath('/dashboard/resume')
  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function getResumes() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return data ?? []
}

export async function deleteResume(resumeId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: resume } = await supabase
    .from('resumes')
    .select('storage_path')
    .eq('id', resumeId)
    .eq('user_id', user.id)
    .single()

  if (!resume) return { error: 'Resume not found' }

  const { error: storageError } = await supabase.storage
    .from('resumes')
    .remove([resume.storage_path])

  if (storageError) return { error: storageError.message }

  const { error: dbError } = await supabase
    .from('resumes')
    .delete()
    .eq('id', resumeId)
    .eq('user_id', user.id)

  if (dbError) return { error: dbError.message }

  revalidatePath('/dashboard/resume')
  return { success: true }
}

async function parseResumeText(
  file: File,
  fileExt: string
): Promise<{ data?: Partial<Profile>; error?: string } | null> {
  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    let text = ''

    if (fileExt === 'pdf') {
      // IMPORTANT: import + configure the worker BEFORE constructing PDFParse.
      // Fixes "Setting up fake worker failed" in Next.js server/serverless environments.
      const { getPath } = await import('pdf-parse/worker')
      const { PDFParse } = await import('pdf-parse')
      PDFParse.setWorker(getPath())

      const pdf = new PDFParse({ data: new Uint8Array(buffer) })
      const result = await pdf.getText()
      await pdf.destroy()
      text = result.text
    } else if (fileExt === 'docx' || fileExt === 'doc') {
      const mammoth = await import('mammoth')
      const result = await mammoth.extractRawText({ buffer })
      text = result.value
    } else {
      return null
    }

    if (!text.trim()) return { error: 'No text could be extracted from the file' }
    if (text.trim().length < 50)
      return { error: 'Extracted text is too short. The file may be scanned/image-based.' }

    return await extractWithGemini(text)
  } catch (err) {
    return {
      error: `Text extraction failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
    }
  }
}

async function extractWithGemini(
  text: string
): Promise<{ data?: Partial<Profile>; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY
  console.log('=== API KEY CHECK ===', apiKey ? `present, length ${apiKey.length}` : 'MISSING')
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return { error: 'GEMINI_API_KEY is not configured' }
  }

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai')
    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const prompt = `You are a resume parser. Extract structured information from the following resume text.

Return ONLY valid JSON. No markdown, no code fences, no backticks, no explanation — just raw JSON.

EXACTLY this format (use null for missing strings, [] for missing arrays):

{
  "full_name": "John Doe or null",
  "job_title": "Software Engineer or null",
  "professional_summary": "summary text or null",
  "phone": "phone number or null",
  "location": "location or null",
  "skills": ["skill1", "skill2"],
  "experience": [
    {
      "company": "Company Name",
      "position": "Job Title",
      "duration": "Jan 2020 - Present",
      "responsibilities": ["bullet point 1", "bullet point 2"]
    }
  ],
  "education": [
    {
      "institution": "University Name",
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "duration": "2016 - 2020"
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "description": "Description",
      "technologies": ["React", "Node.js"],
      "link": "https://..." or null
    }
  ],
  "certifications": [
    {
      "name": "Certification Name",
      "issuer": "Issuing Organization or null",
      "date": "2023 or null"
    }
  ],
  "links": [
    {
      "label": "GitHub or LinkedIn or Portfolio",
      "url": "https://..."
    }
  ]
}

Resume text:
${text}`

    const result = await model.generateContent(prompt)
    const response = result.response
    const raw = response.text().trim()

    let cleaned = raw
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim()
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start === -1 || end === -1) {
      return { error: `Gemini returned non-JSON response: ${raw.slice(0, 300)}` }
    }

    const jsonStr = cleaned.slice(start, end + 1)
    const parsed = JSON.parse(jsonStr) as Record<string, unknown>

    const profile: Partial<Profile> = {}
    if (parsed.full_name && typeof parsed.full_name === 'string')
      profile.full_name = parsed.full_name || null
    if (parsed.job_title && typeof parsed.job_title === 'string')
      profile.job_title = parsed.job_title || null
    if (parsed.professional_summary && typeof parsed.professional_summary === 'string')
      profile.professional_summary = parsed.professional_summary || null
    if (parsed.phone && typeof parsed.phone === 'string') profile.phone = parsed.phone || null
    if (parsed.location && typeof parsed.location === 'string')
      profile.location = parsed.location || null
    if (Array.isArray(parsed.skills))
      profile.skills = parsed.skills.filter((s): s is string => typeof s === 'string')
    if (Array.isArray(parsed.experience)) profile.experience = parsed.experience
    if (Array.isArray(parsed.education)) profile.education = parsed.education
    if (Array.isArray(parsed.projects)) profile.projects = parsed.projects
    if (Array.isArray(parsed.certifications)) profile.certifications = parsed.certifications
    if (Array.isArray(parsed.links)) profile.links = parsed.links

    if (!profile.full_name && !profile.skills?.length && !profile.experience?.length) {
      return { error: 'Gemini returned empty data. The resume format may not be supported.' }
    }

    return { data: profile }
  } catch (err) {
    return { error: `AI parsing failed: ${err instanceof Error ? err.message : 'Unknown error'}` }
  }
}
