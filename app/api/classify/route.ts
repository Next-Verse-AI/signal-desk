import { classifyFeedback } from "@/app/lib/classifier";
import { getFeedbackById } from "@/app/lib/db";

export const runtime = "nodejs";

interface ClassifyRequestBody {
  feedbackId?: string;
  feedback?: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as ClassifyRequestBody;
  const storedFeedback = body.feedbackId
    ? getFeedbackById(body.feedbackId)?.feedback
    : null;
  const feedback = storedFeedback ?? body.feedback;

  if (typeof feedback !== "string" || feedback.trim().length === 0) {
    return Response.json(
      { error: "A feedbackId or feedback string is required" },
      { status: 400 },
    );
  }

  const classification = await classifyFeedback(feedback);
  return Response.json({ classification });
}
