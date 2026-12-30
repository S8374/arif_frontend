import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Clears Next.js public storefront Data Cache & ISR pages after Admin updates.
 */
export async function POST(req: NextRequest) {
  const token = req.cookies.get("smri_token")?.value;
  if (!token) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 },
    );
  }

  revalidateTag("store-public", "max");
  revalidatePath("/", "layout");
  revalidatePath("/shop", "page");

  return NextResponse.json({
    success: true,
    revalidated: true,
    timestamp: Date.now(),
  });
}
