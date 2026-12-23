export const DIFFICULTY_LEVELS = [
  {
    id: 1,
    name: "Fácil",
    description: "Banderas muy conocidas.",
    countryCodes: [
      "us", "gb", "es", "fr", "de", "it", "pt", "br", "ar", "mx", "ca",
      "au", "jp", "cn", "in", "ru", "kr", "nl", "ch", "gr", "eg", "za",
      "se", "no", "tr", "be", "ie", "pl", "nz", "cu", "sa", "ua",
    ],
  },
  {
    id: 2,
    name: "Normal",
    description: "Países conocidos de distintas regiones.",
    countryCodes: [
      "at", "dk", "fi", "cz", "hu", "ro", "cl", "co", "pe", "do", "cr",
      "pa", "ec", "ng", "gh", "ke", "ma", "dz", "il", "th", "id", "my",
      "ph", "pk", "bd", "np", "ae", "hr", "is", "vn", "sg", "uy",
    ],
  },
  {
    id: 3,
    name: "Intermedio",
    description: "Banderas menos habituales.",
    countryCodes: [
      "af", "al", "am", "az", "ba", "bg", "bo", "by", "cm", "ci", "cd",
      "cg", "cy", "ee", "et", "ge", "hk", "iq", "ir", "jo", "kz", "kh",
      "lk", "lb", "mk", "md", "me", "mm", "mn", "om", "qa", "rs", "si",
      "sk", "sl", "sn", "tn", "ug", "uz", "zw",
    ],
  },
  {
    id: 4,
    name: "Difícil",
    description: "Territorios y países poco conocidos.",
    countryCodes: [
      "ad", "ag", "ai", "ao", "aw", "bb", "bf", "bh", "bi", "bj", "bm",
      "bn", "bq", "bs", "bt", "bw", "bz", "cc", "cf", "cv", "cw", "dj",
      "dm", "er", "fj", "fo", "gm", "gn", "gp", "gq", "gw", "gy", "hn",
      "ht", "jm", "km", "kw", "la", "lc", "li", "lu", "mc", "mu", "mv",
      "mw", "na", "ne", "ni", "nr", "pw", "py", "sc", "sd", "sr", "sz",
      "tg", "to", "tt", "tv", "vc", "ve", "vu", "ws",
    ],
  },
  {
    id: 5,
    name: "Experto",
    description: "El resto de banderas del catálogo.",
    countryCodes: [],
  },
];

const COUNTRY_DIFFICULTIES = new Map(
  DIFFICULTY_LEVELS.flatMap((level) =>
    level.countryCodes.map((code) => [code, level.id])
  )
);

export function getCountryDifficulty(code) {
  return COUNTRY_DIFFICULTIES.get(code) ?? 5;
}
