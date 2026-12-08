export interface PricingStage {
  stage: string;
  hourly_usd: number;
  preply_commission_pct: number;
  net_take_home_usd: number;
  trigger: string;
}

export interface AvailabilitySlot {
  day: string;
  utc_range: string;
  demand: string;
  reason: string;
}

export interface CompetitorSampleOut {
  headline: string;
  price_usd: number;
  is_super_tutor: boolean;
}

export interface LiveMarketSnapshotOut {
  source: string;
  checked_url: string;
  total_tutors_estimate?: number | null;
  sampled_count: number;
  price_min_usd: number;
  price_median_usd: number;
  price_max_usd: number;
  suggested_entry_usd: number;
  super_tutor_share_pct: number;
  top_competitors: CompetitorSampleOut[];
  market_insights_fa: string[];
  existing_profile_scan?: Record<string, unknown> | null;
}

export interface ProfileDraftOut {
  id: string;
  access_level: "preview_locked" | "full_unlocked";
  is_locked: boolean;
  audit_score: number;
  audit_findings: string[];
  unfair_advantage: string;
  niche_title: string;
  recommended_price: number;
  pricing_ladder: {
    recommended_entry_usd: number;
    trial_commission_note: string;
    stages: PricingStage[];
  };
  headline: string;
  bio_sections: {
    intro: string | null;
    experience: string | null;
    motivation: string | null;
    cta: string | null;
  };
  video_script: string | null;
  video_checklist: string[];
  availability_heatmap: AvailabilitySlot[] | null;
  locked_sections: string[];
  policy_check_passed: boolean;
  policy_warnings: string[];
  model_used: string;
  quota_remaining?: number | null;
  live_market?: LiveMarketSnapshotOut | null;
}

export interface OnboardingPayload {
  target_language: string;
  native_language: string;
  spoken_languages: { lang: string; level: string }[];
  region_country: string;
  timezone: string;
  is_native_speaker: boolean;
  experience_summary: string;
  certifications: string[];
  preply_review_count: number;
  existing_headline?: string;
  existing_bio?: string;
  target_audience?: string[];
  target_levels?: string[];
  specialties?: string[];
  teaching_methodology?: string;
  unique_story_hook?: string;
  tone_preference?: string;
  weekly_hours_available?: number;
  preply_profile_url?: string;
}

export type ProfileSectionKey =
  | "headline"
  | "intro"
  | "experience"
  | "motivation"
  | "cta"
  | "video_script";

export interface RefineChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ProfileSectionRefineOut {
  draft_id: string;
  section: ProfileSectionKey;
  updated_text: string;
  assistant_reply_fa: string;
  policy_check_passed: boolean;
  policy_warnings: string[];
  model_used: string;
}

function resolveApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    return process.env.NEXT_PUBLIC_API_BASE_URL;
  }
  if (typeof window !== "undefined") {
    const isLocalDev =
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1") &&
      window.location.port === "3000";
    return isLocalDev ? "http://localhost:8000/api/v1" : "/api/v1";
  }
  return "/api/v1";
}

const TOKEN_KEY = "veloa_access_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`${resolveApiBase()}${path}`, { ...init, headers });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(errBody.detail || `API Error ${res.status}`, res.status);
  }
  return res.json() as Promise<T>;
}

export async function requestOtp(phone_e164: string) {
  return apiFetch<{ sent: boolean; dev_otp_code?: string }>("/auth/otp/request", {
    method: "POST",
    body: JSON.stringify({ phone_e164 }),
  });
}

export interface AuthTokenOut {
  access_token: string;
  token_type: string;
  user_id: string;
  is_new_user: boolean;
}

export interface AuthOtpSentOut {
  sent: boolean;
  phone: string;
  masked: string;
  expires_in_seconds: number;
  resend_after_seconds: number;
  dev_otp_code?: string | null;
}

export interface AuthProofOut {
  phone: string;
  masked: string;
  proof_token: string;
}

