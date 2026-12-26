// Sends the contact form through Resend once the three variables in .env.example are set.
export async function POST(req: Request) {
  const { RESEND_API_KEY: key, CONTACT_TO: to, CONTACT_FROM: from } = process.env;
  if (!key || !to || !from) return Response.json({ error: "Contact form is not configured" }, { status: 503 });
  const body = await req.json().catch(() => null);
  const [name, email, message] = ["name", "email", "message"].map((k) => String(body?.[k] ?? "").trim());
  if (!name || name.length > 100 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 200 || message.length < 10 || message.length > 5000)
    return Response.json({ error: "Please check the form" }, { status: 400 });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, reply_to: email, subject: `Portfolio message from ${name.replace(/[\r\n]+/g, " ")}`, text: `${message}\n\n${name}\n${email}` }),
  });
  return r.ok ? Response.json({ ok: true }) : Response.json({ error: "Could not send" }, { status: 502 });
}
