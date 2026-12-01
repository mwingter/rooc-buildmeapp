import { gameClasses } from "@/lib/game-classes";

export type BuildCardData = {
  id: string;
  name: string;
  className: string;
  specialization: string;
  role: string;
  content: string[];
  patchVersion: string;
  description: string;
  official: boolean;
  author: string;
  likes: number;
  attributes: Record<string, number>;
  skills: { name: string; level: number }[];
  equipment: { slot: string; name: string }[];
  cards: { slot: string; name: string }[];
};

export const classes = gameClasses;

