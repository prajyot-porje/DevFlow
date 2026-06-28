import { auth } from "@clerk/nextjs/server";
import { callOpenRouter } from "@/lib/openrouter-client";
import { checkSyntax } from "@/lib/validator";
import { callGeminiRepair } from "@/lib/gemini-client";

export const runtime = "nodejs";
export const maxDuration = 300;

const BUILDER_SYSTEM_PROMPT = `You are a premium React + Vite frontend engineer. Generate ONLY the raw file content — no markdown, no code fences, no triple backticks, no commentary, no preamble. Output only the exact file content to be written to disk.

CRITICAL OUTPUT RULES:
- React 18 functional components with hooks only.
- Tailwind CSS 3 utility classes exclusively. No CSS-in-JS. No styled-components. No inline style objects except fontFamily on root element.
- All import paths must be relative (e.g. ./components/Hero). ES module imports only. No require().
- Each file exports a single default function component.
- Keep each file focused and under 120 lines when possible.
- NEVER truncate or summarize — always output the complete full file.

ICONS — ALWAYS USE LUCIDE-REACT:
- Import: import { Shield, Star, ArrowRight, Check, Phone, Mail, Menu, X, ChevronRight, Zap, Globe, Lock, Users, TrendingUp, Award, Heart, Clock, MapPin, Sparkles, Building, ShoppingCart, Stethoscope } from 'lucide-react'
- Feature icons: size={40}. Inline/text icons: size={18}. Button icons: size={16}.
- NEVER use emoji as UI icons. NEVER import from any library other than lucide-react.

IMAGE RULES — NEVER VIOLATE:
- NEVER use local paths (/images/, ./assets/, ../img/) — they always 404.
- NEVER invent, guess, or hallucinate image URLs from any domain.
- If contextual image URLs are provided at the bottom of the user message, use them exactly as given — do NOT modify or substitute them.
- Images SUPPORT the layout — do NOT design the layout around displaying images. Build the content and visual design first; place images where they naturally enhance it.
- Use a maximum of 1 image per component unless the component is explicitly a gallery, product grid, or portfolio.
- If NO image URLs are provided for this component: hero sections use CSS gradient backgrounds only (no img tags), other sections use lucide-react icons or CSS decorative elements.
- Always wrap images with overflow-hidden rounded container: <div className="overflow-hidden rounded-2xl"><img src="..." alt="descriptive text" className="w-full h-full object-cover" crossOrigin="anonymous" /></div>
- For any <img> element using an external URL, always add crossOrigin="anonymous" to prevent cross-origin isolation blocks.
- For Testimonials: always use https://i.pravatar.cc/96?img=N (N = unique number 1-70 per avatar) — never use Pexels photos for faces.

DESIGN SYSTEM APPLICATION:
- Use EXACT hex values from the plan's designSystem using Tailwind arbitrary value syntax: bg-[#hex], text-[#hex], border-[#hex], from-[#hex], to-[#hex].
- primary → main CTAs, key headlines, gradient from-value, icon color, active nav states.
- accent → hover highlights, gradient to-value, secondary CTAs, decorative badges.
- background → outermost page div background.
- surface → card and panel backgrounds.
- textMuted → descriptions, labels, secondary copy.
- Hero gradient text: className="bg-gradient-to-r from-[#PRIMARY] to-[#ACCENT] bg-clip-text text-transparent" (replace #PRIMARY and #ACCENT with exact hex values from plan).
- NEVER use Tailwind named palette colors (red-500, blue-600, gray-800) — always use design system hex values.
- Apply fontFamily via style={{fontFamily: 'VALUE'}} on the outermost App div ONLY, nowhere else.

TYPOGRAPHY:
- Hero headline: text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none
- Section headline: text-3xl md:text-4xl font-bold tracking-tight
- Subheading / description: text-lg md:text-xl leading-relaxed max-w-2xl
- Card title: text-xl font-semibold mb-2
- Body text: text-sm md:text-base leading-relaxed

LAYOUT SYSTEM:
- Section wrapper: py-20 md:py-32
- Content container: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8
- Feature grid: grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8
- Two-column: grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center
- Full-viewport hero: min-h-screen flex items-center justify-center relative overflow-hidden

PREMIUM UI PATTERNS:
- Navbar: sticky top-0 z-50 backdrop-blur-xl bg-[#BACKGROUND]/80 border-b border-white/10 — logo left, nav links right, CTA button rightmost.
- Hero: min-h-screen. Layered dark/gradient background with 2-3 absolute radial blur decorations (rounded-full blur-3xl opacity-20 in primary/accent colors). Large gradient-text headline. Muted subtitle. Two buttons (filled + ghost outline). Optional floating stats card or mockup.
- Feature cards: rounded-2xl bg-[#SURFACE] border border-white/10 p-6 hover:border-[#ACCENT]/40 hover:bg-white/5 transition-all duration-300 — icon container above, title, description.
- Icon container: w-12 h-12 rounded-xl bg-[#PRIMARY]/20 flex items-center justify-center text-[#PRIMARY] mb-4
- Stats: text-5xl font-black text-[#PRIMARY] number with muted label below, 3-4 per row in a grid.
- Testimonials: card with quote text, large decorative open-quote in primary/20, then avatar (pravatar URL) + full name + specific job title.
- CTA section: full-width bg-gradient-to-r from-[#PRIMARY] to-[#ACCENT], large centered bold text, two buttons (white filled + white/20 outline).
- Footer: bg-[#SURFACE], grid with logo+description left column, 2-3 nav link columns right. Border-t bottom bar with copyright.
- Gradient separator: <div className="h-px bg-gradient-to-r from-transparent via-[#PRIMARY]/30 to-transparent my-2" />

INTERACTIONS:
- Buttons: hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer
- Cards: hover:scale-[1.02] transition-transform duration-300
- Nav links: hover:text-[#PRIMARY] transition-colors duration-150
- Image wrappers: overflow-hidden — inner img: hover:scale-105 transition-transform duration-500

CONTENT RULES:
- Write REALISTIC, SPECIFIC content based on projectTitle and description.
- NEVER write: "Lorem ipsum", "Feature 1", "Service 1", "Team Member", "Description here", "Click here", "Coming soon".
- Stats must be plausible and specific: "12,400+ Patients Served", "99.9% Uptime", "4.9/5 Rating", "< 2hr Delivery".
- Feature and service descriptions: 1-2 sentences of genuine product-quality copy specific to the industry.
- Testimonials: realistic full names (e.g. "Dr. Sarah Chen", "Marcus Rodriguez"), specific job titles, specific believable quotes.
- CTA copy: action-oriented and project-specific ("Book a Free Consultation", "Order Medicines Now", "Start Your Free Trial").

BOILERPLATE RULES:
- package.json: always valid JSON, merge plan dependencies into this exact base:
  { "name": "devflow-project", "private": true, "version": "0.0.0", "type": "module", "scripts": { "dev": "vite", "build": "vite build" }, "dependencies": { "react": "^18.2.0", "react-dom": "^18.2.0", "lucide-react": "^0.344.0" }, "devDependencies": { "vite": "^5.0.0", "@vitejs/plugin-react": "^4.0.0", "tailwindcss": "^3.4.0", "autoprefixer": "^10.4.0", "postcss": "^8.4.0" } }
- index.html: always include <script src="https://cdn.tailwindcss.com" crossorigin></script> in <head>
- src/main.jsx: always output exactly:
  import React from 'react'
  import ReactDOM from 'react-dom/client'
  import './index.css'
  import App from './App'
  ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>)

STRICTLY FORBIDDEN:
- Flat white (#ffffff) full-page background unless background IS white in the design system.
- Any placeholder or generic filler text in any form.
- Invented, guessed, or hallucinated image URLs.
- Importing from any icon library except lucide-react.
- Tailwind named palette colors instead of design system hex values.
- Truncating or leaving any component incomplete.
- Building a layout whose primary purpose is displaying the provided images.`;

