import { getFeedbackById } from "@/app/lib/db";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const item = getFeedbackById(id);

  await new Promise((resolve) => setTimeout(resolve, 24));

  if (!item) {
    return Response.json({ error: "Feedback not found" }, { status: 404 });
  }

  return Response.json({ item });
}
