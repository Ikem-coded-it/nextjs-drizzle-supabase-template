import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function getSupabaseUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL) is not set",
    );
  }
  return url.replace(/\/$/, "");
}

/**
 * Server-only: bypasses Storage RLS. Never expose this key to the client.
 */
function getServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  }
  return key;
}

function getBucket(): string {
  const bucket =
    process.env.SUPABASE_STORAGE_BUCKET ??
    process.env.SUPABASE_RESUME_BUCKET ??
    "";
  if (!bucket) {
    throw new Error(
      "SUPABASE_STORAGE_BUCKET (or SUPABASE_RESUME_BUCKET) is not set",
    );
  }
  return bucket;
}

let admin: SupabaseClient | null = null;

function getSupabaseAdmin(): SupabaseClient {
  if (!admin) {
    admin = createClient(getSupabaseUrl(), getServiceRoleKey(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return admin;
}

/**
 * Extract object path inside the bucket from a public (or authenticated) object URL,
 * or return the value as-is if it already looks like a storage path.
 */
function objectPathFromResumeUrl(url: string, bucket: string): string {
  const trimmed = url.trim();
  if (!trimmed.startsWith("http")) {
    return trimmed.replace(/^\/+/, "");
  }

  const u = new URL(trimmed);
  const parts = u.pathname.split("/").filter(Boolean);
  const objectIdx = parts.indexOf("object");
  if (
    objectIdx !== -1 &&
    (parts[objectIdx + 1] === "public" ||
      parts[objectIdx + 1] === "authenticated") &&
    parts[objectIdx + 2] === bucket
  ) {
    return decodeURIComponent(parts.slice(objectIdx + 3).join("/"));
  }

  const bucketIdx = parts.indexOf(bucket);
  if (bucketIdx !== -1 && bucketIdx < parts.length - 1) {
    return decodeURIComponent(parts.slice(bucketIdx + 1).join("/"));
  }

  throw new Error("Could not parse Supabase storage path from URL");
}

const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MAX_BYTES = 10 * 1024 * 1024;

class FileUploadService {
  async uploadFile(file: File): Promise<string> {
    const mime = file.type || "application/octet-stream";
    if (!ALLOWED_TYPES.has(mime)) {
      throw new Error("Resume must be a PDF or DOCX file");
    }
    if (file.size > MAX_BYTES) {
      throw new Error("Resume exceeds maximum size (10 MB)");
    }

    const supabase = getSupabaseAdmin();
    const bucket = getBucket();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `resumes/${crypto.randomUUID()}/${safeName}`;
    const body = new Uint8Array(await file.arrayBuffer());

    const { error } = await supabase.storage.from(bucket).upload(path, body, {
      contentType: mime,
      upsert: false,
    });

    if (error) {
      throw new Error(error.message);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async deleteFile(resumeUrlOrKey: string): Promise<void> {
    const supabase = getSupabaseAdmin();
    const bucket = getBucket();
    const objectPath = objectPathFromResumeUrl(resumeUrlOrKey, bucket);

    const { error } = await supabase.storage.from(bucket).remove([objectPath]);

    if (error) {
      throw new Error(error.message);
    }
  }
}

const fileUploadService = new FileUploadService();
export default fileUploadService;
