export interface Project {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  repository_url: string | null;
  live_url: string | null;
  image_url: string | null;
  featured: boolean;
  display_order: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency: string | null;
  display_order: number;
}

export interface Experience {
  id: number;
  company: string;
  role: string;
  location: string | null;
  employment_type: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string;
  display_order: number;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  field_of_study: string | null;
  start_date: string | null;
  end_date: string | null;
  grade: string | null;
  description: string | null;
}

export interface Certification {
  id: number;
  name: string;
  issuer: string;
  credential_id: string | null;
  credential_url: string | null;
  issue_date: string | null;
  expiry_date: string | null;
}

export interface DocumentRecord {
  id: number;
  title: string;
  filename: string;
  stored_filename: string;
  file_path: string;
  file_url: string | null;
  file_type: string;
  file_size: number;
  checksum: string;
  status: string;
  page_count: number | null;
  uploaded_at: string;
  processed_at: string | null;
  error_message: string | null;
}

export interface ChatRequest {
  question: string;
  session_id?: string;
}

export interface ChatResponse {
  session_id: string;
  question: string;
  answer: string;
}

export interface ContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
}