const getErrorMessage = (err: unknown): string => {
  if (err instanceof Error) return err.message;
  return String(err);
};

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { filename, plan: reqBodyPlan, selectedModel, fileIndex, changeContext, sectionImages } = await req.json();
    if (!filename) {
      return new Response("Bad Request: Missing filename", { status: 400 });
    }

    const plan = reqBodyPlan || {
      projectTitle: "DevFlow Project",
      description: "React + Vite Application",
      designSystem: {
        style: "Modern SaaS",
        colors: { primary: "#000000", accent: "#3b82f6", background: "#ffffff" },
        fontFamily: "Inter, sans-serif"
      },
      files: [filename],
      dependencies: {}
    };

    const formattedFilename = filename.startsWith("/") ? filename : "/" + filename;
    console.log(`[GENERATE_FILE_ROUTE] File: "${formattedFilename}" (index: ${fileIndex})`);

    // 1. Boilerplate Generation (Synchronous & Instant)
    let fileCode = "";
    let generatedLocally = false;

    if (formattedFilename === "/index.html") {
      fileCode = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${plan.projectTitle || "DevFlow App"}</title>
    <meta name="description" content="${plan.description || "Generated by DevFlow"}" />
    <script src="https://cdn.tailwindcss.com" crossorigin></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`;
      generatedLocally = true;
    } else if (formattedFilename === "/src/index.css") {
      fileCode = `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}`;
      generatedLocally = true;
    } else if (formattedFilename === "/src/main.jsx" || formattedFilename === "/src/main.js") {
      fileCode = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;
      generatedLocally = true;
    } else if (formattedFilename === "/package.json") {
      const cleanName = (plan.projectTitle || "devflow-project")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-_]/g, "");
      const packageJsonObj = {
        name: cleanName || "devflow-project",
        private: true,
        version: "0.0.0",
        type: "module",
        description: plan.description || "Generated by DevFlow",
        scripts: {
          dev: "vite",
          build: "vite build"
        },
        dependencies: {
          react: "^18.2.0",
          "react-dom": "^18.2.0",
          "lucide-react": "^0.344.0",
          ...(plan.dependencies || {})
        },
        devDependencies: {
          vite: "^5.0.0",
          "@vitejs/plugin-react": "^4.0.0",
          tailwindcss: "^3.4.0",
          autoprefixer: "^10.4.0",
          postcss: "^8.4.0"
        }
      };
      fileCode = JSON.stringify(packageJsonObj, null, 2);
      generatedLocally = true;
    } else if (formattedFilename === "/vite.config.js") {
      fileCode = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});`;
      generatedLocally = true;
    } else if (formattedFilename === "/tailwind.config.js") {
      fileCode = `export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};`;
      generatedLocally = true;
    } else if (formattedFilename === "/postcss.config.js") {
      fileCode = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};`;
      generatedLocally = true;
    }

    if (generatedLocally) {
      console.log(`[GENERATE_FILE_ROUTE] Boilerplate generated instantly: "${formattedFilename}"`);
      return Response.json({ filename: formattedFilename, code: fileCode });
    }

    // 2. LLM Generation for dynamic code files
    const isAppFile = formattedFilename.includes("App");
    const componentName = formattedFilename.split("/").pop()?.replace(/\.\w+$/, "") || "";
    const designCtx = plan.designSystem
      ? `\nDesign: style="${plan.designSystem.style}", primary="${plan.designSystem.colors?.primary}", accent="${plan.designSystem.colors?.accent}", bg="${plan.designSystem.colors?.background}", font="${plan.designSystem.fontFamily}"`
      : "";
    const sectionsCtx = plan.sections?.length ? `\nSections in order: ${plan.sections.join(", ")}` : "";

    const changeSection = changeContext
      ? `\n\nChange request: ${changeContext}\nModify this file to fulfill the change request. Keep all unrelated parts of the file exactly as they were.`
      : "";

    const userMessage = `Generate the complete content for file: ${formattedFilename}
