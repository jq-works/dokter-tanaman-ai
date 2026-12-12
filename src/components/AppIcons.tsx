import React from "react";
import {
  Award,
  Bug,
  CircleAlert,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Coffee,
  Droplets,
  Egg,
  Flame,
  Flower2,
  Leaf,
  Search,
  Snowflake,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Wind,
} from "lucide-react";
import type { AchievementId, WeatherIconKey } from "../types/plant";

export const WeatherGlyph: React.FC<{
  iconKey: WeatherIconKey;
  className?: string;
}> = ({ iconKey, className = "h-8 w-8 text-emerald-700" }) => {
  switch (iconKey) {
    case "sun":
      return <Sun className={className} aria-hidden="true" />;
    case "cloud":
      return <Cloud className={className} aria-hidden="true" />;
    case "cloud-fog":
      return <CloudFog className={className} aria-hidden="true" />;
    case "cloud-rain":
      return <CloudRain className={className} aria-hidden="true" />;
    case "cloud-drizzle":
      return <CloudDrizzle className={className} aria-hidden="true" />;
    case "cloud-lightning":
      return <CloudLightning className={className} aria-hidden="true" />;
    case "cloud-sun":
    default:
      return <CloudSun className={className} aria-hidden="true" />;
  }
};

export const DailyTaskGlyph: React.FC<{
  type: "water" | "fertilize" | "recheck";
  className?: string;
}> = ({ type, className = "h-5 w-5" }) => {
  switch (type) {
    case "water":
      return <Droplets className={className} aria-hidden="true" />;
    case "fertilize":
      return <Sprout className={className} aria-hidden="true" />;
    case "recheck":
      return <Search className={className} aria-hidden="true" />;
  }
};

export const AchievementGlyph: React.FC<{
  id: AchievementId;
  className?: string;
}> = ({ id, className = "h-5 w-5" }) => {
  switch (id) {
    case "first_scan":
      return <Sprout className={className} aria-hidden="true" />;
    case "three_plants":
      return <Flower2 className={className} aria-hidden="true" />;
    case "water_seven":
      return <Droplets className={className} aria-hidden="true" />;
    case "streak_seven":
      return <Flame className={className} aria-hidden="true" />;
    case "plant_healer":
      return <Stethoscope className={className} aria-hidden="true" />;
    default:
      return <Award className={className} aria-hidden="true" />;
  }
};

export const ProblemGlyph: React.FC<{
  problemId: string;
  className?: string;
}> = ({ problemId, className = "h-6 w-6" }) => {
  switch (problemId) {
    case "daun-menguning":
      return <Leaf className={className} aria-hidden="true" />;
    case "kutu-daun":
    case "ulat":
      return <Bug className={className} aria-hidden="true" />;
    case "daun-keriting":
      return <Wind className={className} aria-hidden="true" />;
    case "busuk-akar":
      return <Flower2 className={className} aria-hidden="true" />;
    case "bercak-daun":
      return <CircleAlert className={className} aria-hidden="true" />;
    case "embun-tepung":
      return <Snowflake className={className} aria-hidden="true" />;
    case "tanaman-layu":
    default:
      return <Sprout className={className} aria-hidden="true" />;
  }
};

export const RecipeGlyph: React.FC<{
  recipeId: string;
  className?: string;
}> = ({ recipeId, className = "h-5 w-5" }) => {
  switch (recipeId) {
    case "bawang-putih":
      return <Sprout className={className} aria-hidden="true" />;
    case "sabun-cuci-piring":
      return <Sparkles className={className} aria-hidden="true" />;
    case "air-cucian-beras":
      return <Droplets className={className} aria-hidden="true" />;
    case "kulit-pisang":
      return <Leaf className={className} aria-hidden="true" />;
    case "cangkang-telur":
      return <Egg className={className} aria-hidden="true" />;
    case "ampas-kopi":
      return <Coffee className={className} aria-hidden="true" />;
    default:
      return <Droplets className={className} aria-hidden="true" />;
  }
};
