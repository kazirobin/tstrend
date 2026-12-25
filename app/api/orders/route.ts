import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createOrder, listOrders, StoreError } from "@/lib/db";
import { firstIssueMessage, orderInputSchema } from "@/lib/validation";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "You need to sign in as admin." }, { status: 401 });
  }
  return NextResponse.json({ orders: listOrders() });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send the order as JSON." }, { status: 400 });
  }

  const parsed = orderInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: firstIssueMessage(parsed.error), issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const order = createOrder(parsed.data);
    return NextResponse.json({ orderNumber: order.orderNumber, order }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Create order failed:", error);
    return NextResponse.json(
      { error: "The order could not be placed. Please try again." },
      { status: 500 },
    );
  }
}
