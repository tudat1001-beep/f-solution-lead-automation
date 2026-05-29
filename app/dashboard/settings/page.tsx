"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Settings, Plus, Trash2, Cookie, Users, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFbCookies, useCreateFbCookie, useUpdateFbCookie, useDeleteFbCookie, useFbGroups, useCreateFbGroup, useUpdateFbGroup, useDeleteFbGroup } from "@/hooks/use-data";
import type { FbCookie, CookieStatus, FbGroup } from "@/types";
import { toast } from "sonner";
import { format, formatDistanceToNow } from "date-fns";
import { vi } from "date-fns/locale";

const cookieSchema = z.object({
  account_name: z.string().min(1, "Tên tài khoản không được để trống"),
  cookie_string: z.string().min(1, "Cookie không được để trống"),
  user_agent: z.string().optional(),
});

const groupSchema = z.object({
  group_id: z.string().min(1, "Group ID không được để trống"),
  group_name: z.string().min(1, "Tên group không được để trống"),
});

type CookieForm = z.infer<typeof cookieSchema>;
type GroupForm = z.infer<typeof groupSchema>;

export default function SettingsPage() {
  const [cookieModalOpen, setCookieModalOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [deleteCookieId, setDeleteCookieId] = useState<string | null>(null);
  const [deleteGroupId, setDeleteGroupId] = useState<string | null>(null);

  const { data: cookies, isLoading: cookiesLoading } = useFbCookies();
  const { data: groups, isLoading: groupsLoading } = useFbGroups();

  const createCookie = useCreateFbCookie();
  const updateCookie = useUpdateFbCookie();
  const deleteCookie = useDeleteFbCookie();

  const createGroup = useCreateFbGroup();
  const updateGroup = useUpdateFbGroup();
  const deleteGroup = useDeleteFbGroup();

  const cookieForm = useForm<CookieForm>({
    resolver: zodResolver(cookieSchema),
    defaultValues: {
      account_name: "",
      cookie_string: "",
      user_agent: "",
    },
  });

  const groupForm = useForm<GroupForm>({
    resolver: zodResolver(groupSchema),
    defaultValues: {
      group_id: "",
      group_name: "",
    },
  });

  const onCookieSubmit = async (data: CookieForm) => {
    try {
      await createCookie.mutateAsync({
        account_name: data.account_name,
        cookie_string: data.cookie_string,
        user_agent: data.user_agent || "",
        status: "LIVE",
      });
      setCookieModalOpen(false);
      cookieForm.reset();
    } catch {
      // Error handled in hook
    }
  };

  const onGroupSubmit = async (data: GroupForm) => {
    try {
      await createGroup.mutateAsync({
        group_id: data.group_id,
        group_name: data.group_name,
        is_active: true,
      });
      setGroupModalOpen(false);
      groupForm.reset();
    } catch {
      // Error handled in hook
    }
  };

  const handleToggleGroup = async (group: FbGroup) => {
    try {
      await updateGroup.mutateAsync({
        groupId: group.id,
        updates: { is_active: !group.is_active },
      });
      toast.success(`Đã ${group.is_active ? "tắt" : "bật"} group thành công`);
    } catch {
      toast.error("Lỗi khi cập nhật group");
    }
  };

  const handleUpdateCookieStatus = async (cookie: FbCookie, status: CookieStatus) => {
    try {
      await updateCookie.mutateAsync({
        cookieId: cookie.id,
        updates: { status },
      });
      toast.success("Cập nhật trạng thái thành công");
    } catch {
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cài đặt"
        description="Quản lý tài khoản Facebook và nhóm"
        icon={Settings}
      />

      <Tabs defaultValue="cookies" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="cookies" className="gap-2">
            <Cookie className="h-4 w-4" />
            <span className="hidden sm:inline">Cookie Facebook</span>
            <span className="sm:hidden">Cookie</span>
          </TabsTrigger>
          <TabsTrigger value="groups" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Nhóm Facebook</span>
            <span className="sm:hidden">Nhóm</span>
          </TabsTrigger>
        </TabsList>

        {/* Cookie Management Tab */}
        <TabsContent value="cookies" className="mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Quản lý Cookie Facebook</CardTitle>
                  <CardDescription>
                    Thêm và quản lý tài khoản Facebook cho việc crawl dữ liệu
                  </CardDescription>
                </div>
                <Button onClick={() => setCookieModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Thêm Cookie
                </Button>
              </CardHeader>
              <CardContent>
                {cookiesLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
                    ))}
                  </div>
                ) : cookies && cookies.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {cookies.map((cookie) => (
                      <Card key={cookie.id} className="group hover:border-primary/50 transition-all">
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1 min-w-0 flex-1">
                              <p className="font-medium truncate">
                                {cookie.account_name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                UA: {cookie.user_agent?.slice(0, 40) || "N/A"}...
                              </p>
                              {cookie.last_used_at && (
                                <p className="text-xs text-muted-foreground">
                                  Sử dụng lần cuối:{" "}
                                  {formatDistanceToNow(new Date(cookie.last_used_at), {
                                    addSuffix: true,
                                    locale: vi,
                                  })}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Select
                                value={cookie.status}
                                onValueChange={(value) =>
                                  handleUpdateCookieStatus(cookie, value as CookieStatus)
                                }
                              >
                                <SelectTrigger className="w-[110px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="LIVE">Hoạt động</SelectItem>
                                  <SelectItem value="DIE">Die</SelectItem>
                                  <SelectItem value="CHECKPOINT">Checkpoint</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => setDeleteCookieId(cookie.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={Cookie}
                    title="Chưa có cookie nào"
                    description="Thêm cookie Facebook để bắt đầu crawl dữ liệu"
                    action={{
                      label: "Thêm Cookie",
                      onClick: () => setCookieModalOpen(true),
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        {/* Group Management Tab */}
        <TabsContent value="groups" className="mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Quản lý Nhóm Facebook</CardTitle>
                  <CardDescription>
                    Thêm và quản lý các nhóm Facebook để crawl dữ liệu
                  </CardDescription>
                </div>
                <Button onClick={() => setGroupModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Thêm Nhóm
                </Button>
              </CardHeader>
              <CardContent>
                {groupsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
                    ))}
                  </div>
                ) : groups && groups.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Group ID</TableHead>
                        <TableHead>Tên Group</TableHead>
                        <TableHead>Quét lần cuối</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead className="text-right">Hành động</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {groups.map((group) => (
                        <TableRow key={group.id}>
                          <TableCell className="font-mono text-sm">
                            {group.group_id}
                          </TableCell>
                          <TableCell className="font-medium">
                            {group.group_name}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {group.last_scan_at
                              ? format(new Date(group.last_scan_at), "dd/MM/yyyy HH:mm", {
                                  locale: vi,
                                })
                              : "Chưa quét"}
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={group.is_active}
                              onCheckedChange={() => handleToggleGroup(group)}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => setDeleteGroupId(group.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <EmptyState
                    icon={Users}
                    title="Chưa có nhóm nào"
                    description="Thêm nhóm Facebook để bắt đầu crawl dữ liệu"
                    action={{
                      label: "Thêm Nhóm",
                      onClick: () => setGroupModalOpen(true),
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      {/* Add Cookie Modal */}
      <Dialog open={cookieModalOpen} onOpenChange={setCookieModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Thêm Cookie Facebook</DialogTitle>
            <DialogDescription>
              Thêm thông tin tài khoản Facebook mới
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={cookieForm.handleSubmit(onCookieSubmit)}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="account_name">Tên tài khoản</Label>
                <Input
                  id="account_name"
                  placeholder="VD: Tài khoản chính"
                  {...cookieForm.register("account_name")}
                />
                {cookieForm.formState.errors.account_name && (
                  <p className="text-sm text-destructive">
                    {cookieForm.formState.errors.account_name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="cookie_string">Cookie</Label>
                <Textarea
                  id="cookie_string"
                  placeholder="Paste cookie string vào đây..."
                  className="min-h-[100px]"
                  {...cookieForm.register("cookie_string")}
                />
                {cookieForm.formState.errors.cookie_string && (
                  <p className="text-sm text-destructive">
                    {cookieForm.formState.errors.cookie_string.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="user_agent">User Agent (Tùy chọn)</Label>
                <Input
                  id="user_agent"
                  placeholder="Mozilla/5.0..."
                  {...cookieForm.register("user_agent")}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCookieModalOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={createCookie.isPending}>
                {createCookie.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Thêm Cookie
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Group Modal */}
      <Dialog open={groupModalOpen} onOpenChange={setGroupModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Thêm Nhóm Facebook</DialogTitle>
            <DialogDescription>
              Thêm nhóm Facebook mới để crawl dữ liệu
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={groupForm.handleSubmit(onGroupSubmit)}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="group_id">Group ID</Label>
                <Input
                  id="group_id"
                  placeholder="VD: 1234567890"
                  {...groupForm.register("group_id")}
                />
                {groupForm.formState.errors.group_id && (
                  <p className="text-sm text-destructive">
                    {groupForm.formState.errors.group_id.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="group_name">Tên Group</Label>
                <Input
                  id="group_name"
                  placeholder="VD: Nhóm Bất Động Sản HCM"
                  {...groupForm.register("group_name")}
                />
                {groupForm.formState.errors.group_name && (
                  <p className="text-sm text-destructive">
                    {groupForm.formState.errors.group_name.message}
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setGroupModalOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={createGroup.isPending}>
                {createGroup.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Thêm Nhóm
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Cookie Confirm */}
      <ConfirmDialog
        open={!!deleteCookieId}
        onOpenChange={(open) => !open && setDeleteCookieId(null)}
        title="Xóa Cookie"
        description="Bạn có chắc chắn muốn xóa cookie này? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        variant="destructive"
        onConfirm={async () => {
          if (deleteCookieId) {
            await deleteCookie.mutateAsync(deleteCookieId);
            setDeleteCookieId(null);
          }
        }}
        loading={deleteCookie.isPending}
      />

      {/* Delete Group Confirm */}
      <ConfirmDialog
        open={!!deleteGroupId}
        onOpenChange={(open) => !open && setDeleteGroupId(null)}
        title="Xóa Nhóm"
        description="Bạn có chắc chắn muốn xóa nhóm này? Hành động này không thể hoàn tác."
        confirmText="Xóa"
        variant="destructive"
        onConfirm={async () => {
          if (deleteGroupId) {
            await deleteGroup.mutateAsync(deleteGroupId);
            setDeleteGroupId(null);
          }
        }}
        loading={deleteGroup.isPending}
      />
    </div>
  );
}
