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
  { value: "Sunny", label: "Ensoleillé" },
  { value: "Cloudy", label: "Nuageux" },
  { value: "Rainy", label: "Pluvieux" },
  { value: "Storm", label: "Orageux" },
];

export const HOURS = Array.from({ length: 12 }, (_, i) => 9 + i);

export const ATTRACTIONS = [
  {
    id: "t_rex_escape",
    name: "T-Rex Escape",
    description: "Une course-poursuite dans l'enclos du roi des prédateurs.",
  },
  {
    id: "raptor_river",
    name: "Raptor River",
    description: "Des rapides aquatiques au milieu des vélociraptors.",
  },
  {
    id: "jurassic_safari",
    name: "Jurassic Safari",
    description: "Un safari en famille parmi les géants paisibles.",
  },
];
