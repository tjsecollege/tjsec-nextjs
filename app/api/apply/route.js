import { checkApplication } from "@/lib/applicationForm";

const WP_API_URL = process.env.WP_API_URL || "https://admin.tjsec.ac.in/wp-json";
const MIN_FILL_MS = 3000; // a person takes longer than this to fill the form

// POST /api/apply — the home page Application Form. Checks the submission, then hands
// it to WordPress, which keeps a copy (admin → Applications) and emails it to the
// addresses under Applications → Settings.
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  // Bots: the hidden "website" field is filled, or the form was sent instantly.
  if (body.website || (Number(body.startedAt) && Date.now() - Number(body.startedAt) < MIN_FILL_MS)) {
    return Response.json({ ok: true });
  }
  const checked = checkApplication(body);
  if (!checked.ok) return Response.json({ ok: false, error: checked.error }, { status: 400 });

  try {
    const res = await fetch(`${WP_API_URL}/tjs/v1/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(checked.data),
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      return Response.json({ ok: false, error: out.message || "Sorry, your application could not be sent. Please try again." }, { status: res.status === 429 ? 429 : 502 });
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "Sorry, we could not reach our server. Please try again in a moment or call 044-27967602." }, { status: 502 });
  }
}