export async function loginWithPassword(phone: string, password: string) {
  const data = await apiFetch<AuthTokenOut>("/auth/login/password", {
    method: "POST",
    body: JSON.stringify({ phone, password }),
  });
  setStoredToken(data.access_token);
  return data;
}

export async function requestLoginOtp(phone: string) {
  return apiFetch<AuthOtpSentOut>("/auth/login/otp/request", {
    method: "POST",
    body: JSON.stringify({ phone }),
  });
}

export async function verifyLoginOtp(phone: string, otp_code: string) {
  const data = await apiFetch<AuthTokenOut>("/auth/login/otp/verify", {
    method: "POST",
    body: JSON.stringify({ phone, otp_code }),
  });
  setStoredToken(data.access_token);
  return data;
}

export async function requestRegisterOtp(phone: string, referral_code?: string) {
  return apiFetch<AuthOtpSentOut>("/auth/register/request-otp", {
    method: "POST",
    body: JSON.stringify({
      phone,
      referral_code: referral_code?.trim() || undefined,
    }),
  });
}

export async function verifyRegisterOtp(phone: string, otp_code: string) {
  return apiFetch<AuthProofOut>("/auth/register/verify-otp", {
    method: "POST",
    body: JSON.stringify({ phone, otp_code }),
  });
}

export async function completeRegister(payload: {
  phone: string;
  proof_token: string;
  full_name: string;
  password: string;
  referral_code?: string;
}) {
  const data = await apiFetch<AuthTokenOut>("/auth/register/complete", {
    method: "POST",
    body: JSON.stringify({ ...payload, ui_locale: "fa" }),
  });
  setStoredToken(data.access_token);
  return data;
}

export async function requestForgotOtp(phone: string) {
  return apiFetch<AuthOtpSentOut>("/auth/forgot/request-otp", {
    method: "POST",
    body: JSON.stringify({ phone }),
  });
}

export async function verifyForgotOtp(phone: string, otp_code: string) {
  return apiFetch<AuthProofOut>("/auth/forgot/verify-otp", {
    method: "POST",
    body: JSON.stringify({ phone, otp_code }),
  });
}

