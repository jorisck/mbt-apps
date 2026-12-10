"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@mbt/api-client/auth";
import { setSession, clearSession, getSession, requireAuth } from "../../lib/auth-session";

export type AuthState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  unverifiedEmail?: string;
};

function authClient() {
  return createAuthClient({
    baseUrl: process.env.API_URL ?? "http://api.localhost:8000",
    apiKey: process.env.API_BFF_KEY,
  });
}

function apiErrorToState(detail: string): AuthState {
  return { ok: false, message: detail };
}

// ─── Inscription ───────────────────────────────────────────────────────────

export async function register(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = (formData.get("email") as string | null)?.trim() ?? "";
  const password = (formData.get("password") as string | null) ?? "";
  const confirm = (formData.get("confirm") as string | null) ?? "";
  const first_name = (formData.get("first_name") as string | null)?.trim() ?? "";
  const last_name = (formData.get("last_name") as string | null)?.trim() ?? "";
  const phone = (formData.get("phone") as string | null)?.trim() ?? "";

  const errors: Record<string, string[]> = {};
  if (!email) errors.email = ["Adresse e-mail requise."];
  if (!password || password.length < 8) errors.password = ["Au moins 8 caractères."];
  if (password !== confirm) errors.confirm = ["Les mots de passe ne correspondent pas."];
  if (!first_name) errors.first_name = ["Prénom requis."];
  if (!last_name) errors.last_name = ["Nom requis."];
  if (!phone) errors.phone = ["Numéro de téléphone requis."];
  if (Object.keys(errors).length) return { ok: false, errors };

  const result = await authClient().register({
    email,
    password,
    first_name,
    last_name,
    phone,
    language: "fr",
  });

  if (!result.ok) return apiErrorToState(result.error.detail);
  return { ok: true, message: result.data.message };
}

// ─── Connexion ─────────────────────────────────────────────────────────────

export async function login(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = (formData.get("email") as string | null)?.trim() ?? "";
  const password = (formData.get("password") as string | null) ?? "";

  if (!email || !password) {
    return { ok: false, message: "E-mail et mot de passe requis." };
  }

  const result = await authClient().login({ email, password, device_label: "site_handycab" });
  if (!result.ok) {
    const isUnverified = result.error.detail.toLowerCase().includes("vérifiez votre adresse");
    return {
      ok: false,
      message: result.error.detail,
      ...(isUnverified ? { unverifiedEmail: email } : {}),
    };
  }

  await setSession({ a: result.data.access_token, r: result.data.refresh_token });
  redirect("/compte");
}

export async function resendVerification(email: string): Promise<AuthState> {
  const trimmed = email.trim();
  if (!trimmed) return { ok: false, message: "Adresse e-mail requise." };
  const result = await authClient().resendVerification(trimmed);
  if (!result.ok) return apiErrorToState(result.error.detail);
  return { ok: true, message: result.data.message };
}

// ─── Déconnexion ───────────────────────────────────────────────────────────

export async function logout(): Promise<void> {
  const session = await getSession();
  if (session) {
    await authClient().logout(session.r).catch(() => {});
    await clearSession();
  }
  redirect("/");
}

// ─── Mot de passe oublié ───────────────────────────────────────────────────

export async function forgotPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = (formData.get("email") as string | null)?.trim() ?? "";
  if (!email) return { ok: false, message: "Adresse e-mail requise." };

  await authClient().forgotPassword(email);
  return {
    ok: true,
    message: "Si cette adresse est connue, un e-mail a été envoyé.",
  };
}

// ─── Réinitialisation du mot de passe ──────────────────────────────────────

export async function resetPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const token = (formData.get("token") as string | null) ?? "";
  const password = (formData.get("password") as string | null) ?? "";
  const confirm = (formData.get("confirm") as string | null) ?? "";

  if (!token) return { ok: false, message: "Jeton manquant." };
  const errors: Record<string, string[]> = {};
  if (!password || password.length < 8) errors.password = ["Au moins 8 caractères."];
  if (password !== confirm) errors.confirm = ["Les mots de passe ne correspondent pas."];
  if (Object.keys(errors).length) return { ok: false, errors };

  const result = await authClient().resetPassword({ token, password });
  if (!result.ok) return apiErrorToState(result.error.detail);
  return { ok: true, message: result.data.message };
}

