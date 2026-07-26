export interface Profile {
  id: string
  created_at: string
  updated_at: string
  full_name: string | null
  job_title: string | null
  professional_summary: string | null
  phone: string | null
  location: string | null
  skills: string[]
  experience: Experience[]
  education: Education[]
  projects: Project[]
  certifications: Certification[]
  links: Link[]
}

export interface Experience {
  company: string
  position: string
  duration: string
  responsibilities: string[]
}

export interface Education {
  institution: string
  degree: string
  field: string
  duration: string
}

export interface Project {
  name: string
  description: string
  technologies: string[]
  link?: string
}

export interface Certification {
  name: string
  issuer?: string
  date?: string
}

export interface Link {
  label: string
  url: string
}

export interface Resume {
  id: string
  user_id: string
  created_at: string
  file_name: string
  storage_path: string
  mime_type: string
  file_size: number
  parsed: boolean
}
