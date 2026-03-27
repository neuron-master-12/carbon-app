import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeServer } from "@/lib/stripeServer";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: Request) {
  const stripe = getStripeServer();
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET." },
      { status: 500 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature." }, { status: 400 });
  }

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${(error as Error).message}` },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const paid = session.payment_status === "paid";
    if (paid) {
      const metadata = session.metadata ?? {};
      const userId = metadata.userId || null;
      const email = metadata.email || session.customer_details?.email || null;

      const supabaseAdmin = getSupabaseAdmin();
      if (supabaseAdmin) {
        if (userId) {
          await supabaseAdmin
            .from("user_profiles")
            .upsert(
              {
                id: userId,
                email,
                is_premium: true,
                premium_updated_at: new Date().toISOString(),
              },
              { onConflict: "id" }
            );
        } else if (email) {
          await supabaseAdmin
            .from("user_profiles")
            .upsert(
              {
                email,
                is_premium: true,
                premium_updated_at: new Date().toISOString(),
              },
              { onConflict: "email" }
            );
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