export async function completeForgotPassword(payload: {
  phone: string;
  proof_token: string;
  new_password: string;
}) {
  const data = await apiFetch<AuthTokenOut>("/auth/forgot/complete", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setStoredToken(data.access_token);
  return data;
}

export async function verifyOtp(phone_e164: string, otp_code: string, full_name: string) {
  const data = await apiFetch<{
    access_token: string;
    user_id: string;
    is_new_user: boolean;
  }>("/auth/otp/verify", {
    method: "POST",
    body: JSON.stringify({ phone_e164, otp_code, full_name, ui_locale: "fa" }),
  });
  setStoredToken(data.access_token);
  return data;
}

export interface TutorOnboardingOut extends OnboardingPayload {
  tutor_profile_id: string;
  agent_code: string;
  last_live_market?: LiveMarketSnapshotOut | null;
}

export async function getPreplyOnboarding() {
  return apiFetch<TutorOnboardingOut | null>("/agents/preply/onboarding");
}

export async function savePreplyOnboarding(payload: OnboardingPayload) {
  return apiFetch<TutorOnboardingOut>("/agents/preply/onboarding", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function scanPreplyLiveMarket(payload: {
  target_language: string;
  native_language: string;
  is_native_speaker: boolean;
  preply_profile_url?: string;
}) {
  return apiFetch<LiveMarketSnapshotOut>("/agents/preply/market-scan", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function generatePreplyProfile(payload: {
  existing_headline?: string;
  existing_bio?: string;
  preferred_niche?: string;
  run_live_market_scan?: boolean;
  preply_profile_url?: string;
}) {
  return apiFetch<ProfileDraftOut>("/agents/preply/profile/generate", {
    method: "POST",
    body: JSON.stringify({ run_live_market_scan: true, ...payload }),
  });
}

export async function refinePreplyProfileSection(
  draftId: string,
  payload: {
    section: ProfileSectionKey;
    instruction: string;
    history: RefineChatTurn[];
  }
) {
  return apiFetch<ProfileSectionRefineOut>(`/agents/preply/profile/${draftId}/refine`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getLatestPreplyProfile() {
  return apiFetch<ProfileDraftOut | null>("/agents/preply/profile/latest");
}

export async function devUnlockPreplyProfile() {
  return apiFetch<ProfileDraftOut>("/agents/preply/profile/dev-unlock", {
    method: "POST",
  });
}

// ---------- Modules 2 & 3 Types & API ----------

export interface ChatReplyOption {
  label: string;
  strategy: string;
  text: string;
  policy_passed: boolean;
}

export interface ChatDraftResponse {
  interaction_id: number;
  replies: ChatReplyOption[];
  policy_check_passed: boolean;
  policy_warnings: string[];
  quota_remaining: number;
  model_used: string;
}

export interface StudentOut {
  id: string;
  display_name: string;
  goal_summary: string | null;
  cefr_level: string | null;
  funnel_stage: string;
  review_requested: boolean;
  created_at: string;
}

export interface TrialBlueprintRequestPayload {
  student_id: string;
  duration_minutes: number;
  tutor_intro_style?: string;
  teaching_methodology?: string;
  materials_and_books?: string;
  mini_lesson_topic?: string;
  student_background_notes?: string;
  subscription_offer_plan?: string;
}

export interface TrialBlueprintOut {
  lesson_id: string;
  student_id: string;
  duration_minutes: number;
  lesson_minutes_allocated?: number;
  blocks: {
    minute_range: string;
    duration_minutes?: number;
    block_type?: string;
    title: string;
    script_prompts: string[];
    goal: string;
  }[];
  conversion_tip: string;
  quota_remaining: number;
  model_used: string;
}

export interface PostTrialFollowupOut {
  lesson_id: string;
  vocabulary_list: { term: string; note: string }[];
  grammar_fixes: { mistake: string; correction: string }[];
  homework_plan: string;
  followup_message: string;
  policy_check_passed: boolean;
  model_used: string;
}

export interface SuperTutorStatusOut {
  overall_readiness_pct: number;
  is_eligible_now: boolean;
  criteria: {
    key: string;
    label_fa: string;
    current_value: string;
    target_label: string;
    met: boolean;
  }[];
  action_items: string[];
  cancellation_guard_tip: string;
  raw_metrics: Record<string, number>;
}

export interface ExternalFunnelResponse {
  niche: string;
  weekly_ideas: {
    platform: string;
    hook: string;
    script: string;
    cta: string;
  }[];
}

export async function draftPreplyChat(payload: {
  student_message: string;
  student_name?: string;
  source_channel?: "web" | "chrome_ext" | "telegram_bot";
}) {
  return apiFetch<ChatDraftResponse>("/agents/preply/chat/draft", {
    method: "POST",
    body: JSON.stringify({ source_channel: "web", ...payload }),
  });
}

export async function listPreplyStudents() {
  return apiFetch<StudentOut[]>("/agents/preply/students");
}

export async function createPreplyStudent(payload: {
  display_name: string;
  goal_summary: string;
  cefr_level: string;
}) {
  return apiFetch<StudentOut>("/agents/preply/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function generateTrialBlueprint(
  payload: TrialBlueprintRequestPayload
) {
  return apiFetch<TrialBlueprintOut>("/agents/preply/lessons/trial-blueprint", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function generatePostTrialFollowup(lesson_id: string, tutor_notes: string) {
  return apiFetch<PostTrialFollowupOut>(`/agents/preply/lessons/${lesson_id}/followup`, {
    method: "POST",
    body: JSON.stringify({ tutor_notes }),
  });
}

export async function getSuperTutorStatus() {
  return apiFetch<SuperTutorStatusOut>("/agents/preply/super-tutor");
}

export async function updateSuperTutorStatus(metrics: Record<string, number>) {
  return apiFetch<SuperTutorStatusOut>("/agents/preply/super-tutor", {
    method: "PUT",
    body: JSON.stringify(metrics),
  });
}

export async function getWeeklyFunnel() {
  return apiFetch<ExternalFunnelResponse>("/agents/preply/funnel/weekly");
}

// ---------- Phase 3: Modular Billing, Entitlements & Admin Cost Ledger ----------

export interface EntitlementOut {
  module_code: string;
  agent_code: string;
  billing_cycle: string;
  audio_engine: string;
  is_enabled: boolean;
  quota_unit: string;
  quota_total: number;
  quota_remaining: number;
  resets_at: string | null;
}

export interface CatalogSKUOut {
  sku: string;
  title_fa: string;
  layer: "subscription" | "token_topup" | "one_time" | "monthly" | "metered_pack";
  description_fa: string;
  price_toman: number;
  price_irr: number;
  price_usd: number;
  tokens_granted?: number;
  badge_fa?: string | null;
}

export interface CatalogResponse {
  agent_code: string;
  model_tier: "economic" | "strong";
  eligible_for_72h_mod1_bonus: boolean;
  bonus_message_fa: string;
  items: CatalogSKUOut[];
}

export interface CheckoutResponse {
  transaction_id: string;
  authority: string;
  gateway: string;
  currency: string;
  amount: number;
  bonus_mod1_unlocked: boolean;
  payment_url: string;
}

export interface AdminUsageSummaryOut {
  total_users: number;
  paid_transactions_count: number;
  total_revenue_irr: number;
  total_revenue_toman: number;
  total_arvan_cost_irr: number;
  total_arvan_cost_toman: number;
  estimated_gross_margin_pct: number;
  breakdown_by_model: {
    arvan_model_id: string;
    calls_count: number;
    total_input_tokens: number;
    total_output_tokens: number;
    total_audio_seconds: number;
    total_cost_irr: number;
    total_cost_toman: number;
  }[];
}

export async function getEntitlements(agent_code = "preply_tutor") {
  return apiFetch<EntitlementOut[]>(`/entitlements?agent_code=${encodeURIComponent(agent_code)}`);
}

export async function getBillingCatalog(model_tier: "economic" | "strong" = "economic") {
  return apiFetch<CatalogResponse>(`/billing/catalog?agent_code=preply_tutor&model_tier=${model_tier}`);
}

export async function createBillingCheckout(payload: {
  skus: string[];
  model_tier: "economic" | "strong";
  currency: "IRR" | "USD";
  gateway: "zarinpal" | "sandbox";
}) {
  return apiFetch<CheckoutResponse>("/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ agent_code: "preply_tutor", ...payload }),
  });
}

export async function verifyBillingPayment(authority: string) {
  return apiFetch<{ id: string; status: string; ref_id: string | null; bonus_mod1_unlocked: boolean }>(
    "/billing/verify",
    {
      method: "POST",
      body: JSON.stringify({ authority }),
    }
  );
}

export async function getAdminUsageSummary(adminKey: string) {
  return apiFetch<AdminUsageSummaryOut>("/admin/usage-summary", {
    headers: { "X-Admin-Key": adminKey },
  });
}

// ---------- Admin System Settings & Live Connection Test ----------

export interface AdminSettingsOut {
  app_env: string;
  frontend_base_url: string;
  arvan_base_url: string;
  arvan_auth_prefix: string;
  arvan_api_key_set: boolean;
  arvan_api_key_masked: string;
  model_econ_strategy: string;
  model_econ_fast: string;
  model_econ_crm: string;
  model_strong_strategy: string;
  model_strong_fast: string;
  model_strong_crm: string;
  model_embedding: string;
  model_stt: string;
  zarinpal_sandbox: boolean;
  zarinpal_merchant_id_set: boolean;
  zarinpal_merchant_id_masked: string;
  telegram_bot_token_set: boolean;
  telegram_bot_token_masked: string;
}

export interface AdminSettingsUpdatePayload {
  app_env?: string;
  frontend_base_url?: string;
  arvan_base_url?: string;
  arvan_auth_prefix?: string;
  arvan_api_key?: string;
  model_econ_strategy?: string;
  model_econ_fast?: string;
  model_econ_crm?: string;
  model_strong_strategy?: string;
  model_strong_fast?: string;
  model_strong_crm?: string;
  model_embedding?: string;
  model_stt?: string;
  zarinpal_sandbox?: boolean;
  zarinpal_merchant_id?: string;
  telegram_bot_token?: string;
  new_admin_api_key?: string;
}

export interface ArvanTestOut {
  ok: boolean;
  mode: string;
  model_tested: string;
  base_url: string;
  latency_ms: number;
  reply_preview: string;
  detail_fa: string;
}

export async function getAdminSettings(adminKey: string) {
  return apiFetch<AdminSettingsOut>("/admin/settings", {
    headers: { "X-Admin-Key": adminKey },
  });
}

export async function updateAdminSettings(
  adminKey: string,
  payload: AdminSettingsUpdatePayload
) {
  return apiFetch<{
    saved_keys: string[];
    admin_key_rotated: boolean;
    settings: AdminSettingsOut;
  }>("/admin/settings", {
    method: "PUT",
    headers: { "X-Admin-Key": adminKey },
    body: JSON.stringify(payload),
  });
}

export async function testArvanConnection(
  adminKey: string,
  payload: {
    arvan_base_url?: string;
    arvan_api_key?: string;
    arvan_auth_prefix?: string;
    model_id?: string;
  }
) {
  return apiFetch<ArvanTestOut>("/admin/test-arvan", {
    method: "POST",
    headers: { "X-Admin-Key": adminKey },
    body: JSON.stringify(payload),
  });
}

// ---------- Full-Access Customer & Admin Dashboards ----------

export interface DashboardOrderItem {
  id: string;
  user_id?: string;
  user_name?: string;
  user_phone?: string;
  authority: string;
  ref_id: string | null;
  agent_code?: string;
  gateway: string;
  currency: string;
  amount_toman: number;
  model_tier: string;
  items_json: string[];
  items_titles_fa: string[];
  status: string;
  bonus_mod1_unlocked: boolean;
  created_at: string | null;
  paid_at: string | null;
}

export interface CustomerDashboardOut {
  user: {
    id: string;
    full_name: string;
    phone_e164: string;
    ui_locale: string;
    created_at: string | null;
  };
  wallet?: {
    token_balance: number;
    token_value_toman: number;
    preferred_model_tier: "economic" | "strong" | string;
    total_tokens_spent: number;
    active_strong_model: string;
    active_econ_model: string;
  };
  active_plan: {
    model_tier: "economic" | "strong" | string;
    plan_mode: string;
    status: string;
    expires_at: string | null;
    active_modules_count: number;
    can_switch_tier?: boolean;
  };
  kpis: {
    total_orders: number;
    paid_orders: number;
    total_spent_toman: number;
    active_students: number;
    drafts_generated: number;
    total_ai_calls: number;
    chat_quota_remaining: number;
    audio_minutes_remaining: number;
  };
  profile_summary: {
    has_profile: boolean;
    target_language: string | null;
    region_country: string | null;
    audit_score: number | null;
    recommended_price: number | null;
    niche_title: string | null;
    headline: string | null;
  };
  entitlements: {
    module_code: string;
    title_fa: string;
    agent_code: string;
    billing_cycle: string;
    audio_engine: string;
    quota_unit: string;
    quota_total: number;
    quota_remaining: number;
    used_pct: number;
    resets_at: string | null;
  }[];
  orders: DashboardOrderItem[];
  recent_activity: {
    id: number;
    module_code: string;
    module_title_fa: string;
    model_id: string;
    input_tokens: number;
    output_tokens: number;
    audio_seconds: number;
    veloa_tokens_charged?: number;
    created_at: string | null;
  }[];
  daily_usage_7d: { date: string; calls: number; tokens: number }[];
}

export interface AdminOverviewOut {
  kpis: {
    total_users: number;
    active_subscriptions: number;
    paid_orders: number;
    pending_orders: number;
    total_revenue_toman: number;
    total_arvan_cost_toman: number;
    net_profit_toman: number;
    gross_margin_pct: number;
    total_ai_calls: number;
    total_students: number;
    total_drafts: number;
  };
  daily_metrics_7d: {
    date: string;
    revenue_toman: number;
    cost_toman: number;
    ai_calls: number;
  }[];
  model_breakdown: {
    arvan_model_id: string;
    calls_count: number;
    total_input_tokens: number;
    total_output_tokens: number;
    total_audio_seconds: number;
    total_cost_irr: number;
    total_cost_toman: number;
  }[];
  users: {
    id: string;
    full_name: string;
    phone_e164: string;
    created_at: string | null;
    token_balance?: number;
    model_tier: string;
    plan_mode: string;
    sub_status: string;
    expires_at: string | null;
    active_modules: string[];
    orders_count: number;
    spent_toman: number;
    ai_calls_count: number;
    arvan_cost_toman: number;
  }[];
  orders: DashboardOrderItem[];
  recent_usage: {
    id: number;
    user_name: string;
    user_phone: string;
    module_code: string;
    module_title_fa: string;
    model_id: string;
    input_tokens: number;
    output_tokens: number;
    audio_seconds: number;
    cost_toman: number;
    veloa_tokens_charged?: number;
    created_at: string | null;
  }[];
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  try {
    window.sessionStorage.removeItem("veloa_nav_user_state_v1");
  } catch {
    // ignore storage errors
  }
}

export async function getCustomerDashboard() {
  return apiFetch<CustomerDashboardOut>("/customer/dashboard");
}

export async function updateCustomerProfile(payload: {
  full_name: string;
  ui_locale: "fa" | "en";
}) {
  return apiFetch<{ updated: boolean; full_name: string; ui_locale: string }>(
    "/customer/profile",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export async function switchCustomerModelTier(
  model_tier: "economic" | "strong"
) {
  return apiFetch<{ ok: boolean; model_tier: "economic" | "strong" }>(
    "/customer/model-tier",
    {
      method: "PATCH",
      body: JSON.stringify({ model_tier }),
    }
  );
}

export async function getAdminOverview(adminKey: string) {
  return apiFetch<AdminOverviewOut>("/admin/overview", {
    headers: { "X-Admin-Key": adminKey },
  });
}

export async function adminProvisionUser(
  adminKey: string,
  payload: {
    full_name: string;
    phone: string;
    model_tier: "economic" | "strong";
    plan_preset: "free" | "mod1_only" | "growth_bundle" | "full_all_modules";
    duration_days: number;
    grant_tokens?: number;
  }
) {
  return apiFetch<{
    ok: boolean;
    created: boolean;
    user_id: string;
    phone_e164: string;
    full_name: string;
  }>("/admin/users", {
    method: "POST",
    headers: { "X-Admin-Key": adminKey },
    body: JSON.stringify(payload),
  });
}

export async function adminUpdateOrderStatus(
  adminKey: string,
  orderId: string,
  status: "paid" | "pending" | "failed" | "refunded"
) {
  return apiFetch<{ ok: boolean; order_id: string; status: string; ref_id: string | null }>(
    `/admin/orders/${orderId}/status`,
    {
      method: "PATCH",
      headers: { "X-Admin-Key": adminKey },
      body: JSON.stringify({ status }),
    }
  );
}