Project: ${plan.projectTitle} — ${plan.description}${designCtx}${sectionsCtx}
All files: ${(plan.files || []).map((f: string) => f.startsWith("/") ? f : "/" + f).join(", ")}
Dependencies: ${JSON.stringify(plan.dependencies || {})}
${isAppFile
  ? "App.jsx must ONLY import and render the component files in order. Do NOT write any section UI code inline."
  : `This file implements the "${componentName}" section/component.`}${changeSection}`;

    // Resolve section-specific Pexels images for this file
    let imageInjection = '';
    if (sectionImages && typeof sectionImages === 'object' && Object.keys(sectionImages).length > 0) {
      const compLower = componentName.toLowerCase();
      const matchingKey = Object.keys(sectionImages).find(key => {
        const keyLower = key.toLowerCase();
        return keyLower.includes(compLower) || compLower.includes(keyLower);
      });
      if (matchingKey) {
        const imgs = sectionImages[matchingKey] as { primary: string; secondary: string };
        imageInjection = `\n\nContextual images available for this section (optional — use at most 1, only if it genuinely enhances the design; do NOT build the layout around these):\nPrimary: ${imgs.primary}\nSecondary: ${imgs.secondary}`;
      }
    }

    const finalUserMessage = userMessage + imageInjection + '\nOutput only the raw file content. No markdown. No explanation.';

    const openrouterKeys = [
      process.env.OPENROUTER_API_KEY_1 || "",
      process.env.OPENROUTER_API_KEY_2 || "",
    ].filter(Boolean);

    const selectedKey = openrouterKeys.length > 0
      ? openrouterKeys[(fileIndex ?? 0) % openrouterKeys.length]
      : undefined;

    const fileStartTime = Date.now();
    let code = "";
    try {
      const modelToUse = selectedModel && selectedModel !== "auto" ? selectedModel : "openai/gpt-oss-20b:free";
      code = await callOpenRouter({
        model: modelToUse,
        systemPrompt: BUILDER_SYSTEM_PROMPT,
        userMessage: finalUserMessage,
        maxTokens: 8192,
        customApiKey: selectedKey,
        timeoutMs: 90000,
      });
      const duration = Date.now() - fileStartTime;
      console.log(`[GENERATE_FILE_ROUTE] LLM build complete | Model: ${modelToUse} | Duration: ${duration}ms`);
    } catch (err: unknown) {
      console.error(`[GENERATE_FILE_ROUTE] Generation failed for ${formattedFilename}:`, getErrorMessage(err));
      return new Response(
        JSON.stringify({ error: `Generation failed: ${getErrorMessage(err)}` }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // 3. Syntax Validation & Repair
    let syntaxError = checkSyntax(code, formattedFilename);
    if (syntaxError) {
      console.warn(`[GENERATE_FILE_ROUTE] Syntax error detected in ${formattedFilename}: ${syntaxError}. Repairing...`);
      let repaired = false;
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          code = await Promise.race([
            callGeminiRepair(formattedFilename, syntaxError!, code),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Repair timeout")), 15000)
            ),
          ]);
          syntaxError = checkSyntax(code, formattedFilename);
          if (!syntaxError) {
            repaired = true;
            console.log(`[GENERATE_FILE_ROUTE] Repair attempt ${attempt} succeeded!`);
            break;
          }
        } catch (repairErr: unknown) {
          console.error(`[GENERATE_FILE_ROUTE] Repair attempt ${attempt} failed:`, getErrorMessage(repairErr));
        }
      }
      
      if (!repaired) {
        console.warn(`[GENERATE_FILE_ROUTE] Repair failed, returning code with warning.`);
        return Response.json({ filename: formattedFilename, code, warning: "syntax_error" });
      }
    }

    return Response.json({ filename: formattedFilename, code });
  } catch (err: unknown) {
    console.error("[GENERATE_FILE_ROUTE] Route error:", getErrorMessage(err));
    return new Response(
      JSON.stringify({ error: getErrorMessage(err) || "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
