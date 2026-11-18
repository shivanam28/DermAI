/**
 * UserAvatar component:
 * Displays a custom uploaded profile photo or a default illustrated avatar
 * matching the DermAI design mockup (Theme 1: Lavender Care).
 */

export function DefaultFemaleAvatar({ className = "" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={`avatar-svg ${className}`}>
      <defs>
        <linearGradient id="avatarBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EDE4FF" />
          <stop offset="100%" stopColor="#DCCBFA" />
        </linearGradient>
        <linearGradient id="avatarHairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2A1E38" />
          <stop offset="100%" stopColor="#1B1324" />
        </linearGradient>
        <linearGradient id="avatarSkinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFDFC7" />
          <stop offset="100%" stopColor="#F7CDB0" />
        </linearGradient>
        <linearGradient id="avatarShirtGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8A5CF6" />
          <stop offset="100%" stopColor="#7044D4" />
        </linearGradient>
      </defs>

      {/* Background circle */}
      <circle cx="50" cy="50" r="50" fill="url(#avatarBgGrad)" />

      {/* Decorative sparkle */}
      <path d="M84 22L85.5 26.5L90 28L85.5 29.5L84 34L82.5 29.5L78 28L82.5 26.5Z" fill="#FFA559" opacity="0.85" />
      <circle cx="16" cy="38" r="2.5" fill="#CBB4F5" />

      {/* Hair back volume */}
      <circle cx="50" cy="45" r="28" fill="url(#avatarHairGrad)" />
      <ellipse cx="50" cy="48" rx="26" ry="30" fill="url(#avatarHairGrad)" />

      {/* Neck */}
      <rect x="44" y="62" width="12" height="15" rx="3" fill="#E8B494" />

      {/* Shoulders / Clothing */}
      <path
        d="M24 96C24 80 34 74 50 74C66 74 76 80 76 96V100H24V96Z"
        fill="url(#avatarShirtGrad)"
      />
      {/* V-Neckline */}
      <path d="M42 74C46 80 50 82 50 82C50 82 54 80 58 74Z" fill="url(#avatarSkinGrad)" />

      {/* Head / Face shape */}
      <ellipse cx="50" cy="49" rx="19" ry="21" fill="url(#avatarSkinGrad)" />

      {/* Soft Cheek Blush */}
      <circle cx="37" cy="53" r="4.5" fill="#FF9A9A" opacity="0.38" />
      <circle cx="63" cy="53" r="4.5" fill="#FF9A9A" opacity="0.38" />

      {/* Eyes */}
      <ellipse cx="42" cy="48" rx="2.4" ry="3" fill="#1B1324" />
      <ellipse cx="58" cy="48" rx="2.4" ry="3" fill="#1B1324" />
      {/* Eye catchlights */}
      <circle cx="43" cy="47" r="0.9" fill="#FFFFFF" />
      <circle cx="59" cy="47" r="0.9" fill="#FFFFFF" />

      {/* Eyebrows */}
      <path d="M38 43C40 41.5 44 42 45 43" stroke="#1B1324" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M62 43C60 41.5 56 42 55 43" stroke="#1B1324" strokeWidth="1.6" strokeLinecap="round" />

      {/* Gentle smile */}
      <path d="M46 56C48 58.5 52 58.5 54 56" stroke="#9C4436" strokeWidth="1.8" strokeLinecap="round" />

      {/* Nose bridge hint */}
      <path d="M50 50V52" stroke="#D19878" strokeWidth="1.4" strokeLinecap="round" />

      {/* Front bangs and hair style */}
      <path
        d="M32 46C32 32 40 26 50 26C60 26 68 32 68 46C65 40 58 35 50 36C42 35 35 40 32 46Z"
        fill="url(#avatarHairGrad)"
      />
      <path
        d="M31 46C33 55 35 64 38 68C34 62 31 52 31 46Z"
        fill="url(#avatarHairGrad)"
      />
      <path
        d="M69 46C67 55 65 64 62 68C66 62 69 52 69 46Z"
        fill="url(#avatarHairGrad)"
      />

      {/* Purple flower / hair accessory (signature detail from mockup) */}
      <circle cx="67" cy="38" r="4" fill="#8A5CF6" />
      <circle cx="67" cy="38" r="1.6" fill="#FFA559" />
    </svg>
  );
}

export function DefaultDoctorAvatar({ className = "" }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={`avatar-svg ${className}`}>
      <circle cx="50" cy="50" r="50" fill="#E6F4EA" />
      {/* Body / Doctor coat */}
      <path d="M22 96C22 78 35 72 50 72C65 72 78 78 78 96V100H22V96Z" fill="#FFFFFF" stroke="#D1D5DB" strokeWidth="1.5" />
      <path d="M42 72L50 84L58 72Z" fill="#10B981" />
      {/* Stethoscope around neck */}
      <path d="M38 74C38 86 62 86 62 74" stroke="#7044D4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="90" r="4.5" fill="#7044D4" />
      <circle cx="50" cy="90" r="2" fill="#FFFFFF" />
      {/* Head */}
      <circle cx="50" cy="46" r="20" fill="#FFDFC7" />
      {/* Hair */}
      <path d="M30 42C30 28 40 22 50 22C60 22 70 28 70 42C66 32 58 30 50 30C42 30 34 32 30 42Z" fill="#374151" />
      {/* Eyes and smile */}
      <circle cx="43" cy="45" r="2.2" fill="#1F2937" />
      <circle cx="57" cy="45" r="2.2" fill="#1F2937" />
      <path d="M46 53C48 55 52 55 54 53" stroke="#9C4436" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function UserAvatar({
  avatarUrl = null,
  avatarType = "female",
  size = "md",
  className = "",
  alt = "User Avatar",
}) {
  const sizeClass = {
    sm: "avatar-size-sm", // 36px
    md: "avatar-size-md", // 52px
    lg: "avatar-size-lg", // 72px
    xl: "avatar-size-xl", // 100px
  }[size] || "avatar-size-md";

  if (avatarUrl) {
    return (
      <div className={`user-avatar-frame ${sizeClass} ${className}`}>
        <img src={avatarUrl} alt={alt} className="user-avatar-img" />
      </div>
    );
  }

  return (
    <div className={`user-avatar-frame ${sizeClass} ${className}`}>
      {avatarType === "doctor" ? (
        <DefaultDoctorAvatar />
      ) : (
        <DefaultFemaleAvatar />
      )}
    </div>
  );
}
