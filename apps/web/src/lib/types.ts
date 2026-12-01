export type Role = "admin" | "manager" | "member" | "client";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: Role;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  icon: string;
  features: string[];
  category_name: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  order: number;
}

export interface Technology {
  id: string;
  name: string;
  slug: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  slug: string;
  client_name: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  results: { label: string; value: string }[];
  technologies: Technology[];
  accent: string;
  is_featured: boolean;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  tags: string[];
  published_at: string | null;
  author_name: string;
  reading_minutes: number;
}

export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "won" | "lost";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company_name: string;
  message: string;
  source: string;
  status: LeadStatus;
  status_display: string;
  score: number;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company_name: string | null;
  created_at: string;
}

export type ProjectStatus = "planning" | "in_progress" | "review" | "done" | "on_hold";

export interface Task {
  id: string;
  title: string;
  status: "todo" | "doing" | "done";
  assignee_email: string | null;
  due_date: string | null;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  status_display: string;
  customer_name: string;
  due_date: string | null;
  budget?: string | null;
  progress: number;
  tasks?: Task[];
}

export interface Overview {
  totals: { leads: number; customers: number; active_projects: number; published_posts: number };
  conversion_rate: number;
  revenue: { accepted_proposals: string; open_pipeline: string };
  leads_by_status: Record<string, number>;
  projects_by_status: Record<string, number>;
  leads_last_30_days: { date: string; count: number }[];
}

export interface AssistantAnswer {
  answer: string;
  sources: { chunk_id: string; document_title: string; content: string; distance: number }[];
}