// ─── Mise à jour du profil ─────────────────────────────────────────────────

export async function updateProfile(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { accessToken } = await requireAuth();

  const first_name = (formData.get("first_name") as string | null)?.trim() ?? "";
  const last_name = (formData.get("last_name") as string | null)?.trim() ?? "";
  const phone = (formData.get("phone") as string | null)?.trim() ?? "";
  const language = (formData.get("language") as string | null)?.trim() ?? "fr";

  const errors: Record<string, string[]> = {};
  if (!first_name) errors.first_name = ["Prénom requis."];
  if (!last_name) errors.last_name = ["Nom requis."];
  if (!phone || phone.length < 6) errors.phone = ["Numéro de téléphone invalide."];
  if (!["fr", "nl", "en"].includes(language)) errors.language = ["Langue invalide."];
  if (Object.keys(errors).length) return { ok: false, errors };

  const result = await authClient().updateProfile(accessToken, {
    first_name,
    last_name,
    phone,
    language,
  });

  if (!result.ok) return apiErrorToState(result.error.detail);

  revalidatePath("/compte");
  revalidatePath("/compte/profil");
  return { ok: true, message: "Vos informations ont été mises à jour." };
}

// ─── Mise à jour d'une demande en attente ──────────────────────────────────

export async function updateDemande(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { accessToken } = await requireAuth();

  const demandeId = (formData.get("demande_id") as string | null)?.trim() ?? "";
  const pickupDate = (formData.get("pickup_date") as string | null)?.trim() ?? "";
  const pickupTime = (formData.get("pickup_time") as string | null)?.trim() ?? "";
  const returnDate = (formData.get("return_date") as string | null)?.trim() ?? "";
  const returnTime = (formData.get("return_time") as string | null)?.trim() ?? "";
  const pickupAddress = (formData.get("pickup_address") as string | null)?.trim() ?? "";
  const dropoffAddress = (formData.get("dropoff_address") as string | null)?.trim() ?? "";
  const pickupInstructions = (formData.get("pickup_instructions") as string | null)?.trim() ?? "";
  const passengerCountRaw = (formData.get("passenger_count") as string | null)?.trim() ?? "1";
  const comment = (formData.get("comment") as string | null)?.trim() ?? "";

  if (!demandeId) return { ok: false, message: "Identifiant de demande manquant." };

  const errors: Record<string, string[]> = {};
  if (!pickupDate || !pickupTime) errors.pickup_at = ["Date et heure de départ requises."];
  if (!pickupAddress) errors.pickup_address = ["Adresse de départ requise."];
  if (!dropoffAddress) errors.dropoff_address = ["Adresse de destination requise."];
  const passengerCount = Number(passengerCountRaw);
  if (!Number.isInteger(passengerCount) || passengerCount < 1 || passengerCount > 8) {
    errors.passenger_count = ["Entre 1 et 8 passagers."];
  }
  if (Object.keys(errors).length) return { ok: false, errors };

  const result = await authClient().updateDemande(accessToken, demandeId, {
    pickup_at: `${pickupDate}T${pickupTime}`,
    return_at: returnDate && returnTime ? `${returnDate}T${returnTime}` : "",
    pickup_address: { formatted: pickupAddress },
    dropoff_address: { formatted: dropoffAddress },
    pickup_instructions: pickupInstructions,
    passenger_count: passengerCount,
    comment,
  });

  if (!result.ok) return apiErrorToState(result.error.detail);

  revalidatePath(`/compte/demandes/${demandeId}`);
  revalidatePath("/compte/demandes");
  return { ok: true, message: "Votre demande a bien été modifiée." };
}
