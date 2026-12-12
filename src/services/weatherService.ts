import { getTranslations } from "../i18n/translations";
import type { AppLanguage, WeatherData, WeatherIconKey } from "../types/plant";
import { saveWeatherCache } from "../utils/appStorage";

export function getWeatherIconAndLabel(
  code: number,
  lang: AppLanguage = "id"
): { iconKey: WeatherIconKey; label: string } {
  const codes = getTranslations(lang).weather.codes;
  if (code === 0) return { iconKey: "sun", label: codes.clear };
  if (code >= 1 && code <= 3) return { iconKey: "cloud", label: codes.cloudy };
  if (code === 45 || code === 48) return { iconKey: "cloud-fog", label: codes.fog };
  if (code >= 51 && code <= 67) return { iconKey: "cloud-rain", label: codes.rain };
  if (code >= 80 && code <= 82) return { iconKey: "cloud-drizzle", label: codes.lightRain };
  if (code >= 95) return { iconKey: "cloud-lightning", label: codes.thunder };
  return { iconKey: "cloud-sun", label: codes.partlyCloudy };
}

export async function fetchWeatherByCoords(
  latitude: number,
  longitude: number,
  locationName: string = "Lokasiku"
): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      String(latitude)
    )}&longitude=${encodeURIComponent(
      String(longitude)
    )}&current=temperature_2m,relative_humidity_2m,weather_code&daily=precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=1`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Gagal mengambil data cuaca.");
  }

  const json = (await response.json()) as {
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
      weather_code?: number;
    };
    daily?: {
      precipitation_probability_max?: number[];
      uv_index_max?: number[];
    };
  };

  const temperature = Math.round(json.current?.temperature_2m ?? 28);
  const humidity = Math.round(json.current?.relative_humidity_2m ?? 75);
  const weatherCode = Math.round(json.current?.weather_code ?? 1);
  const rainChance = Math.round(json.daily?.precipitation_probability_max?.[0] ?? 20);
  const uvIndex = Math.round(json.daily?.uv_index_max?.[0] ?? 5);

  const weather: WeatherData = {
    locationName,
    latitude,
    longitude,
    temperature,
    rainChance: Math.max(0, Math.min(100, rainChance)),
    humidity: Math.max(0, Math.min(100, humidity)),
    uvIndex: Math.max(0, uvIndex),
    weatherCode,
    fetchedAt: Date.now(),
  };

  saveWeatherCache(weather);
  return weather;
}

export async function fetchWeatherByCity(
  cityQuery: string,
  lang: AppLanguage = "id"
): Promise<WeatherData> {
  const trimmed = cityQuery.trim();
  if (!trimmed) {
    throw new Error(getTranslations(lang).weather.cityPrompt);
  }

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=1&language=${lang === "en" ? "en" : "id"}&format=json`;

  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) {
    throw new Error(getTranslations(lang).weather.fetchError);
  }

  const geoData = (await geoRes.json()) as {
    results?: Array<{
      name?: string;
      admin1?: string;
      latitude?: number;
      longitude?: number;
    }>;
  };

  const match = geoData.results?.[0];
  if (
    !match ||
    typeof match.latitude !== "number" ||
    typeof match.longitude !== "number"
  ) {
    throw new Error(
      lang === "en"
        ? `City "${trimmed}" not found. Try a nearby major city.`
        : lang === "jv"
        ? `Kutha "${trimmed}" ora ketemu. Coba tulis jeneng kutha gedhe cedhak kono.`
        : `Kota "${trimmed}" tidak ditemukan. Coba tulis nama kota besar terdekat.`
    );
  }

  const label = match.name || trimmed;
  return fetchWeatherByCoords(match.latitude, match.longitude, label);
}
