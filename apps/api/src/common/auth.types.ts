import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Request } from "express";

export type MembershipRole =
  | "super_admin"
  | "owner"
  | "admin"
  | "commercial_manager"
  | "doctor"
  | "secretary"
  | "supervisor"
  | "training_user";

export type TenantMembership = {
  id: string;
  tenant_id: string;
  role: MembershipRole;
  status: "invited" | "active" | "suspended";
};

export type AuthContext = {
  accessToken: string;
  user: User;
  supabase: SupabaseClient;
};

export type ApiRequest = Request & {
  auth?: AuthContext;
  tenant?: TenantMembership;
  requestId?: string;
};

