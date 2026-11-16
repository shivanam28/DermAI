/**
 * Medically responsible educational content for DermAI Skin Health Education Center.
 * All guidance is strictly informational and promotes clinical dermatologist evaluation.
 */

export const EDUCATIONAL_TOPICS = [
  {
    id: "skin-conditions",
    title: "Skin Conditions Library",
    shortTitle: "Conditions Library",
    category: "Diseases",
    badge: "PAD-UFES-20 Library",
    readTime: "5 min read",
    summary: "Explore the 6 core dermatological conditions classified by DermAI, from benign nevi to malignant melanoma.",
    accentColor: "#7044D4",
    bgSoft: "#F3EDFF",
    illustrationType: "layers",
    highlights: [
      "Covers 3 malignant conditions: Melanoma, BCC, SCC",
      "Covers 1 precancerous condition: Actinic Keratosis",
      "Covers 2 benign conditions: Melanocytic Nevus, Seborrheic Keratosis",
    ],
    sections: [
      {
        heading: "Overview of PAD-UFES-20 Clinical Categories",
        content: `DermAI's deep learning screening architecture is trained and validated on the clinical PAD-UFES-20 dermatological dataset. This clinical dataset encompasses six primary diagnostic categories commonly evaluated during dermatological screenings in primary and specialized care settings.`,
      },
      {
        heading: "Malignant Skin Neoplasms (High Priority)",
        bullets: [
          "Melanoma (MEL): The most aggressive form of cutaneous malignancy, developing from pigment-producing melanocytes. Early surgical excision before deep dermal invasion yields a cure rate exceeding 98%.",
          "Basal Cell Carcinoma (BCC): The most frequent human skin cancer, characterized by slow growth and pearly, translucent papules with telangiectasias (tiny blood vessels). Rarely metastasizes, but can cause extensive local tissue infiltration if neglected.",
          "Squamous Cell Carcinoma (SCC): Arising from epidermal keratinocytes, SCC often presents as firm, indurated, scaly or crusted red plaques. It carries potential for regional lymphatic metastasis if left untreated.",
        ],
      },
      {
        heading: "Pre-Cancerous & Benign Lesions",
        bullets: [
          "Actinic Keratosis (ACK): Dry, scaly, sandpaper-like epidermal patches caused by cumulative solar UV damage. Approximately 5–10% of untreated lesions can progress to invasive squamous cell carcinoma over time.",
          "Melanocytic Nevus (NEV): Typical benign collections of melanocytes ('moles'). They feature symmetrical borders, uniform pigmentation, and stable morphology.",
          "Seborrheic Keratosis (SEK): Common benign epidermal growths with a characteristic 'stuck-on' waxy or verrucous appearance. Harmless and non-malignant.",
        ],
      },
      {
        heading: "Clinical pearl",
        pearl: "Skin lesions frequently overlap in visual appearance. A lesion that looks like a harmless seborrheic keratosis or mole may occasionally conceal an amelanotic melanoma or BCC. Only dermoscopy and histological biopsy provide definitive medical confirmation.",
      },
    ],
  },
  {
    id: "abcde-guide",
    title: "ABCDE Melanoma Awareness Guide",
    shortTitle: "ABCDE Guide",
    category: "Guides",
    badge: "Early Detection Rule",
    readTime: "3 min read",
    summary: "Spot suspicious moles early. Master the dermatological ABCDE criteria to recognize atypical mole changes.",
    accentColor: "#EF4444",
    bgSoft: "#FEF2F2",
    illustrationType: "mole-abcde",
    highlights: [
      "A is for Asymmetry",
      "B is for Border Irregularity",
      "C is for Color Variation",
      "D is for Diameter (> 6mm)",
      "E is for Evolution (Changes over time)",
    ],
    sections: [
      {
        heading: "The ABCDE Screening Framework",
        content: `Developed by dermatologists, the ABCDE criteria are the worldwide gold standard for assessing whether a pigmented skin lesion requires urgent professional evaluation. Conduct a monthly self-exam using a full-length mirror and a hand mirror.`,
      },
      {
        heading: "The 5 Key Criteria",
        bullets: [
          "A — Asymmetry: One half of the spot does not mirror the other half in shape, contour, or thickness. Benign moles are typically symmetrical.",
          "B — Border: The borders are jagged, scalloped, notched, faded, or poorly defined rather than crisp and smooth.",
          "C — Color: Noticeable shade variation within the same lesion, containing combinations of tan, brown, black, white, red, or blue hues.",
          "D — Diameter: Lesions larger than 6 millimeters in diameter (roughly the size of a pencil eraser). Note: Some early melanomas can be smaller.",
          "E — Evolution: Any noticeable progression or change in size, shape, surface elevation, crusting, or new symptoms such as spontaneous bleeding, itching, or tenderness.",
        ],
      },
      {
        heading: "The 'Ugly Duckling' Sign",
        pearl: "Most individuals have a predominant 'mole pattern' (similar color and size across their body). A lesion that stands out as distinctly different from all other moles—known as the 'Ugly Duckling' sign—warrants dermatological examination regardless of size.",
      },
    ],
  },
  {
    id: "photo-guide",
    title: "How to Take a Good Skin Photo",
    shortTitle: "Photo Capture Guide",
    category: "Guides",
    badge: "Imaging Best Practices",
    readTime: "3 min read",
    summary: "Ensure high-quality AI analysis with optimal lighting, correct distance, steady focus, and zero glare.",
    accentColor: "#3B82F6",
    bgSoft: "#EFF6FF",
    illustrationType: "camera-focus",
    highlights: [
      "Use diffuse natural daylight (avoid direct camera flash)",
      "Maintain a 10–15 cm perpendicular distance",
      "Ensure sharp focus on lesion margins without motion blur",
    ],
    sections: [
      {
        heading: "Why Image Quality Determines AI Accuracy",
        content: `Deep learning models analyze micro-textures, pigment networks, and subtle margin transitions. Blurry photos, shadows, or blinding camera flashes destroy fine clinical details and degrade classification confidence.`,
      },
      {
        heading: "Step-by-Step Photography Protocol",
        bullets: [
          "1. Lighting: Position yourself near a bright window with diffuse daylight. Avoid harsh direct sun overhead and turn off yellow indoor lamps.",
          "2. Distance: Hold your smartphone camera approximately 10 to 15 centimeters (4 to 6 inches) away from the lesion. Do not hold it too close where lens distortion occurs.",
          "3. Orientation: Keep your camera parallel (perpendicular) to the skin surface, avoiding steep oblique angles.",
          "4. Focus: Tap the screen directly over the lesion until the camera locks sharp focus. Wait for lens stabilization before pressing the shutter.",
          "5. Flash: Keep camera flash OFF unless natural daylight is completely unavailable. Flash often creates high-contrast specular reflections on moist skin.",
        ],
      },
      {
        heading: "Common Traps to Avoid",
        pearl: "Avoid applying oils, moisturizers, or foundation immediately before photography, as they create shiny optical glare that confuses neural network edge detection.",
      },
    ],
  },
  {
    id: "prevention-guide",
    title: "Skin Care & Sun Prevention",
    shortTitle: "Sun Care & Prevention",
    category: "Prevention",
    badge: "Daily Sun Defense",
    readTime: "4 min read",
    summary: "Evidence-based strategies to defend against ultraviolet carcinogenesis, photoaging, and barrier depletion.",
    accentColor: "#10B981",
    bgSoft: "#E6FBF2",
    illustrationType: "sunscreen-shield",
    highlights: [
      "Broad-spectrum SPF 30+ UVA/UVB defense daily",
      "Reapplication every 2 hours outdoors",
      "UPF 50+ clothing and wide-brimmed sun protection",
    ],
    sections: [
      {
        heading: "Understanding Ultraviolet Radiation (UVA vs UVB)",
        content: `Ultraviolet A (UVA) rays penetrate deep into the dermis, causing long-term cellular DNA damage and premature photoaging. Ultraviolet B (UVB) rays are higher energy and cause acute sunburns and direct epidermal DNA thymine-dimer mutations. Both contribute directly to cutaneous oncogenesis.`,
      },
      {
        heading: "Gold Standard Prevention Rules",
        bullets: [
          "Broad-Spectrum SPF: Select a broad-spectrum sunscreen with SPF 30 or higher that protects against both UVA and UVB rays.",
          "Sufficient Application: Adults need approximately 1 ounce (a full shot glass) to adequately cover the entire body, and a nickel-sized dollop for the face and neck.",
          "The 2-Hour Reapplication Rule: Chemical and physical UV filters degrade and wash away with perspiration. Reapply every two hours, or immediately after 40–80 minutes of swimming or sweating.",
          "Peak UV Hours: Seek shade between 10:00 AM and 4:00 PM, when solar irradiance is at its peak. Check the daily UV Index—protection is required whenever the UV Index is 3 or higher.",
          "Physical Barriers: Wear tightly woven clothing with UPF 50+ ratings, UV400-rated wraparound sunglasses, and broad-brimmed hats that protect ears and neck.",
        ],
      },
      {
        heading: "Daily Hydration & Skin Barrier Care",
        pearl: "A healthy stratum corneum acts as your first physical barrier against environmental pathogens and pollutants. Pair gentle, fragrance-free ceramides with sunscreen to maintain barrier resilience.",
      },
    ],
  },
  {
    id: "dermatologist-guide",
    title: "When to Visit a Dermatologist",
    shortTitle: "When to See a Doctor",
    category: "Guides",
    badge: "Clinical Triage",
    readTime: "3 min read",
    summary: "Recognize acute red flags, persistent non-healing ulcers, and understand what to expect during a clinical visit.",
    accentColor: "#F59E0B",
    bgSoft: "#FFFBEB",
    illustrationType: "stethoscope-clinic",
    highlights: [
      "Spontaneous bleeding, crusting, or oozing",
      "Non-healing sores lasting more than 4 weeks",
      "Annual full-body dermoscopy for high-risk individuals",
    ],
    sections: [
      {
        heading: "Urgent Red Flag Symptoms",
        content: `While periodic self-checks with DermAI help identify spots of interest, immediate in-person dermatological evaluation is critical whenever you encounter persistent physical symptoms.`,
      },
      {
        heading: "When to Schedule an Appointment Promptly",
        bullets: [
          "Spontaneous Bleeding: A mole or spot that bleeds, oozes, or crusts over repeatedly without preceding trauma.",
          "Non-Healing Sore: An ulcerated or raw red patch that fails to heal after 3 to 4 weeks.",
          "Sensory Symptoms: Persistent localized itching, tenderness, stinging, or pain at the site of a lesion.",
          "Rapid Enlargement: Noticeable change in diameter, elevation, or thickness within a few weeks.",
          "Satellite Spots: Pigment spreading from the border of a spot into surrounding skin, or small new dark spots appearing beside an existing lesion.",
        ],
      },
      {
        heading: "What Happens During a Professional Visit?",
        pearl: "A dermatologist examines the lesion with a polarized optical dermatoscope (10x–20x magnification). If features are atypical, a quick in-office shave or punch biopsy under local anesthesia is performed to verify cellular pathology.",
      },
    ],
  },
  {
    id: "ai-predictions",
    title: "Understanding AI Predictions",
    shortTitle: "AI & Grad-CAM Explained",
    category: "Guides",
    badge: "Explainable AI (Grad-CAM)",
    readTime: "4 min read",
    summary: "Demystifying deep learning screening: how MobileNetV3, confidence scores, and Grad-CAM visual heatmaps work.",
    accentColor: "#8B5CF6",
    bgSoft: "#F5F3FF",
    illustrationType: "ai-heatmap",
    highlights: [
      "Top-3 calibrated probability breakdown",
      "Grad-CAM visual attention mapping",
      "AI is clinical triage, not definitive diagnosis",
    ],
    sections: [
      {
        heading: "How DermAI Processes Your Skin Image",
        content: `DermAI uses a MobileNetV3-Large convolutional neural network optimized for clinical dermatology. Trained on dermoscopy and macro images from the PAD-UFES-20 repository, the model computes feature vectors across thousands of image filters to classify the lesion into one of six clinical categories.`,
      },
      {
        heading: "Interpreting Top-3 Confidence Scores",
        bullets: [
          "Calibrated Probabilities: Rather than reporting a single binary guess, DermAI provides the top 3 differential predictions with percentage scores summing to near 100%.",
          "High vs Moderate Confidence: A confidence score of 85%+ indicates strong feature alignment with the training dataset. Moderate scores (e.g., 50–70%) reflect visual ambiguity where features share overlap across classes.",
          "Differential Diagnosis Context: Presenting three probabilities mirrors how clinical dermatologists construct differential diagnoses rather than jumping to conclusions.",
        ],
      },
      {
        heading: "What Grad-CAM Visual Heatmaps Reveal",
        content: `Grad-CAM (Gradient-weighted Class Activation Mapping) highlights the exact spatial pixels in your photo that most heavily influenced the neural network's decision. Warm red and orange zones indicate high model focus, while cool blue zones represent background skin that was ignored. If the red focus aligns tightly with the lesion borders, you can trust the model attended to genuine clinical patterns rather than background artifacts.`,
      },
      {
        heading: "Clinical Disclaimer",
        pearl: "AI predictions are decision-support screening tools. They do not replace histopathological tissue biopsies, dermoscopic examinations, or clinical judgment by board-certified medical practitioners.",
      },
    ],
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    topic: "Melanoma Awareness",
    question: "What does the letter 'E' stand for in the dermatological ABCDE melanoma screening rule?",
    options: [
      { text: "Evolution (changes in size, shape, color, or elevation)", isCorrect: true, rationale: "Correct! Evolution—any noticeable change over time—is the single most important warning sign of cutaneous melanoma." },
      { text: "Erythema (generalized redness of the surrounding skin)", isCorrect: false, rationale: "Incorrect. While erythema means redness, 'E' in the ABCDE rule specifically designates Evolution (lesion changes over time)." },
      { text: "Elasticity (firmness of the skin when pinched)", isCorrect: false, rationale: "Incorrect. Skin elasticity is evaluated for aging and hydration, not the ABCDE mole criteria." },
      { text: "Epidermis depth measured in millimeters", isCorrect: false, rationale: "Incorrect. Depth is measured via Breslow thickness during histological biopsy, not self-examination." },
    ],
  },
  {
    id: 2,
    topic: "Sun Protection",
    question: "How frequently should broad-spectrum SPF 30+ sunscreen be reapplied during outdoor exposure?",
    options: [
      { text: "At least every 2 hours, or immediately after swimming or heavy sweating", isCorrect: true, rationale: "Correct! Sunscreen active filters degrade under solar ultraviolet radiation and wash off with perspiration." },
      { text: "Only once in the morning before leaving the house", isCorrect: false, rationale: "Incorrect. A single morning application loses protective efficacy after 2 hours in active sunlight." },
      { text: "Every 6 hours regardless of outdoor conditions", isCorrect: false, rationale: "Incorrect. 6 hours leaves skin vulnerable to severe UVB erythema and cumulative UVA DNA damage." },
      { text: "Only when you notice your skin starting to turn pink or warm", isCorrect: false, rationale: "Incorrect. Once skin turns pink, significant cellular UV damage and sunburn have already occurred." },
    ],
  },
  {
    id: 3,
    topic: "Lesion Differentiation",
    question: "Which of the following characteristics is typically seen in a benign Melanocytic Nevus (common mole)?",
    options: [
      { text: "Symmetrical shape, uniform color, and stable borders over time", isCorrect: true, rationale: "Correct! Benign nevi are usually round/oval, uniformly pigmented brown or tan, and stable." },
      { text: "Asymmetrical jagged borders with spontaneous bleeding", isCorrect: false, rationale: "Incorrect. Asymmetric bleeding borders are alarming signs of potential malignancy like melanoma." },
      { text: "A rapidly growing black spot with multi-colored blue and red hues", isCorrect: false, rationale: "Incorrect. Multi-colored rapid growth strongly suggests atypical or malignant lesions." },
      { text: "An ulcerated crusted nodule that fails to heal after 4 weeks", isCorrect: false, rationale: "Incorrect. Non-healing ulcers are classic warning presentations for Basal or Squamous Cell Carcinomas." },
    ],
  },
  {
    id: 4,
    topic: "Photo Capture",
    question: "What is the best camera setup when capturing a skin spot for DermAI screening?",
    options: [
      { text: "Diffused natural daylight, perpendicular angle, sharp focus, 10–15 cm away", isCorrect: true, rationale: "Correct! Even daylight avoids harsh shadows, and 10–15 cm maintains fine edge resolution without optical distortion." },
      { text: "Direct camera flash placed right against the skin surface", isCorrect: false, rationale: "Incorrect. Direct flash creates blinding optical glare that hides subtle pigment networks." },
      { text: "A dim room using 10x digital zoom from several meters away", isCorrect: false, rationale: "Incorrect. Digital zoom causes severe pixelation, noise, and loss of critical clinical micro-textures." },
      { text: "Photographing through a colored lens filter or tinted glass", isCorrect: false, rationale: "Incorrect. Color filters distort true skin pigment tones and confuse AI classification filters." },
    ],
  },
  {
    id: 5,
    topic: "Medical Follow-Up",
    question: "What is the recommended protocol if DermAI reports high confidence for a malignant condition?",
    options: [
      { text: "Schedule an in-person clinical dermoscopy and evaluation with a dermatologist", isCorrect: true, rationale: "Correct! DermAI is an AI screening support tool; definitive diagnosis requires clinical dermoscopy and biopsy." },
      { text: "Self-treat at home using over-the-counter wart removal liquids", isCorrect: false, rationale: "Incorrect. Applying over-the-counter acids to an undiagnosed malignant lesion can cause severe tissue damage and delay care." },
      { text: "Assume the AI is 100% diagnostic and start medication without a doctor", isCorrect: false, rationale: "Incorrect. Never start prescription treatments without formal histopathology and physician consultation." },
      { text: "Ignore the result as long as the lesion does not cause severe pain", isCorrect: false, rationale: "Incorrect. Malignant lesions like early Melanoma or BCC often cause zero initial pain; early detection is vital." },
    ],
  },
];
