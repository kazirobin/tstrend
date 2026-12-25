import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteProduct, getProductById, updateProduct } from "@/lib/db";
import { firstIssueMessage, productInputSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  const product = getProductById(id);
  if (!product || (!product.active && !(await isAdmin()))) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PUT(request: Request, context: RouteContext) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "You need to sign in as admin." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: "Product not found." }, { status: 404 });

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
    const product = updateProduct(id, parsed.data);
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      return NextResponse.json(
        { error: "A product with this URL slug already exists. Choose a different slug." },
        { status: 409 },
      );
    }
    console.error("Update product failed:", error);
    return NextResponse.json({ error: "The product could not be saved." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "You need to sign in as admin." }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  try {
    const removed = deleteProduct(id);
    if (!removed) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete product failed:", error);
    return NextResponse.json({ error: "The product could not be deleted." }, { status: 500 });
  }
}
