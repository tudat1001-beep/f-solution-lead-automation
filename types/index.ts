export type LeadStatus = "NEW" | "CONTACTED" | "CLOSING" | "DONE" | "REJECTED";

export type CookieStatus = "LIVE" | "DIE" | "CHECKPOINT";

export type UserRole = "admin" | "manager" | "sale";

export interface Lead {
  id: string;
  customer_name: string;
  customer_facebook: string;
  content: string;
  source_group: string;
  matched_keyword: string;
  status: LeadStatus;
  created_at: string;
}

export interface FbCookie {
  id: string;
  account_name: string;
  cookie_string: string;
  user_agent: string;
  status: CookieStatus;
  last_used_at: string | null;
  created_at: string;
}

export interface FbGroup {
  id: string;
  group_id: string;
  group_name: string;
  last_scan_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role: UserRole;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      leads: {
        Row: Lead;
        Insert: Omit<Lead, "id" | "created_at">;
        Update: Partial<Omit<Lead, "id" | "created_at">>;
      };
      fb_cookies: {
        Row: FbCookie;
        Insert: Omit<FbCookie, "id" | "created_at" | "last_used_at">;
        Update: Partial<Omit<FbCookie, "id" | "created_at">>;
      };
      fb_groups: {
        Row: FbGroup;
        Insert: Omit<FbGroup, "id" | "created_at" | "last_scan_at">;
        Update: Partial<Omit<FbGroup, "id" | "created_at">>;
      };
      users: {
        Row: User;
        Insert: Omit<User, "id" | "created_at">;
        Update: Partial<Omit<User, "id" | "created_at">>;
      };
    };
  };
}

export interface KPIData {
  totalLeads: number;
  newLeadsToday: number;
  activeGroups: number;
  totalGroups: number;
  liveCookies: number;
  deadCookies: number;
}

export interface ChartDataPoint {
  date: string;
  leads: number;
}

export interface PaginationState {
  pageIndex: number;
  pageSize: number;
}

export interface SortingState {
  id: string;
  desc: boolean;
}
