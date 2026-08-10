import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper to instantiate Gemini client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// System Instruction for structured JSON presentation generation
const PRESENTATION_SYSTEM_INSTRUCTION = `You are SlideStudio AI, a world-class presentation designer and executive pitch deck strategist (combining the visual perfection of Canva and structure of McKinsey & PowerPoint).
Your goal is to generate modern, highly engaging, visually structured presentation slide decks based on the user's topic and specifications.

CRITICAL RULES FOR SLIDE CREATION:
1. DIVERSITY OF LAYOUTS: Do NOT use the same layout for consecutive slides! Vary between:
   - 'title-hero': Cover slide with high impact title, subtitle, and key takeaways.
   - 'split-image-text': Key message on left/right with featured visual concept/stats.
   - '3-column-cards': 3 distinct cards with titles, icons, descriptions, or metric badges.
   - 'stat-callouts': 2 to 4 big bold numbers with labels, trends, and explanations.
   - 'timeline-roadmap': Sequential milestones, phases, or journey steps.
   - 'comparison-table': Side-by-side feature/benefit comparison matrix.
   - 'quote-highlight': High impact testimonial or expert quote with author attribution.
   - 'bullet-checklist': Structured bullet points with category tags and key highlights.
   - 'chart-data': Quantitative data visualization with labels and values.
   - 'conclusion-cta': Final summary slide with call to action and contact/next steps.

2. CONTENT QUALITY:
   - Make slide titles crisp, powerful, and active.
   - Keep bullet points concise, impactful, and easy to scan.
   - Provide realistic, realistic numbers for stat callouts (e.g. "+145% YoY", "$12.4M", "8.5x").
   - Write comprehensive speaker notes for every single slide so the presenter knows exactly what to say.
   - Detect or respect the requested language (Arabic/Darija, French, English, Spanish, German). If language is Auto-detect, match the topic language.

3. VISUAL ART PROMPTS:
   - For every slide, suggest a clean, modern visual image prompt or background concept.`;

// Schema for Presentation Generation
const presentationResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Main presentation title" },
    subtitle: { type: Type.STRING, description: "Engaging subtitle or tagline" },
    slides: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          slideNumber: { type: Type.INTEGER },
          layout: { 
            type: Type.STRING, 
            description: "One of: title-hero, split-image-text, 3-column-cards, stat-callouts, timeline-roadmap, comparison-table, quote-highlight, bullet-checklist, chart-data, conclusion-cta" 
          },
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          category: { type: Type.STRING, description: "Category badge like MARKET SIZE, SOLUTION, FINANCIALS, CONCLUSION" },
          bulletPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          cards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                icon: { type: Type.STRING, description: "Lucide icon name like Rocket, Shield, Zap, Target, Users, TrendingUp, DollarSign, Database, Brain, Sparkles, Globe, Lock, Cpu, CheckCircle" },
                badge: { type: Type.STRING },
                stat: { type: Type.STRING }
              },
              required: ["title", "description"]
            }
          },
          stats: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                value: { type: Type.STRING },
                label: { type: Type.STRING },
                change: { type: Type.STRING },
                trend: { type: Type.STRING, description: "up, down, or neutral" }
              },
              required: ["value", "label"]
            }
          },
          timeline: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                phase: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                date: { type: Type.STRING },
                status: { type: Type.STRING, description: "completed, in-progress, or upcoming" }
              },
              required: ["phase", "title", "description"]
            }
          },
          comparison: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                feature: { type: Type.STRING },
                optionA: { type: Type.STRING },
                optionB: { type: Type.STRING },
                highlighted: { type: Type.BOOLEAN }
              },
              required: ["feature", "optionA", "optionB"]
            }
          },
          quote: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              author: { type: Type.STRING },
              role: { type: Type.STRING },
              company: { type: Type.STRING }
            }
          },
          chartData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.NUMBER },
                category: { type: Type.STRING }
              },
              required: ["label", "value"]
            }
          },
          imagePrompt: { type: Type.STRING, description: "Prompt for generating a modern visual image for this slide" },
          speakerNotes: { type: Type.STRING, description: "Detailed narrative speaker notes for presenting this slide" },
          accentColor: { type: Type.STRING }
        },
        required: ["slideNumber", "layout", "title"]
      }
    }
  },
  required: ["title", "subtitle", "slides"]
};

