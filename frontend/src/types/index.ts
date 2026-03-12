export interface User {
  id: string;
  email: string;
  username: string;
  name: string;
  phone?: string;
  role: 'MARKETING_MANAGER' | 'CHANNEL_MANAGER' | 'CHANNEL_PARTNER';
  department?: string;
  region?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
  name: string;
  phone?: string;
  role: 'MARKETING_MANAGER' | 'CHANNEL_MANAGER' | 'CHANNEL_PARTNER';
  department?: string;
  region?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface AnnualPlan {
  id: string;
  year: number;
  total_budget: number;
  market_goals: string[];
  strategic_direction: string;
  created_by: string;
  status: 'DRAFT' | 'APPROVED' | 'ACTIVE' | 'COMPLETED';
  created_at: string;
  updated_at: string;
}

export interface QuarterlyPlan {
  id: string;
  annual_plan_id: string;
  year: number;
  quarter: number;
  total_budget: number;
  monthly_budgets: { month: number; budget: number }[];
  regional_budgets: { region: string; budget: number }[];
  product_budgets: { product: string; budget: number }[];
  created_by: string;
  status: 'DRAFT' | 'APPROVED' | 'ACTIVE' | 'COMPLETED';
  created_at: string;
  updated_at: string;
}

export interface MarketActivity {
  id: string;
  name: string;
  type: string;
  description: string;
  quarterly_plan_id: string;
  year: number;
  quarter: number;
  region: string;
  product?: string;
  budget: number;
  planned_start_date: string;
  planned_end_date: string;
  actual_start_date?: string;
  actual_end_date?: string;
  location?: string;
  assigned_channel_partner?: User;
  applicant_channel_partner?: User;
  status: 'PLANNING' | 'PENDING_APPROVAL' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  approval_status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  approved_by?: User;
  approved_at?: string;
  rejection_reason?: string;
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface ActivityDocument {
  id: string;
  activity_id: string;
  document_type: 'PLAN' | 'PROPOSAL' | 'EXECUTION' | 'FEEDBACK' | 'ATTACHMENT';
  file_name: string;
  file_url: string;
  file_size: number;
  uploaded_by: User;
  description?: string;
  created_at: string;
}

export interface ActivityExecution {
  id: string;
  activity_id: string;
  execution_details: string;
  actual_start_date: string;
  actual_end_date: string;
  actual_budget: number;
  attendee_count: number;
  key_highlights: string[];
  challenges: string[];
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  activity_id: string;
  customer_name: string;
  company_name: string;
  contact_person: string;
  phone: string;
  email: string;
  position?: string;
  industry?: string;
  region?: string;
  estimated_value: number;
  probability: number;
  stage: 'NEW' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  source: string;
  notes?: string;
  assigned_to?: User;
  created_by: User;
  created_at: string;
  updated_at: string;
}

export interface LeadFollowUp {
  id: string;
  lead_id: string;
  follow_up_date: string;
  follow_up_type: 'CALL' | 'EMAIL' | 'MEETING' | 'VISIT' | 'OTHER';
  notes: string;
  outcome?: string;
  next_action?: string;
  next_follow_up_date?: string;
  stage_change?: { from: string; to: string };
  probability_change?: { from: number; to: number };
  created_by: User;
  created_at: string;
}

export interface DashboardData {
  budget: {
    total: number;
    used: number;
    remaining: number;
    allocation: {
      monthly: { month: number; budget: number }[];
      regional: { region: string; budget: number }[];
      product: { product: string; budget: number }[];
    };
  };
  activities: {
    total: number;
    planning: number;
    pendingApproval: number;
    approved: number;
    inProgress: number;
    completed: number;
  };
  leads: {
    total: number;
    new: number;
    qualified: number;
    proposal: number;
    negotiation: number;
    won: number;
    lost: number;
    totalValue: number;
    wonValue: number;
  };
  kpis: {
    totalActivities: number;
    budgetEfficiency: string;
    conversionRate: string;
    totalLeads: number;
    wonDeals: number;
    totalRevenue: number;
  };
  monthlyActivities: { month: number; count: number }[];
}