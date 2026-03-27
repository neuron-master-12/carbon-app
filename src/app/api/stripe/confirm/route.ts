import { NextResponse } from "next/server";
import { getStripeServer } from "@/lib/stripeServer";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripeServer();
  if (!stripe) {
    return NextResponse.json(
      { error: "STRIPE_SECRET_KEY is not set." },
      { status: 500 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const sessionId = String(body?.sessionId || "");
  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required." }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const paid = session.payment_status === "paid";
  if (!paid) {
    return NextResponse.json({ premium: false });
  }

  const metadata = session.metadata ?? {};
  const userId = metadata.userId || null;
  const email = metadata.email || session.customer_details?.email || null;
  const supabaseAdmin = getSupabaseAdmin();

  // Optional DB sync: requires SUPABASE_SERVICE_ROLE_KEY and user_profiles table.
  if (supabaseAdmin) {
    if (userId) {
      await supabaseAdmin.from("user_profiles").upsert(
        {
          id: userId,
          email,
          is_premium: true,
          premium_updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
    } else if (email) {
      await supabaseAdmin.from("user_profiles").upsert(
        {
          email,
          is_premium: true,
          premium_updated_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );
    }
  }

  return NextResponse.json({ premium: true, email, userId });
}