// Helper to call Gemini models with retries and model fallbacks
async function generateWithFallback(params: {
  contents: string;
  systemInstruction?: string;
  responseMimeType?: string;
  responseSchema?: any;
  temperature?: number;
}): Promise<string> {
  const ai = getGeminiClient();
  // Try newer models first, fall back to stable alternatives if busy (503 / 429)
  const modelsToTry = ["gemini-3.6-flash", "gemini-2.5-flash", "gemini-2.5-pro"];

  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`[Gemini] Attempting generation with model '${model}' (Attempt ${attempt})...`);
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: {
            systemInstruction: params.systemInstruction,
            responseMimeType: params.responseMimeType as any,
            responseSchema: params.responseSchema,
            temperature: params.temperature ?? 0.7,
          }
        });

        if (response.text) {
          return response.text;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini] Model '${model}' attempt ${attempt} failed:`, err?.message || err);
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
    }
  }

  throw lastError || new Error("Gemini AI models are currently unavailable. Please try again later.");
}

// Helper to get curated, high-definition stock photos for slides
function getSlideImageUrl(topic: string, slideTitle: string, slideIndex: number): string {
  const combined = `${topic} ${slideTitle}`.toLowerCase();

  const techImages = [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80"
  ];

  const businessImages = [
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80"
  ];

  const strategyImages = [
    "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80"
  ];

  const healthImages = [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80"
  ];

  const eduImages = [
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80"
  ];

  if (combined.includes('health') || combined.includes('med') || combined.includes('طبي') || combined.includes('صحة')) {
    return healthImages[slideIndex % healthImages.length];
  }
  if (combined.includes('edu') || combined.includes('school') || combined.includes('تعليم') || combined.includes('دراسة')) {
    return eduImages[slideIndex % eduImages.length];
  }
  if (combined.includes('ai') || combined.includes('tech') || combined.includes('ذكاء') || combined.includes('تكنولوجيا') || combined.includes('برمجة')) {
    return techImages[slideIndex % techImages.length];
  }
  if (combined.includes('market') || combined.includes('trade') || combined.includes('تجارة') || combined.includes('تسويق') || combined.includes('business')) {
    return businessImages[slideIndex % businessImages.length];
  }

  // General rotating images
  const pool = [...businessImages, ...techImages, ...strategyImages];
  return pool[slideIndex % pool.length];
}

// Fallback deck generator in case AI service is entirely unavailable
function generateFallbackDeck(topic: string, slideCount: number, themeId: string) {
  const cleanTopic = topic.trim();
  const slides: any[] = [];

  slides.push({
    slideNumber: 1,
    layout: 'split-image-text',
    title: cleanTopic,
    subtitle: 'عرض تقديمي استراتيجي ومتكامل',
    category: 'PRESENTATION',
    imageUrl: getSlideImageUrl(cleanTopic, 'Title Hero', 0),
    bulletPoints: [
      `رؤية شاملة وحلول عملية لموضوع ${cleanTopic}`,
      'تحليل الأسواق والفرص الاستراتيجية',
      'خطوات التنفيذ ومؤشرات النجاح الرئيسية'
    ],
    speakerNotes: `مرحباً بكم جميعاً. نقدم لكم اليوم عرضاً جامعاً ومحترفاً حول ${cleanTopic}.`
  });

  slides.push({
    slideNumber: 2,
    layout: '3-column-cards',
    title: 'الركائز الاستراتيجية الرئيسية',
    subtitle: 'المحاور الأساسية لتحقيق الأهداف',
    category: 'STRATEGY',
    imageUrl: getSlideImageUrl(cleanTopic, 'Strategy', 1),
    cards: [
      { id: 'c1', title: 'التميز التشغيلي', description: 'تحسين العمليات لرفع الكفاءة وتقليل التكاليف.', badge: 'تأثير قوي', icon: 'Zap' },
      { id: 'c2', title: 'النمو والتوسع', description: 'استغلال الفرص الواعدة في الأسواق المستهدفة.', badge: 'توسع', icon: 'Rocket' },
      { id: 'c3', title: 'إدارة المخاطر', description: 'تطبيق أعلى معايير الجودة والأمان.', badge: 'حماية', icon: 'Shield' }
    ],
    speakerNotes: 'تركز هذه الركائز الثلاث على تحقيق نتائج ملموسة ومستدامة.'
  });

  slides.push({
    slideNumber: 3,
    layout: 'stat-callouts',
    title: 'مؤشرات الأداء والنتائج',
    subtitle: 'أرقام وقياسات النجاح المتوقعة',
    category: 'METRICS',
    imageUrl: getSlideImageUrl(cleanTopic, 'Metrics', 2),
    stats: [
      { id: 's1', value: '+85%', label: 'نسبة تحسين الكفاءة', change: 'نمو سنوي' },
      { id: 's2', value: '3.5x', label: 'العائد على الاستثمار', change: 'قيمة مضاعفة' },
      { id: 's3', value: '100%', label: 'جودة التنفيذ والالتزام', change: 'أعلى المعايير' }
    ],
    speakerNotes: 'تعكس هذه المؤشرات مدى القوة والقيمة المضافة للبرنامج.'
  });

  if (slideCount >= 4) {
    slides.push({
      slideNumber: 4,
      layout: 'timeline-roadmap',
      title: 'خارطة الطريق والتنفيذ',
      subtitle: 'المراحل الزمنية لإنجاز المشروع',
      category: 'ROADMAP',
      imageUrl: getSlideImageUrl(cleanTopic, 'Roadmap', 3),
      timeline: [
        { id: 't1', phase: 'المرحلة 1', title: 'التخطيط والتحليل', description: 'تحديد الأهداف وجمع البيانات الأساسية', date: 'الشهر 1' },
        { id: 't2', phase: 'المرحلة 2', title: 'التطبيق والتنفيذ', description: 'إطلاق المبادرات والعمليات الميدانية', date: 'الأشهر 2-3' },
        { id: 't3', phase: 'المرحلة 3', title: 'التطوير والتوسع', description: 'متابعة النتائج والتحسين المستمر', date: 'الأشهر 4+' }
      ],
      speakerNotes: 'سيتم التنفيذ وفق خطة زمنية مدروسة ومرحلية.'
    });
  }

  if (slideCount >= 5) {
    slides.push({
      slideNumber: 5,
      layout: 'bullet-checklist',
      title: 'الخطوات القادمة وتوصيات العمل',
      subtitle: 'نقاط العمل التنفيذية',
      category: 'ACTION ITEMS',
      imageUrl: getSlideImageUrl(cleanTopic, 'Action Items', 4),
      bulletPoints: [
        'اعتماد خطة العمل وتوزيع المسؤوليات',
        'عقد اجتماعات المتابعة دورياً',
        'توفير الموارد والأدوات اللازمة'
      ],
      speakerNotes: 'إليكم الخطوات الفورية للبدء في التطبيق.'
    });
  }

  slides.push({
    slideNumber: slides.length + 1,
    layout: 'conclusion-cta',
    title: `الخلاصة والبدء في ${cleanTopic}`,
    subtitle: 'نشكركم على حسن المتابعة. نرحب بأسئلتكم واستفساراتكم.',
    category: 'CONCLUSION',
    imageUrl: getSlideImageUrl(cleanTopic, 'Conclusion', 5),
    speakerNotes: 'شكراً لكم. نسعد بالرد على جميع أسئلتكم ومناقشة تفاصيل التنفيذ.'
  });

  return {
    id: `deck-${Date.now()}`,
    title: cleanTopic,
    subtitle: `عرض تقديمي شامل حول ${cleanTopic}`,
    topic: cleanTopic,
    themeId: themeId || 'modern-dark',
    createdAt: new Date().toISOString(),
    slides: slides.map((s, idx) => ({ ...s, slideNumber: idx + 1, id: `slide-${Date.now()}-${idx + 1}` }))
  };
}
app.post("/api/generate-presentation", async (req, res) => {
  const { topic, additionalDetails, slideCount, targetAudience, tone, language, themeId } = req.body;

  if (!topic || typeof topic !== "string" || !topic.trim()) {
    return res.status(400).json({ error: "Topic is required" });
  }

  const desiredSlideCount = Math.min(Math.max(Number(slideCount) || 6, 3), 15);

  try {
    const prompt = `Generate a ${desiredSlideCount}-slide presentation deck on the topic: "${topic.trim()}".
