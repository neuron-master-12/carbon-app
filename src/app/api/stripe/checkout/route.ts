import { NextResponse } from "next/server";
import { getStripeServer } from "@/lib/stripeServer";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripeServer();
  if (!stripe) {
    return NextResponse.json(
      { error: "STRIPE_SECRET_KEY is not set." },
      { status: 500 }
    );
  }

  try {
    const origin = new URL(request.url).origin;
    const body = await request.json().catch(() => ({}));
    const userId = typeof body?.userId === "string" ? body.userId : "";
    const email = typeof body?.email === "string" ? body.email : "";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
      payment_method_types: ["card"],
      customer_email: email || undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "jpy",
            product_data: {
              name: "炭素会計アドバイザー3級 プレミアム版",
              description: "全300問 + 詳細解説をアンロック",
            },
            unit_amount: 2980,
          },
        },
      ],
      metadata: {
        plan: "premium_lifetime",
        userId,
        email,
      },
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a checkout URL." },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Stripe checkout failed.";
    console.error("[stripe/checkout]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
