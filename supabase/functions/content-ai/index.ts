import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function reply(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function errorMessage(payload: any, fallback: string) {
  return payload?.error?.message || payload?.message || fallback;
}

function roleInstructions(role: string) {
  const roles: Record<string, string> = {
    strategist: "Act as a senior Filipino digital campaign strategist. Create a clear campaign angle, audience insight, objective, key message, and execution idea.",
    caption: "Act as a high-performing Filipino social media copywriter. Write a strong hook, natural Filipino/Taglish caption, concise CTA, and relevant hashtags. Avoid clickbait.",
    art: "Act as an art director for polished, premium SKY TruFiber campaign posters. Return a detailed visual direction, composition, typography hierarchy, color and lighting guidance, and a precise image-generation prompt.",
    video: "Act as a short-form video creative director. Create a strong 15-30 second vertical Reel/TikTok concept with a hook, scene-by-scene storyboard, on-screen text, voiceover, sound direction, and CTA.",
    reviewer: "Act as a strict creative quality reviewer. Check brand fit, clarity, factual accuracy, readability, audience relevance, and production readiness. Identify exact fixes; do not approve unsupported claims."
  };
  return roles[role] || roles.strategist;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);
  if (!req.headers.get("Authorization")?.startsWith("Bearer ")) return reply({ error: "Sign in is required." }, 401);

  try {
    const body = await req.json();
    const action = body?.action === "status" ? "status" : "generate";
    const groqKey = Deno.env.get("GROQ_API_KEY") || "";
    const geminiKey = Deno.env.get("GEMINI_API_KEY") || "";

    if (action === "status") {
      return reply({
        providers: {
          groq: { configured: Boolean(groqKey), role: "Content strategy, copywriting and video scripts" },
          gemini: { configured: Boolean(geminiKey), role: "Creative direction and poster image generation" }
        }
      });
    }

    const provider = body?.provider === "gemini" ? "gemini" : "groq";
    const mode = body?.mode === "poster" ? "poster" : "text";
    const role = String(body?.role || "strategist").slice(0, 24);
    const brief = String(body?.brief || "").trim().slice(0, 5000);
    const taskTitle = String(body?.taskTitle || "").trim().slice(0, 240);
    if (!brief) return reply({ error: "Add a campaign brief or instructions first." }, 400);
    if (mode === "poster" && provider !== "gemini") return reply({ error: "Poster image generation currently uses Gemini." }, 400);

    const taskContext = taskTitle ? "Tracker task: " + taskTitle + "\n" : "";
    const brandRules = [
      "Brand: SKY TruFiber by AHBA Development. Audience: Filipino households and communities.",
      "Use a polished, contemporary, trustworthy, energetic visual identity. Keep language natural and audience-appropriate.",
      "Never invent prices, promos, speeds, coverage, availability, contact details, guarantees, or terms. If a fact is missing, mark it [CONFIRM].",
      "Do not imitate another brand's logo. Do not fabricate the SKY TruFiber or partner logos. Leave a clean logo-safe area for approved original logo artwork to be placed later.",
      "Keep all creative work suitable for Facebook and Instagram. Do not publish or claim anything has been published."
    ].join("\n");

    if (provider === "groq") {
      if (!groqKey) return reply({ error: "Groq is not connected yet. Add GROQ_API_KEY to Supabase Edge Function secrets." }, 503);
      const system = brandRules + "\n\n" + roleInstructions(role) + "\nReturn practical, ready-to-use work with clear headings. Use Philippine English or natural Taglish where suitable.";
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": "Bearer " + groqKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: system },
            { role: "user", content: taskContext + "Campaign brief / instructions:\n" + brief }
          ],
          temperature: 0.75,
          max_completion_tokens: 1800
        }),
        signal: AbortSignal.timeout(60000)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return reply({ error: errorMessage(data, "Groq request failed."), provider, status: response.status }, response.status >= 500 ? 502 : response.status);
      return reply({
        provider: "groq",
        model: data?.model || "llama-3.3-70b-versatile",
        text: data?.choices?.[0]?.message?.content || "No text was returned.",
        usage: data?.usage || null
      });
    }

    if (!geminiKey) return reply({ error: "Google AI Studio is not connected yet. Add GEMINI_API_KEY to Supabase Edge Function secrets." }, 503);

    const model = mode === "poster" ? "gemini-3.1-flash-image" : "gemini-3.8-flash";
    const prompt = mode === "poster"
      ? "Create one finished campaign poster image. " + brandRules + "\n" + taskContext +
        "Creative brief:\n" + brief +
        "\nDesign requirements: portrait 4:5 composition for a Facebook/Instagram feed, professional campaign-art direction, strong focal point, clear visual hierarchy, high-quality lighting and finish, uncluttered composition, generous clean logo-safe area. Avoid fake logos, watermarks, tiny illegible copy, and invented offer details. Treat any exact text requested in the brief as important; otherwise prioritize a strong visual and leave text placement clean."
      : brandRules + "\n\n" + roleInstructions(role) + "\nReturn practical, ready-to-use work with clear headings. Use Philippine English or natural Taglish where suitable.\n\n" + taskContext + "Campaign brief / instructions:\n" + brief;

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "x-goog-api-key": geminiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ model, input: prompt }),
      signal: AbortSignal.timeout(90000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return reply({ error: errorMessage(data, "Gemini request failed."), provider, status: response.status }, response.status >= 500 ? 502 : response.status);

    const steps = Array.isArray(data?.steps) ? data.steps : [];
    const textParts: string[] = [];
    let imageData = "";
    let imageMime = "image/png";
    for (const step of steps) {
      for (const part of (Array.isArray(step?.content) ? step.content : [])) {
        if (part?.type === "text" && part?.text) textParts.push(part.text);
        if (part?.type === "image" && part?.data) {
          imageData = part.data;
          imageMime = part.mime_type || "image/png";
        }
      }
    }
    if (data?.output_text) textParts.push(data.output_text);
    if (data?.output_image?.data) {
      imageData = data.output_image.data;
      imageMime = data.output_image.mime_type || imageMime;
    }
    if (mode === "poster" && !imageData) return reply({ error: "Gemini completed but did not return an image. Check model access and try again." }, 502);
    return reply({
      provider: "gemini",
      model: data?.model || model,
      text: textParts.join("\n\n"),
      imageBase64: imageData || null,
      imageMime,
      usage: data?.usage || null
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected AI service error.";
    return reply({ error: message.includes("timed out") ? "The AI request timed out. Try a shorter brief." : message }, 500);
  }
});