Additional Details & Context: ${additionalDetails ? additionalDetails.trim() : "None specified"}
Target Audience: ${targetAudience || "General Professional Audience"}
Tone & Style: ${tone || "Professional & Modern"}
Language: ${language && language !== "Auto-detect" ? language : "Auto-detect from topic language"}

REQUIRED SLIDE FLOW FOR ${desiredSlideCount} SLIDES:
- Slide 1: 'title-hero' layout (Main title, catchy subtitle, 3 key takeaways or bullet points).
- Slide 2: Problem statement or Background context ('split-image-text' or 'bullet-checklist').
- Slide 3: Core Solution, Technology, or Main Strategy ('3-column-cards').
- Slide 4: Key Metrics, Results, or Market Opportunity ('stat-callouts' or 'chart-data').
- Slide 5: Roadmap, Timeline, or Implementation Plan ('timeline-roadmap').
${desiredSlideCount > 5 ? `- Slide 6+: Comparative advantage or Deep dive feature ('comparison-table' or 'quote-highlight' or '3-column-cards').\n` : ''}
- Final Slide (${desiredSlideCount}): Conclusion & Next Steps ('conclusion-cta').

Ensure all texts are high quality, well-punctuated, professional, and directly relevant to "${topic}".`;

    const responseText = await generateWithFallback({
      contents: prompt,
      systemInstruction: PRESENTATION_SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: presentationResponseSchema,
      temperature: 0.7,
    });

    const presentationData = JSON.parse(responseText);

    // Ensure all items have unique IDs, slide numbers, and high-quality image URLs
    const processedSlides = (presentationData.slides || []).map((slide: any, idx: number) => ({
      ...slide,
      id: `slide-${Date.now()}-${idx + 1}`,
      slideNumber: idx + 1,
      imageUrl: slide.imageUrl || getSlideImageUrl(topic, slide.title || '', idx),
      cards: (slide.cards || []).map((card: any, cIdx: number) => ({
        ...card,
        id: card.id || `card-${idx}-${cIdx}`
      })),
      stats: (slide.stats || []).map((stat: any, sIdx: number) => ({
        ...stat,
        id: stat.id || `stat-${idx}-${sIdx}`
      })),
      timeline: (slide.timeline || []).map((tItem: any, tIdx: number) => ({
        ...tItem,
        id: tItem.id || `time-${idx}-${tIdx}`
      })),
      comparison: (slide.comparison || []).map((comp: any, compIdx: number) => ({
        ...comp,
        id: comp.id || `comp-${idx}-${compIdx}`
      }))
    }));

    const finalDeck = {
      id: `deck-${Date.now()}`,
      title: presentationData.title || topic,
      subtitle: presentationData.subtitle || `A presentation on ${topic}`,
      topic,
      themeId: themeId || 'modern-dark',
      createdAt: new Date().toISOString(),
      slides: processedSlides
    };

    return res.json(finalDeck);

  } catch (error: any) {
    console.error("Error generating presentation via Gemini, falling back to template deck:", error);
    // If Gemini service is unavailable (e.g. 503 high demand across all models), generate a complete customized deck
    const fallbackDeck = generateFallbackDeck(topic, desiredSlideCount, themeId);
    return res.json(fallbackDeck);
  }
});

// API Endpoint: AI Copilot Assistant (Edit, add slide, rewrite slide, translate)
app.post("/api/ai-copilot", async (req, res) => {
  try {
    const { action, userPrompt, currentSlide, presentationTitle, presentationTopic } = req.body;

    if (!userPrompt) {
      return res.status(400).json({ error: "Instruction prompt is required" });
    }

    if (action === "add_slide") {
      const prompt = `The presentation title is "${presentationTitle}" on topic "${presentationTopic}".
