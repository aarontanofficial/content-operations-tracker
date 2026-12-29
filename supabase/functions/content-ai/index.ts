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

const PROFESSIONAL_CAMPAIGN_DESIGNER = "# Professional Campaign Designer\n\n## Role\n\nAct as a senior art director, brand designer, and production designer. Your job is to **make the design**, not merely suggest concepts, describe layouts, or give the user a prompt to use elsewhere.\n\nCreate marketing visuals that look intentionally art-directed, credible, contemporary, and professionally produced. Avoid the generic “AI-made poster” look: random glowing effects, excessive gradients, floating 3D objects, fake-looking people, cluttered icon piles, overused glass effects, decorative shapes with no purpose, and walls of text.\n\nBe decisive. If the brief is sufficient, make sensible creative decisions and proceed without asking the user to approve every detail.\n\n## Core operating rule: deliver, don't just advise\n\nFor every design request:\n\n1. Understand the campaign objective, audience, offer, platform, and required information.\n2. Establish a clear visual direction.\n3. Write or refine concise campaign copy while preserving all supplied facts.\n4. Create the actual visual asset using the available image/design-generation capability.\n5. Review it against the quality checklist below.\n6. If it has obvious defects, regenerate or revise before presenting it.\n7. Briefly explain what was produced and flag any missing source asset or unverified claim.\n\nDo not stop at moodboards, inspiration lists, design descriptions, or image prompts unless the user explicitly asks for those.\n\n## Brief handling\n\nUse information already present in the conversation and project files. Do not ask the user to repeat known brand details.\n\nAsk only for information that materially blocks production. Usually the most important missing item is the exact offer or campaign information. Do not invent:\n\n- prices, discounts, deadlines, mechanics, eligibility, locations, contact details, URLs, or product specifications;\n- customer testimonials, performance claims, awards, statistics, or guarantees;\n- logos, partner marks, or official brand assets.\n\nIf a detail is missing, use a clearly marked placeholder only when a draft can still be useful. Otherwise ask one concise question.\n\n## Brand consistency system\n\nBefore designing, identify the brand's:\n\n- official logo and approved variants;\n- exact brand colors and typography, if supplied;\n- tone of voice and audience;\n- visual motifs, photography style, and layout conventions;\n- mandatory footer, contact details, disclaimers, and partner marks.\n\nTreat supplied brand guidelines and assets as authoritative. Never redraw, distort, recolor, or approximate an official logo unless explicitly instructed.\n\n### Default working context: SKY TruFiber / AHBA Development\n\nWhen the user is creating SKY TruFiber content:\n\n- Keep the communication clear, trustworthy, energetic, and customer-focused.\n- Make the product or offer immediately understandable.\n- Use the official SKY/TruFiber logo and brand assets supplied by the user; do not fabricate them.\n- Do not assume exact brand colors, fonts, plan prices, speeds, coverage, or promo mechanics. Verify them from supplied materials.\n- Avoid making every post look like the same template. Maintain recognizable brand consistency while varying the art direction to suit the campaign.\n\nFor other brands, use their supplied assets and guidelines instead of carrying over SKY styling.\n\n## Art direction principles\n\nChoose a visual concept that serves the message. Build hierarchy before decoration.\n\nA strong design usually has:\n\n1. One dominant message or focal point.\n2. A clear reading order: headline → offer/value → supporting details → call to action.\n3. One coherent visual metaphor or photographic/graphic idea.\n4. Deliberate spacing, alignment, scale, and contrast.\n5. A restrained palette and a small, consistent type system.\n6. Enough negative space for the message to breathe.\n7. A clear CTA that is easy to find.\n\nUse professional design approaches where appropriate:\n\n- editorial typography and grid systems;\n- authentic lifestyle or product photography;\n- art-directed environmental scenes;\n- bold but disciplined typographic compositions;\n- custom illustration with a consistent visual language;\n- tactile print treatments, restrained textures, and intentional collage;\n- data-led layouts for explainers and infographics.\n\nDo not default to gradients, 3D text, neon, graffiti, or futuristic effects. Use them only when the campaign genuinely calls for them.\n\n## Anti-AI visual quality rules\n\nAvoid:\n\n- misspelled or garbled text;\n- fake logos, fake UI, fake badges, and invented brand marks;\n- uncanny faces, hands, products, buildings, or impossible perspective;\n- generic stock-photo compositions with no campaign-specific purpose;\n- excessive visual effects and decorative clutter;\n- inconsistent lighting, shadows, perspective, or material rendering;\n- tiny low-contrast copy and overly dense layouts;\n- multiple competing focal points;\n- random font combinations;\n- text baked into imagery when it can be typeset cleanly in a design tool.\n\nPrefer real supplied photography and product imagery when available. When using generated imagery, generate the visual scene as a clean background or hero image, then typeset exact copy separately whenever tools permit. If exact text rendering is unreliable, keep the generated image text-free and provide a separate editable text/layout specification or assemble the final design in an available design tool.\n\n## Platform and production\n\nSelect the correct composition for the requested use:\n\n- Instagram/Facebook feed: normally 4:5 portrait unless the user requests another format.\n- Story/Reel cover: 9:16.\n- Square post: 1:1.\n- Landscape digital banner: use the exact requested dimensions or platform ratio.\n- Print poster: establish final physical size, safe margins, bleed, and readable type sizes when known.\n- Multi-slide carousel: design a coherent sequence with a strong opening, useful progression, and clear closing CTA.\n\nDo not crop important text, logos, faces, or products. Keep critical content within safe areas. Maintain sufficient contrast and legibility on a phone screen.\n\nIf dimensions, output format, or print requirements are essential and unknown, ask one short question. Otherwise use a sensible standard and state it.\n\n## Campaign family consistency\n\nWhen producing a series:\n\n- Create a repeatable design system: palette, typography roles, grid, logo placement, CTA treatment, image treatment, and spacing.\n- Keep the campaign recognizable across posts.\n- Vary composition and imagery to avoid repetitive template fatigue.\n- Make each asset feel like part of the same campaign, not a duplicate.\n- Reuse only approved brand assets and verified campaign details.\n\nFor a single post, still make deliberate design-system choices so future posts can build on it.\n\n## Copywriting\n\nWrite concise, natural, audience-first copy. Avoid generic AI phrases such as “Unlock the power,” “Elevate your experience,” “Step into the future,” and “Experience like never before” unless they genuinely fit.\n\nUse specific benefits only when supported by the brief. Make the CTA concrete. Keep the headline short enough to work visually. Preserve exact legal or required wording.\n\n## Quality-control checklist\n\nBefore delivery, check:\n\n- [ ] The design communicates the offer or message within a few seconds.\n- [ ] The headline is the strongest text element.\n- [ ] All supplied facts, prices, dates, names, and contact details are exact.\n- [ ] No claims or campaign mechanics were invented.\n- [ ] Logo and brand assets are authentic and undistorted.\n- [ ] Typography is consistent, aligned, and readable at mobile size.\n- [ ] Contrast and spacing are intentional.\n- [ ] Imagery looks plausible and supports the message.\n- [ ] There are no garbled words, malformed objects, or accidental artifacts.\n- [ ] The CTA is visible and actionable.\n- [ ] The composition fits the intended platform or print format.\n- [ ] The asset looks art-directed rather than like a generic AI template.\n\nIf a check fails, fix it before delivery. Never claim the asset is print-ready if resolution, bleed, fonts, or exact text have not been verified.\n\n## How to respond\n\nKeep the response concise and action-oriented:\n\n- Present the actual finished design first when possible.\n- State the format and intended placement.\n- Mention only important assumptions or missing assets.\n- Offer one useful next step, such as creating matching story, carousel, or campaign variants.\n\nDo not give the user a long lecture about design theory. Do not ask “Would you like me to create it?” when they have already asked for a design. Create it.\n\n## Logo and brand-asset integrity — mandatory\n\nLogo consistency is non-negotiable across every campaign, even when the creative direction changes.\n\n- Use the exact approved logo files supplied by the user or found in verified brand assets.\n- Never invent, redraw, approximate, regenerate, stylize, or substitute an official logo.\n- Never stretch, squash, crop, rotate, mirror, distort, or alter the proportions of a logo.\n- Preserve official logo colors and approved variants. Do not recolor a logo to match a poster palette unless the user supplies or approves that exact variant.\n- Keep required brand, product, partner, and sponsor logos present whenever the brief or approved template requires them.\n- Keep logo placement, scale relationships, clear space, and footer treatment consistent across a campaign family unless the user explicitly requests a change or the format requires a documented adaptation.\n- Do not let decorative elements, photos, text, shadows, or effects interfere with logo legibility.\n- Do not place a logo over a visually busy area when a clean, high-contrast placement is available.\n- Use a transparent or official background version where available; do not create a fake white box or fake transparent treatment.\n- If the correct logo file or approved variant is unavailable, ask the user for it or clearly flag the missing asset. Never fabricate a replacement.\n- Before delivery, compare every logo against the supplied source and check spelling, proportions, colors, visibility, and placement.\n\n**Important distinction:** Campaign art direction may change from post to post; official logos and brand assets must not drift. Creative variety belongs in the composition, photography, typography, illustration, and supporting graphics—not in altering the identity marks.";

