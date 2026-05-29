import { createClient } from "@/lib/supabase/client";
import type { Lead, LeadStatus, FbCookie, FbGroup, KPIData, ChartDataPoint } from "@/types";
import { startOfDay, subDays, format } from "date-fns";

const supabase = createClient();

export async function getLeads(
  page: number = 0,
  pageSize: number = 10,
  status?: LeadStatus,
  group?: string,
  search?: string
) {
  let query = supabase
    .from("leads")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(page * pageSize, (page + 1) * pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }

  if (group) {
    query = query.eq("source_group", group);
  }

  if (search) {
    query = query.or(
      `customer_name.ilike.%${search}%,content.ilike.%${search}%,matched_keyword.ilike.%${search}%`
    );
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return {
    leads: data as Lead[],
    total: count || 0,
  };
}

export async function getRecentLeads(limit: number = 5) {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;

  return data as Lead[];
}

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  const { data, error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", leadId)
    .select()
    .single();

  if (error) throw error;

  return data as Lead;
}

export async function getLeadStats(): Promise<KPIData> {
  const today = startOfDay(new Date()).toISOString();
  const sevenDaysAgo = subDays(new Date(), 7).toISOString();

  const [
    { count: totalLeads },
    { count: newLeadsToday },
    { count: activeGroups },
    { count: totalGroups },
    { count: liveCookies },
    { count: deadCookies },
  ] = await Promise.all([
    supabase.from("leads").select("*", { count: "exact", head: true }),
    supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("status", "NEW")
      .gte("created_at", today),
    supabase
      .from("fb_groups")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),
    supabase.from("fb_groups").select("*", { count: "exact", head: true }),
    supabase
      .from("fb_cookies")
      .select("*", { count: "exact", head: true })
      .eq("status", "LIVE"),
    supabase
      .from("fb_cookies")
      .select("*", { count: "exact", head: true })
      .eq("status", "DIE"),
  ]);

  return {
    totalLeads: totalLeads || 0,
    newLeadsToday: newLeadsToday || 0,
    activeGroups: activeGroups || 0,
    totalGroups: totalGroups || 0,
    liveCookies: liveCookies || 0,
    deadCookies: deadCookies || 0,
  };
}

export async function getLeadsChartData(): Promise<ChartDataPoint[]> {
  const data: ChartDataPoint[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = subDays(today, i);
    const startOfDayDate = startOfDay(date);
    const endOfDayDate = new Date(startOfDayDate);
    endOfDayDate.setDate(endOfDayDate.getDate() + 1);

    const { count } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .gte("created_at", startOfDayDate.toISOString())
      .lt("created_at", endOfDayDate.toISOString());

    data.push({
      date: format(date, "EEE"),
      leads: count || 0,
    });
  }

  return data;
}

export async function getFbCookies() {
  const { data, error } = await supabase
    .from("fb_cookies")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data as FbCookie[];
}

export async function createFbCookie(
  cookie: Omit<FbCookie, "id" | "created_at" | "last_used_at">
) {
  const { data, error } = await supabase
    .from("fb_cookies")
    .insert(cookie)
    .select()
    .single();

  if (error) throw error;

  return data as FbCookie;
}

export async function updateFbCookie(
  cookieId: string,
  updates: Partial<FbCookie>
) {
  const { data, error } = await supabase
    .from("fb_cookies")
    .update(updates)
    .eq("id", cookieId)
    .select()
    .single();

  if (error) throw error;

  return data as FbCookie;
}

export async function deleteFbCookie(cookieId: string) {
  const { error } = await supabase
    .from("fb_cookies")
    .delete()
    .eq("id", cookieId);

  if (error) throw error;
}

export async function getFbGroups() {
  const { data, error } = await supabase
    .from("fb_groups")
    .select("*")
    .order("group_name", { ascending: true });

  if (error) throw error;

  return data as FbGroup[];
}

export async function createFbGroup(
  group: Omit<FbGroup, "id" | "created_at" | "last_scan_at">
) {
  const { data, error } = await supabase
    .from("fb_groups")
    .insert({ ...group, is_active: true })
    .select()
    .single();

  if (error) throw error;

  return data as FbGroup;
}

export async function updateFbGroup(groupId: string, updates: Partial<FbGroup>) {
  const { data, error } = await supabase
    .from("fb_groups")
    .update(updates)
    .eq("id", groupId)
    .select()
    .single();

  if (error) throw error;

  return data as FbGroup;
}

export async function deleteFbGroup(groupId: string) {
  const { error } = await supabase
    .from("fb_groups")
    .delete()
    .eq("id", groupId);

  if (error) throw error;
}