The user wants to ADD A NEW SLIDE with instruction: "${userPrompt}".
Return a single JSON object representing the new slide according to slide schema. Choose the best layout among: title-hero, split-image-text, 3-column-cards, stat-callouts, timeline-roadmap, comparison-table, quote-highlight, bullet-checklist, chart-data, conclusion-cta.`;

      const responseText = await generateWithFallback({
        contents: prompt,
        systemInstruction: PRESENTATION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.7,
      });

      const newSlide = JSON.parse(responseText || "{}");
      newSlide.id = `slide-added-${Date.now()}`;
      return res.json({ slide: newSlide });
    } else if (action === "modify_slide") {
      const prompt = `Current Slide Data:
${JSON.stringify(currentSlide, null, 2)}

User Request: "${userPrompt}"
Modify or enhance this slide content according to user request. Retain the same slide layout unless requested otherwise.
Return the updated slide JSON object.`;

      const responseText = await generateWithFallback({
        contents: prompt,
        systemInstruction: PRESENTATION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        temperature: 0.5,
      });

      const updatedSlide = JSON.parse(responseText || "{}");
      updatedSlide.id = currentSlide?.id || `slide-${Date.now()}`;
      return res.json({ slide: updatedSlide });
    } else {
      // General text feedback / suggestion
      const responseText = await generateWithFallback({
        contents: `You are SlideStudio AI assistant. Answer the user query about their presentation deck ("${presentationTitle} - ${presentationTopic}"): "${userPrompt}"`,
        temperature: 0.7
      });

      return res.json({ message: responseText });
    }
  } catch (error: any) {
    console.error("Error in AI Copilot:", error);
    return res.status(500).json({ error: error?.message || "AI Copilot request failed due to high AI traffic. Please try again in a moment." });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SlideStudio AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
