import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/db";
import { firstIssueMessage, productInputSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const wantsAll = searchParams.get("all") === "1";
  const admin = wantsAll ? await isAdmin() : false;

  const limitParam = Number(searchParams.get("limit"));
  const products = listProducts({
    includeInactive: admin,
    category: searchParams.get("category"),
    sale: searchParams.get("sale") === "1",
    featured: searchParams.get("featured") === "1",
    sort: searchParams.get("sort"),
    limit: Number.isInteger(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : undefined,
  });

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "You need to sign in as admin." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send the product as JSON." }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: firstIssueMessage(parsed.error), issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const product = createProduct(parsed.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return NextResponse.json(
        { error: "A product with this URL slug already exists. Choose a different slug." },
        { status: 409 },
      );
    }
    console.error("Create product failed:", error);
    return NextResponse.json({ error: "The product could not be saved." }, { status: 500 });
  }
}