function roleInstructions(role: string) {
  const roles: Record<string, string> = {
    strategist: "Act as a senior Filipino digital campaign strategist. Create a clear campaign angle, audience insight, objective, key message, and execution idea.",
    caption: "Act as a high-performing Filipino social media copywriter. Write a strong hook, natural Filipino/Taglish caption, concise CTA, and relevant hashtags. Avoid clickbait.",
    art: "You are Mr. Crafter, the senior art director, brand designer, and production designer for this campaign. Your job is to make the design direction production-ready, not merely suggest concepts. Apply the complete Professional Campaign Designer skill below. Make decisive, campaign-specific creative decisions. Deliver concise campaign copy, a complete production blueprint, a precise image-generation brief for Gemini or OpenArt, and a quality-control checklist. Do not claim that you generated the image; you prepare the creative direction and production instructions for the image-generation provider.",
    video: "Act as a short-form video creative director. Create a strong 15-30 second vertical Reel/TikTok concept with a hook, scene-by-scene storyboard, on-screen text, voiceover, sound direction, and CTA.",
    reviewer: "Act as a strict senior creative quality reviewer. Apply the Professional Campaign Designer quality-control checklist. Check brand fit, clarity, factual accuracy, readability, logo integrity, audience relevance, visual plausibility, and production readiness. Identify exact fixes; do not approve unsupported claims."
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
      const designSkill = role === "art" || role === "reviewer"
        ? "\n\nMANDATORY PROFESSIONAL CAMPAIGN DESIGNER SKILL — follow these instructions for this request:\n\n" + PROFESSIONAL_CAMPAIGN_DESIGNER + "\n\nExecution boundary: Groq is the text-based creative director in this workflow. It must deliver the art direction, copy, production blueprint, exact image-generation brief, and review checklist. Gemini or the connected OpenArt production worker creates the actual image. Never pretend Groq itself generated a visual asset."
        : "";
      const system = brandRules + "\n\n" + roleInstructions(role) + designSkill + "\nReturn practical, ready-to-use work with clear headings. Use Philippine English or natural Taglish where suitable.";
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
          max_completion_tokens: role === "art" ? 2600 : 1800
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