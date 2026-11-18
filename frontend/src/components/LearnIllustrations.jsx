/**
 * Beautiful vector illustrations matching Theme 1 (Purple/Lavender Care)
 * for the DermAI Skin Health Education Center.
 */

export function HeroBookIllustration() {
  return (
    <div className="learn-hero-art-container" aria-hidden="true">
      <svg viewBox="0 0 280 200" fill="none" className="learn-hero-svg">
        <defs>
          <linearGradient id="bookCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8A5CF6" />
            <stop offset="100%" stopColor="#6029B8" />
          </linearGradient>
          <linearGradient id="bookPageGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F3EEFB" />
          </linearGradient>
          <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7044D4" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <filter id="heroShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#7044D4" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* Floating Sparkles */}
        <path d="M45 40L48 48L56 51L48 54L45 62L42 54L34 51L42 48Z" fill="#FFC99F" opacity="0.9" className="sparkle-float-1" />
        <path d="M235 25L237 32L244 34L237 36L235 43L233 36L226 34L233 32Z" fill="#DCCBFA" opacity="0.9" className="sparkle-float-2" />
        <circle cx="250" cy="115" r="4" fill="#FFC99F" opacity="0.8" />
        <circle cx="35" cy="140" r="3" fill="#DCCBFA" opacity="0.7" />

        {/* Base Glow */}
        <ellipse cx="140" cy="165" rx="100" ry="20" fill="rgba(112, 68, 212, 0.15)" />

        {/* Open Book */}
        <g filter="url(#heroShadow)">
          {/* Spine & Bottom Cover */}
          <path
            d="M50 148C85 142 120 152 140 160C160 152 195 142 230 148L235 158C200 152 165 162 140 170C115 162 80 152 45 158Z"
            fill="url(#bookCoverGrad)"
          />

          {/* Left Pages Block */}
          <path
            d="M55 75C85 68 118 78 138 88V155C118 145 85 135 55 142Z"
            fill="#EADBFA"
          />
          <path
            d="M58 72C88 65 120 75 140 85V152C120 142 88 132 58 139Z"
            fill="url(#bookPageGrad)"
          />

          {/* Left Page Text Lines */}
          <line x1="75" y1="92" x2="122" y2="92" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />
          <line x1="75" y1="104" x2="120" y2="104" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />
          <line x1="75" y1="116" x2="110" y2="116" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />
          <line x1="75" y1="128" x2="118" y2="128" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />

          {/* Right Pages Block */}
          <path
            d="M225 75C195 68 162 78 142 88V155C162 145 195 135 225 142Z"
            fill="#EADBFA"
          />
          <path
            d="M222 72C192 65 160 75 140 85V152C160 142 192 132 222 139Z"
            fill="url(#bookPageGrad)"
          />

          {/* Right Page Text Lines & Graphic */}
          <rect x="156" y="90" width="28" height="24" rx="4" fill="#EADEFC" />
          <line x1="190" y1="94" x2="210" y2="94" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />
          <line x1="190" y1="104" x2="206" y2="104" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />
          <line x1="156" y1="124" x2="210" y2="124" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />
          <line x1="156" y1="134" x2="198" y2="134" stroke="#D1C4E9" strokeWidth="3" strokeLinecap="round" />

          {/* Golden Ribbon Bookmark */}
          <path
            d="M137 86C137 75 143 75 143 86V145L140 141L137 145Z"
            fill="#FFAA47"
          />
        </g>

        {/* Floating Medical Shield (Tile 5 signature element) */}
        <g filter="url(#heroShadow)" className="shield-float-anim">
          <path
            d="M210 95C210 75 228 65 228 65C228 65 246 75 246 95C246 118 228 132 228 132C228 132 210 118 210 95Z"
            fill="url(#shieldGrad)"
          />
          {/* Medical Cross */}
          <rect x="225" y="86" width="6" height="20" rx="2" fill="#FFFFFF" />
          <rect x="218" y="93" width="20" height="6" rx="2" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
}

export function TopicCardIllustration({ type }) {
  switch (type) {
    case "layers":
      // Skin Conditions Library: 3D skin layer cross-section with epidermis/dermis
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <rect x="15" y="48" width="70" height="18" rx="5" fill="#FFC99F" opacity="0.9" />
          <rect x="15" y="32" width="70" height="18" rx="5" fill="#E8B48F" />
          <rect x="15" y="18" width="70" height="16" rx="5" fill="#C27A56" />
          {/* Dermis Papillae waves */}
          <path d="M15 26Q25 21 35 26Q45 31 55 26Q65 21 75 26Q80 29 85 26" stroke="#9E5D38" strokeWidth="2" fill="none" />
          {/* Hair follicle & gland */}
          <path d="M60 12L52 46" stroke="#4A2511" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="48" cy="38" r="4" fill="#FFA502" />
          {/* Small clinical inspection badge */}
          <circle cx="75" cy="20" r="10" fill="#7044D4" />
          <path d="M72 20L74 22L78 18" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "mole-abcde":
      // ABCDE Melanoma Guide: Dermatoscope inspecting mole with A B C D E markers
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          {/* Skin backdrop circle */}
          <circle cx="50" cy="40" r="32" fill="#FFE3D1" />
          {/* Atypical mole with irregular borders */}
          <path
            d="M42 30C49 26 56 31 60 36C64 41 62 48 57 52C52 56 44 54 39 49C34 44 35 34 42 30Z"
            fill="#5D2E17"
          />
          <path
            d="M48 35C52 33 57 37 55 42C53 47 47 45 45 41C43 37 44 37 48 35Z"
            fill="#2D1509"
          />
          {/* Dermoscopic measurement grid */}
          <circle cx="50" cy="40" r="28" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
          <line x1="50" y1="12" x2="50" y2="68" stroke="#EF4444" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
          <line x1="22" y1="40" x2="78" y2="40" stroke="#EF4444" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
          {/* ABCDE Badge */}
          <rect x="62" y="10" width="30" height="18" rx="6" fill="#EF4444" />
          <text x="77" y="23" fill="#FFF" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
            ABCDE
          </text>
        </svg>
      );

    case "camera-focus":
      // How to Take a Good Skin Photo: Smartphone with viewfinder corners and focus ring
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          {/* Phone body */}
          <rect x="26" y="8" width="48" height="64" rx="8" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2.5" />
          <rect x="30" y="16" width="40" height="48" rx="4" fill="#EFF6FF" />
          {/* Viewfinder frame corners */}
          <path d="M36 26H40" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 26V30" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M64 26H60" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M64 26V30" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 54H40" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M36 54V50" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M64 54H60" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <path d="M64 54V50" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          {/* Centered mole in focus */}
          <circle cx="50" cy="40" r="7" fill="#8B4513" />
          {/* Focus indicator ring */}
          <circle cx="50" cy="40" r="13" stroke="#10B981" strokeWidth="1.8" strokeDasharray="3 2" />
          {/* Natural light ray */}
          <path d="M78 12L88 18" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M84 24L92 27" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "sunscreen-shield":
      // Skin Care & Prevention: Sunscreen bottle with SPF 50+, glowing sun rays and aloe leaf
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          {/* Radiant Sun */}
          <circle cx="74" cy="22" r="10" fill="#FCD34D" />
          <path d="M74 6V9" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M74 35V38" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M58 22H61" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M87 22H90" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          {/* Sunscreen tube */}
          <g transform="rotate(-15 42 45)">
            <path d="M34 26H50L46 64H38L34 26Z" fill="#F59E0B" />
            <path d="M35 20H49V26H35V20Z" fill="#D97706" rx="2" />
            <rect x="36" y="32" width="12" height="16" rx="2" fill="#FFFFFF" opacity="0.9" />
            <text x="42" y="44" fill="#D97706" fontSize="7" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              SPF
            </text>
            <text x="42" y="52" fill="#D97706" fontSize="6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              50+
            </text>
          </g>
          {/* Aloe soothing botanical leaf */}
          <path d="M16 64C22 56 30 54 36 56C30 64 24 66 16 64Z" fill="#10B981" />
        </svg>
      );

    case "stethoscope-clinic":
      // When to Visit a Dermatologist: Stethoscope with medical shield and warning badge
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          {/* Medical Cross Shield */}
          <path
            d="M36 20C36 12 50 8 50 8C50 8 64 12 64 20C64 36 50 48 50 48C50 48 36 36 36 20Z"
            fill="#FFFBEB"
            stroke="#F59E0B"
            strokeWidth="2.5"
          />
          {/* Warning exclamation / cross in shield */}
          <path d="M50 17V27" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="33" r="1.5" fill="#F59E0B" />
          {/* Stethoscope */}
          <path
            d="M26 28C26 44 42 58 50 58C58 58 74 44 74 28"
            stroke="#7044D4"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="50" cy="66" r="6" fill="#7044D4" />
          <circle cx="50" cy="66" r="3" fill="#FFFFFF" />
          <line x1="50" y1="58" x2="50" y2="60" stroke="#7044D4" strokeWidth="2.5" />
          {/* Ear tips */}
          <circle cx="26" cy="26" r="2.5" fill="#7044D4" />
          <circle cx="74" cy="26" r="2.5" fill="#7044D4" />
        </svg>
      );

    case "ai-heatmap":
      // Understanding AI Predictions: Neural chip with Grad-CAM gradient overlay
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <defs>
            <radialGradient id="gradcamThumbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="40%" stopColor="#F59E0B" />
              <stop offset="70%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.4" />
            </radialGradient>
          </defs>
          {/* Processing chip base */}
          <rect x="22" y="16" width="56" height="48" rx="8" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2" />
          {/* Pin connectors */}
          <line x1="16" y1="28" x2="22" y2="28" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="40" x2="22" y2="40" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="52" x2="22" y2="52" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
          <line x1="78" y1="28" x2="84" y2="28" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
          <line x1="78" y1="40" x2="84" y2="40" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
          <line x1="78" y1="52" x2="84" y2="52" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
          {/* Grad-CAM Thermal Heatmap center */}
          <circle cx="50" cy="40" r="16" fill="url(#gradcamThumbGlow)" />
          {/* Neural nodes */}
          <circle cx="36" cy="28" r="3" fill="#8B5CF6" />
          <circle cx="64" cy="28" r="3" fill="#8B5CF6" />
          <circle cx="50" cy="40" r="3" fill="#FFFFFF" />
          <path d="M36 28L50 40L64 28" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.8" />
        </svg>
      );

    // ==================== 7 Disease Library Specific Illustrations ====================
    case "melanoma":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#FFE5D9" />
          {/* Asymmetrical, variegated dark lesion */}
          <path d="M36 28C46 22 58 26 64 34C70 42 66 54 58 58C48 62 38 58 32 50C28 42 28 34 36 28Z" fill="#3E1A0C" />
          <path d="M42 32C48 30 55 35 56 42C52 48 44 46 40 42C38 38 38 34 42 32Z" fill="#1A0A04" />
          <circle cx="60" cy="48" r="4" fill="#C53030" />
          <circle cx="34" cy="36" r="3" fill="#4A5568" />
          {/* Border notch indicator */}
          <path d="M64 34L68 30" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case "nevus":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#FEF3C7" opacity="0.6" />
          {/* Symmetrical, smooth-bordered uniform mole */}
          <ellipse cx="50" cy="40" rx="16" ry="14" fill="#8C5332" />
          <ellipse cx="50" cy="40" rx="12" ry="10" fill="#6B3A1E" opacity="0.6" />
          <circle cx="50" cy="40" r="24" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );

    case "bcc":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#FFE4E6" />
          {/* Pearly translucent papule with central depression and telangiectasias */}
          <circle cx="50" cy="40" r="18" fill="#F472B6" opacity="0.85" />
          <circle cx="50" cy="40" r="10" fill="#FDA4AF" />
          <circle cx="50" cy="40" r="5" fill="#BE123C" opacity="0.7" />
          {/* Arborizing telangiectasia vessels */}
          <path d="M42 36Q46 40 48 42T56 46" stroke="#991B1B" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <path d="M48 42Q52 38 56 36" stroke="#991B1B" strokeWidth="1.2" strokeLinecap="round" fill="none" />
          <path d="M46 44L44 48" stroke="#991B1B" strokeWidth="1" strokeLinecap="round" fill="none" />
        </svg>
      );

    case "ack":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#FEF3C7" />
          {/* Rough, sandpaper scaly patch with erythematous base */}
          <path d="M32 35Q44 26 58 30Q68 36 65 48Q60 58 46 56Q34 52 32 35Z" fill="#F87171" opacity="0.8" />
          {/* Dry yellow-white keratin scales */}
          <path d="M38 36L44 34L42 40Z" fill="#FEF08A" />
          <path d="M50 34L56 38L52 42Z" fill="#FEF08A" />
          <path d="M42 46L48 44L46 50Z" fill="#FEF08A" />
          <path d="M54 46L60 48L56 52Z" fill="#FEF08A" />
        </svg>
      );

    case "bkl":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#F3E8FF" />
          {/* Stuck-on waxy seborrheic keratosis with verrucous crumbly texture */}
          <ellipse cx="50" cy="40" rx="19" ry="16" fill="#78350F" />
          <ellipse cx="48" cy="38" rx="15" ry="12" fill="#92400E" />
          <circle cx="44" cy="34" r="3" fill="#D97706" />
          <circle cx="54" cy="36" r="4" fill="#B45309" />
          <circle cx="48" cy="44" r="3.5" fill="#D97706" />
          {/* Stuck-on drop shadow */}
          <ellipse cx="50" cy="56" rx="16" ry="3" fill="#451A03" opacity="0.3" />
        </svg>
      );

    case "df":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#F3F4F6" />
          {/* Hard button-like nodule with inward pinch dimple arrows */}
          <ellipse cx="50" cy="40" rx="15" ry="13" fill="#B45309" opacity="0.9" />
          <circle cx="50" cy="40" r="6" fill="#FDE68A" />
          {/* Lateral pinch dimple indicator arrows */}
          <path d="M26 40L32 40M32 40L29 37M32 40L29 43" stroke="#7044D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M74 40L68 40M68 40L71 37M68 40L71 43" stroke="#7044D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "vasc":
      return (
        <svg viewBox="0 0 100 80" fill="none" className="topic-thumb-svg">
          <circle cx="50" cy="40" r="32" fill="#FEE2E2" />
          {/* Cluster of vascular red lacunae (Cherry Angioma) */}
          <circle cx="50" cy="40" r="16" fill="#DC2626" />
          <circle cx="46" cy="36" r="6" fill="#EF4444" />
          <circle cx="56" cy="38" r="5" fill="#B91C1C" />
          <circle cx="48" cy="45" r="5.5" fill="#991B1B" />
          <circle cx="44" cy="34" r="2" fill="#FFFFFF" opacity="0.6" />
        </svg>
      );

    default:
      return null;
  }
}
