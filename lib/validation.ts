import { z } from "zod";

export const buildSchema = z.object({
  name: z.string().trim().min(3).max(80),
  description: z.string().trim().min(10).max(5000),
  className: z.string().min(1),
  specialization: z.string().min(1),
  role: z.string().min(1),
  content: z.array(z.enum(["PvE", "PvP", "MVP", "WG"])).min(1),
  patchVersion: z.string().regex(/^[0-9]{4}\.[0-9]{1,2}$/),
  visibility: z.enum(["PUBLIC", "PRIVATE", "FRIENDS", "GUILD"]),
  attributes: z.record(z.number().int().min(0)),
  skills: z
    .array(
      z.object({ name: z.string(), level: z.number().int().min(1).max(10) }),
    )
    .max(100),
  skillSelections: z
    .array(
      z.object({
        skillId: z.string().min(1),
        level: z.number().int().min(1).max(20),
      }),
    )
    .max(200)
    .optional(),
  baseLevel: z.number().int().min(1).optional(),
  jobLevel: z.number().int().min(1).optional(),
  gameServer: z.enum(["AMERICAS", "ASIA"]).optional(),
  draft: z.boolean().optional(),
  equipment: z
    .array(
      z.object({
        slot: z.string().min(1),
        name: z.string().min(1),
        refine: z.string().optional(),
        set: z.string().optional(),
        bonuses: z.record(z.union([z.string(), z.number()])).optional(),
        bonusText: z.string().optional(),
      }),
    )
    .max(30),
  cards: z
    .array(
      z.object({
        slot: z.string().min(1),
        name: z.string().min(1),
        tier: z.enum(["RECOMMENDED", "ADVANCED"]).optional(),
        icon: z.string().optional(),
      }),
    )
    .max(50),
  sets: z
    .array(
      z.object({
        name: z.string().min(1),
        pieces: z.number().int().min(0),
        target: z.number().int().min(1),
        bonus: z.string().optional(),
      }),
    )
    .max(20)
    .optional(),
  runes: z.record(z.unknown()).optional(),
  astrocore: z.record(z.unknown()).optional(),
  mechanics: z.record(z.unknown()).optional(),
});

export const commentSchema = z.object({
  body: z.string().trim().min(1).max(2000),
  parentId: z.string().optional(),
});
