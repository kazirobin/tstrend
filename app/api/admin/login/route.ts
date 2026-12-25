import { NextResponse } from "next/server";
import { isAdminPassword, setAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send the password as JSON." }, { status: 400 });
  }

  const password =
    typeof body === "object" && body !== null && "password" in body
      ? String((body as { password?: unknown }).password ?? "")
      : "";

  if (!password) {
    return NextResponse.json({ error: "Enter the admin password." }, { status: 400 });
  }

  try {
    if (!isAdminPassword(password)) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      return NextResponse.json({ error: "That password is not correct." }, { status: 401 });
    }
    await setAdminSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json(
      { error: "Admin login is not configured. Set ADMIN_PASSWORD and SESSION_SECRET." },
      { status: 500 },
    );
  }
}
