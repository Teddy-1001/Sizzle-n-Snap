import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { getCurrentUser } from "@/lib/auth/dal";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

function configured(): boolean {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * POST /api/upload — multipart form with a `file` image field.
 * Uploads to Cloudinary (folder sizzle-n-snap/covers) and returns { url }.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in first" }, { status: 401 });

  if (!configured()) {
    return Response.json(
      { error: "Image uploads are not configured yet — paste an image URL instead." },
      { status: 503 }
    );
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return Response.json({ error: "Only JPG, PNG, WebP, GIF or AVIF images" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "Image must be under 8 MB" }, { status: 400 });
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "sizzle-n-snap/covers",
            resource_type: "image",
            transformation: [{ width: 1600, crop: "limit" }, { quality: "auto" }],
          },
          (error, result) => (error || !result ? reject(error) : resolve(result))
        )
        .end(buffer);
    });
    return Response.json({ url: result.secure_url });
  } catch {
    return Response.json({ error: "Upload failed — try again" }, { status: 502 });
  }
}
