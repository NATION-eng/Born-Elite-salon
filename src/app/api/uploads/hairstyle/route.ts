import { NextRequest, NextResponse } from "next/server";
import {
  createSignedPhotoUrl,
  processAndStoreHairstylePhoto,
  readSignedLocalPhoto,
} from "@/lib/uploads";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a valid image file." },
        { status: 400 }
      );
    }

    const stored = await processAndStoreHairstylePhoto(file);
    const signedPreviewUrl = await createSignedPhotoUrl(stored.storagePath, 600);

    return NextResponse.json({
      ok: true,
      storagePath: stored.storagePath,
      signedPreviewUrl,
      byteSize: stored.byteSize,
      mimeType: stored.mimeType,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const file = searchParams.get("file") ?? "";
  const exp = searchParams.get("exp") ?? "";
  const sig = searchParams.get("sig") ?? "";

  const buf = await readSignedLocalPhoto(file, exp, sig);
  if (!buf) {
    return NextResponse.json(
      { error: "Signed URL expired or unauthorized." },
      { status: 403 }
    );
  }

  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, max-age=60",
    },
  });
}
