export const DAYS = [
  { value: "Monday", label: "Lundi" },
  { value: "Tuesday", label: "Mardi" },
  { value: "Wednesday", label: "Mercredi" },
  { value: "Thursday", label: "Jeudi" },
  { value: "Friday", label: "Vendredi" },
  { value: "Saturday", label: "Samedi" },
  { value: "Sunday", label: "Dimanche" },
];

export const WEATHERS = [
  { value: "Sunny", icon: "☀️", label: "Ensoleillé" },
  { value: "Cloudy", icon: "☁️", label: "Nuageux" },
  { value: "Rainy", icon: "🌧️", label: "Pluvieux" },
  { value: "Storm", icon: "⛈️", label: "Orageux" },
];

export const HOURS = Array.from({ length: 12 }, (_, i) => 9 + i);

export const ATTRACTIONS = [
  {
    id: "t_rex_escape",
    accent: { border: "border-rose-500", bar: "bg-rose-500", chip: "bg-rose-500", shadow: "shadow-[0_6px_0_#9f1239]" },
    name: "T-Rex Escape",
    description: "Une course-poursuite dans l'enclos du roi des prédateurs.",
  },
  {
    id: "raptor_river",
    accent: { border: "border-cyan-500", bar: "bg-cyan-500", chip: "bg-cyan-500", shadow: "shadow-[0_6px_0_#0e7490]" },
    name: "Raptor River",
    description: "Des rapides aquatiques au milieu des vélociraptors.",
  },
  {
    id: "jurassic_safari",
    accent: { border: "border-amber-500", bar: "bg-amber-500", chip: "bg-amber-500", shadow: "shadow-[0_6px_0_#b45309]" },
    name: "Jurassic Safari",
    description: "Un safari en famille parmi les géants paisibles.",
  },
];
