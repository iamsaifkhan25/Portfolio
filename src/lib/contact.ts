export const contactLimits = { name: 100, email: 254, message: 5000 } as const;

export type ContactInput = { name: string; email: string; message: string; "bot-field": string };

export type ContactResult =
  | { status: "sent" }
  // The visitor can fix this in the form.
  | { status: "invalid"; error: string }
  // Netlify did not accept the message; the form offers email instead.
  | { status: "failed" };

const TIMEOUT_MS = 20_000;

export function validateContact({ name, email, message }: ContactInput): string | null {
  if (name.length > contactLimits.name || email.length > contactLimits.email || message.length > contactLimits.message) {
    return "Please use at most 100 characters for your name, 254 for your email, and 5,000 for your message.";
  }
  if (!name.trim() || !email.trim() || !message.trim()) {
    return "Please fill out all fields before sending.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Please enter a valid email address.";
  }
  return null;
}

// Posts to the static form definition in public/__forms.html, which is how
// Netlify Forms registers and receives submissions from a Next.js site.
export async function submitContact(input: ContactInput): Promise<ContactResult> {
  const error = validateContact(input);
  if (error) return { status: "invalid", error };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch("/__forms.html", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        "form-name": "portfolio-contact",
        name: input.name.trim(),
        email: input.email.trim(),
        message: input.message.trim(),
        "bot-field": input["bot-field"],
      }).toString(),
      signal: controller.signal,
    });
    // A redirect means Netlify served a different page (e.g. an error page), not an acceptance.
    return response.ok && !response.redirected ? { status: "sent" } : { status: "failed" };
  } catch {
    return { status: "failed" };
  } finally {
    clearTimeout(timer);
  }
}
