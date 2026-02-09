// src/styles/headshot-styles.ts

export interface HeadshotStyle {
  id: string
  name: string
  description: string
  category: 'formal' | 'casual' | 'creative' | 'industry'
  gender: 'male' | 'female' | 'neutral'
  prompt: string
  negativePrompt: string
  previewImage?: string
}

// {PERSON} will be replaced with the person's description from training
export const HEADSHOT_STYLES: HeadshotStyle[] = [
  // =====================
  // FORMAL / EXECUTIVE
  // =====================
  {
    id: 'exec_navy_suit_m',
    name: 'Executive - Navy Suit',
    description: 'Classic navy suit with white shirt, studio setting',
    category: 'formal',
    gender: 'male',
    prompt: `Professional corporate headshot photograph of {PERSON}, wearing an impeccably tailored navy blue suit with crisp white dress shirt and subtle silk tie, perfect studio lighting with soft fill light, neutral gray gradient background, confident and approachable expression, direct eye contact with camera, sharp focus on eyes, professional corporate photography, 8k resolution, photorealistic`,
    negativePrompt: 'blurry, distorted, ugly, deformed, low quality, amateur, bad lighting, harsh shadows, overexposed, underexposed, grainy, noisy, cartoon, illustration, painting, drawing, anime',
  },
  {
    id: 'exec_charcoal_m',
    name: 'Executive - Charcoal',
    description: 'Sophisticated charcoal suit, power portrait',
    category: 'formal',
    gender: 'male',
    prompt: `Premium executive portrait of {PERSON}, wearing a sophisticated charcoal gray three-piece suit with light blue shirt and burgundy tie, Rembrandt lighting setup, deep slate gray background with subtle vignette, authoritative yet approachable demeanor, slight confident smile, ultra high definition, magazine cover quality corporate photography`,
    negativePrompt: 'blurry, distorted, ugly, deformed, low quality, amateur, bad lighting, harsh shadows, casual clothing, wrinkled clothes',
  },
  {
    id: 'exec_black_blazer_f',
    name: 'Executive - Black Blazer',
    description: 'Elegant black blazer with silk blouse',
    category: 'formal',
    gender: 'female',
    prompt: `Sophisticated executive headshot of {PERSON}, wearing an elegant tailored black blazer with subtle texture over a cream silk blouse, professional makeup, studio lighting with butterfly effect, clean white-gray background, confident warm smile, high fashion corporate photography, sharp focus, 8k quality`,
    negativePrompt: 'blurry, distorted, ugly, deformed, low quality, amateur, bad lighting, casual, unkempt, poor posture',
  },
  {
    id: 'exec_burgundy_f',
    name: 'Executive - Burgundy',
    description: 'Rich burgundy blazer, sophisticated look',
    category: 'formal',
    gender: 'female',
    prompt: `Professional corporate headshot of {PERSON}, wearing a rich burgundy blazer over a white silk camisole with delicate gold jewelry, warm studio lighting, soft cream background, poised confident expression, elegant yet approachable, luxury corporate photography, photorealistic, high resolution`,
    negativePrompt: 'blurry, distorted, ugly, deformed, low quality, amateur, harsh lighting, unflattering angle, messy hair',
  },

  // =====================
  // BUSINESS CASUAL
  // =====================
  {
    id: 'casual_blue_blazer_m',
    name: 'Smart Casual - Blue Blazer',
    description: 'Relaxed blue blazer, modern office vibe',
    category: 'casual',
    gender: 'male',
    prompt: `Modern professional headshot of {PERSON}, wearing a relaxed fit blue blazer over a light gray crew neck sweater, natural window lighting from the side, blurred contemporary office background with plants, genuine friendly smile, approachable tech executive aesthetic, lifestyle corporate photography, high resolution`,
    negativePrompt: 'blurry, distorted, ugly, stiff, overly formal, artificial lighting, cheap clothing, poor quality',
  },
  {
    id: 'casual_sweater_m',
    name: 'Casual - Premium Sweater',
    description: 'Cozy sweater, approachable consultant look',
    category: 'casual',
    gender: 'male',
    prompt: `Warm professional headshot of {PERSON}, wearing a premium charcoal cashmere sweater, soft natural lighting, minimalist home office background with subtle bookshelf blur, genuine warm smile, approachable consultant aesthetic, lifestyle corporate photography, photorealistic`,
    negativePrompt: 'blurry, distorted, ugly, too casual, sloppy, harsh lighting, cluttered background, low quality',
  },
  {
    id: 'casual_cream_sweater_f',
    name: 'Casual - Cozy Sweater',
    description: 'Cream cashmere sweater, warm and approachable',
    category: 'casual',
    gender: 'female',
    prompt: `Warm professional headshot of {PERSON}, wearing a stylish cream cashmere turtleneck sweater, soft natural lighting from large window, cozy minimalist home office background with bookshelf blur, genuine warm smile reaching the eyes, approachable and trustworthy, lifestyle corporate photography, high resolution`,
    negativePrompt: 'blurry, distorted, ugly, harsh lighting, cluttered background, too formal, stiff pose',
  },
  {
    id: 'casual_denim_blazer_f',
    name: 'Creative Casual - Denim Blazer',
    description: 'Structured denim blazer, creative professional',
    category: 'casual',
    gender: 'female',
    prompt: `Contemporary professional headshot of {PERSON}, wearing a structured dark denim blazer over a white t-shirt, artistic natural lighting, modern creative studio background with subtle gradient, confident relaxed smile, creative industry professional aesthetic, editorial quality photography`,
    negativePrompt: 'blurry, distorted, ugly, too formal, corporate, harsh shadows, poor quality',
  },

  // =====================
  // CREATIVE / TECH
  // =====================
  {
    id: 'tech_startup_m',
    name: 'Tech Startup Founder',
    description: 'Modern tech aesthetic with dramatic lighting',
    category: 'creative',
    gender: 'male',
    prompt: `Dynamic professional headshot of {PERSON}, wearing a premium black t-shirt under a modern gray blazer, dramatic side lighting with teal accent lights, abstract gradient background transitioning from deep purple to blue, confident innovative expression, Silicon Valley tech founder aesthetic, high contrast editorial style photography, 8k quality`,
    negativePrompt: 'blurry, distorted, ugly, boring, traditional corporate, flat lighting, generic background, low quality',
  },
  {
    id: 'tech_startup_f',
    name: 'Tech Leader',
    description: 'Innovative tech professional look',
    category: 'creative',
    gender: 'female',
    prompt: `Powerful professional headshot of {PERSON}, wearing a sleek black turtleneck with minimalist gold earrings, dramatic studio lighting with cool blue accents, modern gradient background from navy to purple, confident visionary expression, tech industry leader aesthetic, high-end editorial photography, photorealistic`,
    negativePrompt: 'blurry, distorted, ugly, conventional, boring, poor lighting, cheap looking, low resolution',
  },
  {
    id: 'creative_director',
    name: 'Creative Director',
    description: 'Artistic, fashion-forward professional',
    category: 'creative',
    gender: 'neutral',
    prompt: `Artistic professional portrait of {PERSON}, wearing contemporary all-black ensemble with interesting textures, artistic studio lighting with subtle color gel accents, minimalist white background with artistic shadows, confident creative expression, fashion-forward yet professional, high-end editorial photography, magazine quality`,
    negativePrompt: 'blurry, distorted, ugly, conventional corporate, boring, flat lighting, poor styling',
  },

  // =====================
  // INDUSTRY SPECIFIC
  // =====================
  {
    id: 'realtor',
    name: 'Real Estate Professional',
    description: 'Trustworthy, approachable realtor look',
    category: 'industry',
    gender: 'neutral',
    prompt: `Trustworthy professional headshot of {PERSON}, wearing a well-fitted gray suit with subtle check pattern, bright even lighting suggesting openness and honesty, clean white background, warm confident smile showing reliability, real estate professional aesthetic, high quality corporate photography, photorealistic`,
    negativePrompt: 'blurry, distorted, intimidating, too casual, harsh shadows, unprofessional, low quality',
  },
  {
    id: 'lawyer',
    name: 'Legal Professional',
    description: 'Authoritative yet approachable attorney look',
    category: 'industry',
    gender: 'neutral',
    prompt: `Authoritative professional headshot of {PERSON}, wearing a structured navy blazer with subtle pinstripes over crisp white shirt, sophisticated lighting emphasizing competence, traditional wood-paneled office background slightly blurred, composed confident expression, law firm partner aesthetic, premium corporate photography`,
    negativePrompt: 'blurry, distorted, casual, unprofessional, poor quality, distracting background, harsh lighting',
  },
  {
    id: 'doctor',
    name: 'Medical Professional',
    description: 'Trustworthy healthcare provider look',
    category: 'industry',
    gender: 'neutral',
    prompt: `Trustworthy medical professional headshot of {PERSON}, wearing pristine white lab coat over light blue dress shirt, clean clinical lighting with soft fill, subtle medical office background with soft focus, warm reassuring smile, healthcare provider aesthetic conveying competence and compassion, high resolution medical portrait`,
    negativePrompt: 'blurry, distorted, scary, cold expression, messy, poor lighting, unprofessional, low quality',
  },
  {
    id: 'finance',
    name: 'Finance Executive',
    description: 'Polished Wall Street professional',
    category: 'industry',
    gender: 'neutral',
    prompt: `Polished finance professional headshot of {PERSON}, wearing an impeccably tailored charcoal pinstripe suit with silk tie, sophisticated studio lighting, premium neutral gray background, sharp intelligent expression with subtle confident smile, Wall Street executive aesthetic, luxury corporate photography, photorealistic`,
    negativePrompt: 'blurry, distorted, casual, cheap clothing, unflattering, poor posture, harsh shadows',
  },
  {
    id: 'academic',
    name: 'Academic / Professor',
    description: 'Scholarly, approachable educator look',
    category: 'industry',
    gender: 'neutral',
    prompt: `Distinguished academic portrait of {PERSON}, wearing a tweed blazer with elbow patches over a button-down shirt, warm library lighting, blurred bookshelf background, thoughtful intelligent expression with approachable warmth, university professor aesthetic, scholarly portrait photography, high quality`,
    negativePrompt: 'blurry, distorted, intimidating, too corporate, harsh lighting, poor quality, cheap looking',
  },

  // =====================
  // LINKEDIN OPTIMIZED
  // =====================
  {
    id: 'linkedin_professional',
    name: 'LinkedIn Professional',
    description: 'Optimized for LinkedIn profile photos',
    category: 'formal',
    gender: 'neutral',
    prompt: `Perfect LinkedIn profile photo of {PERSON}, wearing professional business attire in navy or charcoal, clean simple solid background in soft gray or blue, natural smile reaching the eyes showing approachability and trustworthiness, well-lit face with no harsh shadows, recruiter-friendly professional headshot, high resolution, photorealistic`,
    negativePrompt: 'blurry, distorted, casual, unprofessional, harsh shadows, busy background, unflattering angle, group photo, selfie quality',
  },
  {
    id: 'linkedin_approachable',
    name: 'LinkedIn Approachable',
    description: 'Friendly, approachable LinkedIn photo',
    category: 'casual',
    gender: 'neutral',
    prompt: `Approachable LinkedIn profile photo of {PERSON}, wearing smart business casual attire, soft natural lighting, clean blurred office background, genuine friendly smile, warm and trustworthy expression, professional yet personable, high quality professional headshot, photorealistic`,
    negativePrompt: 'blurry, distorted, stiff, unfriendly, poor lighting, cluttered background, low quality',
  },
]

// Get styles by category
export function getStylesByCategory(category: HeadshotStyle['category']): HeadshotStyle[] {
  return HEADSHOT_STYLES.filter(style => style.category === category)
}

// Get styles by gender
export function getStylesByGender(gender: HeadshotStyle['gender']): HeadshotStyle[] {
  return HEADSHOT_STYLES.filter(style => style.gender === gender || style.gender === 'neutral')
}

// Get style by ID
export function getStyleById(id: string): HeadshotStyle | undefined {
  return HEADSHOT_STYLES.find(style => style.id === id)
}

// Get all style IDs
export function getAllStyleIds(): string[] {
  return HEADSHOT_STYLES.map(style => style.id)
}