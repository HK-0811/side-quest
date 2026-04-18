import { NextRequest } from "next/server";

import { QUEST_EVIDENCE_BUCKET, createSupabaseAdminClient } from "@/lib/supabase";
import { ApiRouteError, handleRouteError, jsonResponse, requireUser } from "@/lib/server";

export const runtime = "nodejs";

const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(request);
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new ApiRouteError(400, "FILE_REQUIRED", "Upload requests must include a file field.");
    }

    if (!(file.type in ALLOWED_IMAGE_TYPES)) {
      throw new ApiRouteError(
        400,
        "INVALID_FILE_TYPE",
        "Only JPG, PNG, and WEBP images are allowed.",
      );
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      throw new ApiRouteError(400, "FILE_TOO_LARGE", "File size must be 5MB or smaller.");
    }

    const extension = ALLOWED_IMAGE_TYPES[file.type];
    const uploadPath = `${user.id}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const adminClient = createSupabaseAdminClient();

    const { error } = await adminClient.storage.from(QUEST_EVIDENCE_BUCKET).upload(uploadPath, bytes, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      throw new ApiRouteError(500, error.name ?? "UPLOAD_FAILED", error.message, error);
    }

    const { data } = adminClient.storage.from(QUEST_EVIDENCE_BUCKET).getPublicUrl(uploadPath);

    return jsonResponse(
      {
        path: uploadPath,
        url: data.publicUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
