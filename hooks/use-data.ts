"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import {
  getLeads,
  getRecentLeads,
  updateLeadStatus,
  getLeadStats,
  getLeadsChartData,
  getFbCookies,
  createFbCookie,
  updateFbCookie,
  deleteFbCookie,
  getFbGroups,
  createFbGroup,
  updateFbGroup,
  deleteFbGroup,
} from "@/services/supabase";
import type { LeadStatus, FbCookie, FbGroup, ChartDataPoint, KPIData } from "@/types";
import { toast } from "sonner";

export function useLeads(
  page: number,
  pageSize: number,
  status?: LeadStatus,
  group?: string,
  search?: string
) {
  return useQuery({
    queryKey: ["leads", page, pageSize, status, group, search],
    queryFn: () => getLeads(page, pageSize, status, group, search),
  });
}

export function useRecentLeads(limit: number = 5) {
  return useQuery({
    queryKey: ["recent-leads", limit],
    queryFn: () => getRecentLeads(limit),
  });
}

export function useLeadStats() {
  return useQuery({
    queryKey: ["lead-stats"],
    queryFn: getLeadStats,
    refetchInterval: 60000,
  });
}

export function useLeadsChartData() {
  return useQuery({
    queryKey: ["leads-chart"],
    queryFn: getLeadsChartData,
    refetchInterval: 60000,
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leadId, status }: { leadId: string; status: LeadStatus }) =>
      updateLeadStatus(leadId, status),
    onMutate: async ({ leadId, status }) => {
      await queryClient.cancelQueries({ queryKey: ["leads"] });
      const previousLeads = queryClient.getQueryData(["leads"]);

      queryClient.setQueriesData({ queryKey: ["leads"] }, (old: unknown) => {
        if (old && typeof old === "object" && "leads" in old) {
          const oldData = old as { leads: Array<{ id: string; status: string }> };
          return {
            ...oldData,
            leads: oldData.leads.map((lead) =>
              lead.id === leadId
                ? { ...lead, status }
                : lead
            ),
          };
        }
        return old;
      });

      return { previousLeads };
    },
    onError: (err, variables, context) => {
      if (context?.previousLeads) {
        queryClient.setQueryData(["leads"], context.previousLeads);
      }
      toast.error("Lỗi khi cập nhật trạng thái");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
      queryClient.invalidateQueries({ queryKey: ["recent-leads"] });
      queryClient.invalidateQueries({ queryKey: ["leads-chart"] });
    },
  });
}

export function useFbCookies() {
  return useQuery({
    queryKey: ["fb-cookies"],
    queryFn: getFbCookies,
  });
}

export function useCreateFbCookie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFbCookie,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fb-cookies"] });
      toast.success("Thêm cookie thành công");
    },
    onError: () => {
      toast.error("Lỗi khi thêm cookie");
    },
  });
}

export function useUpdateFbCookie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ cookieId, updates }: { cookieId: string; updates: Partial<FbCookie> }) =>
      updateFbCookie(cookieId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fb-cookies"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
      toast.success("Cập nhật cookie thành công");
    },
    onError: () => {
      toast.error("Lỗi khi cập nhật cookie");
    },
  });
}

export function useDeleteFbCookie() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFbCookie,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fb-cookies"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
      toast.success("Xóa cookie thành công");
    },
    onError: () => {
      toast.error("Lỗi khi xóa cookie");
    },
  });
}

export function useFbGroups() {
  return useQuery({
    queryKey: ["fb-groups"],
    queryFn: getFbGroups,
  });
}

export function useCreateFbGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createFbGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fb-groups"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
      toast.success("Thêm group thành công");
    },
    onError: () => {
      toast.error("Lỗi khi thêm group");
    },
  });
}

export function useUpdateFbGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ groupId, updates }: { groupId: string; updates: Partial<FbGroup> }) =>
      updateFbGroup(groupId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fb-groups"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
    },
    onError: () => {
      toast.error("Lỗi khi cập nhật group");
    },
  });
}

export function useDeleteFbGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFbGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fb-groups"] });
      queryClient.invalidateQueries({ queryKey: ["lead-stats"] });
      toast.success("Xóa group thành công");
    },
    onError: () => {
      toast.error("Lỗi khi xóa group");
    },
  });
}
