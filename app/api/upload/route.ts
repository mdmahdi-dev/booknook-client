import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

function errorResponse(status: number, message: string) {
  return NextResponse.json({ error: { status, message } }, { status });
}

/**
 * Uploads a book cover to imgbb. The API key is read from the server-only
 * IMGBB_API_KEY environment variable so it never reaches the browser.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return errorResponse(401, "Please sign in to upload a book cover.");
  }

  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    return errorResponse(
      503,
      "Cover uploads are not configured. Add IMGBB_API_KEY to your environment."
    );
  }

  let form: FormData;

  try {
    form = await request.formData();
  } catch {
    return errorResponse(400, "Upload a cover image as form data.");
  }

  const file = form.get("image");

  if (!(file instanceof File)) {
    return errorResponse(400, "Choose a cover image to upload.");
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return errorResponse(
      400,
      "Use a JPG, PNG, WebP, GIF, or AVIF cover image."
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return errorResponse(400, "Cover images must be 5 MB or smaller.");
  }

  try {
    const body = new FormData();
    const buffer = Buffer.from(await file.arrayBuffer());

    body.append("image", buffer.toString("base64"));
    body.append("name", file.name.slice(0, 100) || "book-cover");

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      { method: "POST", body, cache: "no-store" }
    );

    if (!response.ok) {
      console.error("[upload] imgbb responded with", response.status);
      return errorResponse(
        502,
        "The image host could not accept this cover. Please try again."
      );
    }

    const data: unknown = await response.json();
    const url =
      data &&
      typeof data === "object" &&
      "data" in data &&
      data.data &&
      typeof data.data === "object" &&
      "url" in data.data &&
      typeof data.data.url === "string"
        ? data.data.url
        : null;

    if (!url) {
      return errorResponse(
        502,
        "The image host returned an unexpected response. Please try again."
      );
    }

    return NextResponse.json({ url });
  } catch (error) {
    console.error("[upload] Failed to upload cover:", error);
    return errorResponse(
      502,
      "Could not upload the cover image. Please try again."
    );
  }
}
