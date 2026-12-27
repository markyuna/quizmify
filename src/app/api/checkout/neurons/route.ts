import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";

import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { getStripe } from "@/lib/stripe";
import { getSiteUrl } from "@/lib/site";
import { getNeuronPackage, isNeuronPackageKey } from "@/lib/neurons/shop";
import { reportRouteError } from "@/lib/errors/report";

/**
 * Opens a Stripe Checkout session for one Neuron package and records a
 * `pending` NeuronPurchase row keyed on the session id. The webhook
 * (POST /api/stripe/webhook, branched on metadata.kind === "neuron_purchase")
 * flips that row to `completed` and credits the Neurons.
 */
export async function POST(request: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    if (!isNeuronPackageKey(body?.packageKey)) {
      return NextResponse.json({ error: "Invalid package" }, { status: 400 });
    }
    if (body.termsAccepted !== true) {
      return NextResponse.json({ error: "You must accept the terms of sale" }, { status: 400 });
    }
    const packageKey = body.packageKey;
    const pkg = getNeuronPackage(packageKey);

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        stripeCustomerId: true,
      },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Pro accounts can buy too: only their first game of the day in each game
    // is free, the next ones cost Neurons like everyone else's.

    // Reuse the same Stripe customer the Pro flow creates, so a user's
    // purchases and subscription live under one customer.
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await getStripe().customers.create({
        email: user.email ?? undefined,
        name: user.name ?? undefined,
        metadata: { userId: user.id },
      });
      customerId = customer.id;
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const baseUrl = getSiteUrl();
    const [locale, t] = await Promise.all([getRequestLocale(), getTranslations("NeuronsShop")]);

    const checkoutSession = await getStripe().checkout.sessions.create({
      customer: customerId,
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: t("checkoutName", { neurons: pkg.neurons }),
              description: t("checkoutDescription"),
            },
            unit_amount: pkg.amountCents,
          },
          quantity: 1,
        },
      ],
      success_url: `${baseUrl}/history?tab=neurons&purchase=success`,
      cancel_url: `${baseUrl}/history?tab=neurons&purchase=canceled`,
      metadata: {
        kind: "neuron_purchase",
        userId: user.id,
        packageKey,
        neurons: String(pkg.neurons),
        locale,
        termsAcceptedAt: new Date().toISOString(),
      },
    });

    await prisma.neuronPurchase.create({
      data: {
        userId: user.id,
        stripeSessionId: checkoutSession.id,
        packageKey,
        neuronAmount: pkg.neurons,
        amountCents: pkg.amountCents,
        currency: "EUR",
        status: "pending",
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    reportRouteError("POST /api/checkout/neurons", error);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
