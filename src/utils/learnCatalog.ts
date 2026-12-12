import { getTranslations } from "../i18n/translations";
import type { AppLanguage } from "../types/plant";

export interface CommonProblemDef {
  id: string;
  title: string;
  subtitle?: string;
  emoji: string;
}

export function getCommonProblems(lang: AppLanguage = "id"): CommonProblemDef[] {
  return getTranslations(lang).learn.problems;
}

export const COMMON_PROBLEMS: CommonProblemDef[] = getCommonProblems("id");
