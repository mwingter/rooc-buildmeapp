INSERT INTO "GameClass" (
  "id", "name", "slug", "specializations", "sourceUrl", "verificationStatus", "license"
)
VALUES
  ('class-lord-knight', 'Lord Knight', 'lord-knight', ARRAY['Spear', 'Two-Hand Sword']::TEXT[], 'https://roocdb.com/pt/classes/2102', 'SOURCE_REPORTED', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-paladin', 'Paladin', 'paladin', ARRAY[]::TEXT[], 'https://www.bluestacks.com/blog/game-guides/ragnarok-origin-classic/rgoc-job-guide-en.html', 'SOURCE_REPORTED', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-high-priest', 'High Priest', 'high-priest', ARRAY['Full Support', 'Melee', 'Magic']::TEXT[], 'https://roocdb.com/pt/classes/3102', 'SOURCE_REPORTED', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-champion', 'Champion', 'champion', ARRAY[]::TEXT[], 'https://www.bluestacks.com/blog/game-guides/ragnarok-origin-classic/rgoc-job-guide-en.html', 'SOURCE_REPORTED', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-high-wizard', 'High Wizard', 'high-wizard', ARRAY[]::TEXT[], 'https://www.bluestacks.com/blog/game-guides/ragnarok-origin-classic/rgoc-job-guide-en.html', 'SOURCE_REPORTED', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-professor', 'Professor', 'professor', ARRAY[]::TEXT[], 'https://www.bluestacks.com/blog/game-guides/ragnarok-origin-classic/rgoc-job-guide-en.html', 'SOURCE_REPORTED', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-assassin-cross', 'Assassin Cross', 'assassin-cross', ARRAY['Katar', 'Dagger']::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-stalker', 'Stalker', 'stalker', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-mastersmith', 'Mastersmith', 'mastersmith', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-biochemist', 'Biochemist', 'biochemist', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-sniper', 'Sniper', 'sniper', ARRAY['Bow']::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-minstrel', 'Minstrel', 'minstrel', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-gypsy', 'Gypsy', 'gypsy', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-gunslinger', 'Gunslinger', 'gunslinger', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-sentry', 'Sentry', 'sentry', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-rebellion', 'Rebellion', 'rebellion', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.'),
  ('class-summoner', 'Summoner', 'summoner', ARRAY[]::TEXT[], NULL, 'PENDING', 'Dados textuais reportados; compatibilidade regional e assets ainda não confirmados.')
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "GameClassEvolution" (
  "id", "gameClassId", "tier", "name", "skillPointCap", "verificationStatus", "updatedAt"
)
SELECT
  'class-evolution-' || path."slug" || '-' || lower(path."tier"),
  game_class."id",
  path."tier"::"ClassEvolutionTier",
  path."name",
  path."skillPointCap",
  path."verificationStatus"::"DataVerificationStatus",
  CURRENT_TIMESTAMP
FROM (
  VALUES
    ('lord-knight', 'FIRST_JOB', 'Espadachim', 40, 'SOURCE_REPORTED'),
    ('lord-knight', 'SECOND_JOB', 'Cavaleiro', 40, 'SOURCE_REPORTED'),
    ('lord-knight', 'TRANS_SECOND_JOB', 'Lorde', 40, 'SOURCE_REPORTED'),
    ('paladin', 'FIRST_JOB', 'Espadachim', NULL, 'SOURCE_REPORTED'),
    ('paladin', 'SECOND_JOB', 'Templário', NULL, 'SOURCE_REPORTED'),
    ('paladin', 'TRANS_SECOND_JOB', 'Paladino', NULL, 'SOURCE_REPORTED'),
    ('high-priest', 'FIRST_JOB', 'Noviço', 40, 'SOURCE_REPORTED'),
    ('high-priest', 'SECOND_JOB', 'Sacerdote', 40, 'SOURCE_REPORTED'),
    ('high-priest', 'TRANS_SECOND_JOB', 'Sumo Sacerdote', 40, 'SOURCE_REPORTED'),
    ('champion', 'FIRST_JOB', 'Noviço', NULL, 'SOURCE_REPORTED'),
    ('champion', 'SECOND_JOB', 'Monge', NULL, 'SOURCE_REPORTED'),
    ('champion', 'TRANS_SECOND_JOB', 'Campeão', NULL, 'SOURCE_REPORTED'),
    ('high-wizard', 'FIRST_JOB', 'Mago', NULL, 'SOURCE_REPORTED'),
    ('high-wizard', 'SECOND_JOB', 'Bruxo', NULL, 'SOURCE_REPORTED'),
    ('high-wizard', 'TRANS_SECOND_JOB', 'Arquimago', NULL, 'SOURCE_REPORTED'),
    ('professor', 'FIRST_JOB', 'Mago', NULL, 'SOURCE_REPORTED'),
    ('professor', 'SECOND_JOB', 'Sábio', NULL, 'SOURCE_REPORTED'),
    ('professor', 'TRANS_SECOND_JOB', 'Professor', NULL, 'SOURCE_REPORTED'),
    ('assassin-cross', 'FIRST_JOB', 'Gatuno', NULL, 'PENDING'),
    ('assassin-cross', 'SECOND_JOB', 'Mercenário', NULL, 'PENDING'),
    ('assassin-cross', 'TRANS_SECOND_JOB', 'Algoz', NULL, 'PENDING'),
    ('stalker', 'FIRST_JOB', 'Gatuno', NULL, 'PENDING'),
    ('stalker', 'SECOND_JOB', 'Arruaceiro', NULL, 'PENDING'),
    ('stalker', 'TRANS_SECOND_JOB', 'Desordeiro', NULL, 'PENDING'),
    ('mastersmith', 'FIRST_JOB', 'Mercador', NULL, 'PENDING'),
    ('mastersmith', 'SECOND_JOB', 'Ferreiro', NULL, 'PENDING'),
    ('mastersmith', 'TRANS_SECOND_JOB', 'Mestre-Ferreiro', NULL, 'PENDING'),
    ('biochemist', 'FIRST_JOB', 'Mercador', NULL, 'PENDING'),
    ('biochemist', 'SECOND_JOB', 'Alquimista', NULL, 'PENDING'),
    ('biochemist', 'TRANS_SECOND_JOB', 'Criador', NULL, 'PENDING'),
    ('sniper', 'FIRST_JOB', 'Arqueiro', NULL, 'PENDING'),
    ('sniper', 'SECOND_JOB', 'Caçador', NULL, 'PENDING'),
    ('sniper', 'TRANS_SECOND_JOB', 'Atirador de Elite', NULL, 'PENDING'),
    ('minstrel', 'FIRST_JOB', 'Arqueiro', NULL, 'PENDING'),
    ('minstrel', 'SECOND_JOB', 'Bardo', NULL, 'PENDING'),
    ('minstrel', 'TRANS_SECOND_JOB', 'Menestrel', NULL, 'PENDING'),
    ('gypsy', 'FIRST_JOB', 'Arqueiro', NULL, 'PENDING'),
    ('gypsy', 'SECOND_JOB', 'Odalisca', NULL, 'PENDING'),
    ('gypsy', 'TRANS_SECOND_JOB', 'Cigana', NULL, 'PENDING'),
    ('gunslinger', 'FIRST_JOB', 'Gunslinger', NULL, 'PENDING'),
    ('sentry', 'FIRST_JOB', 'Gunslinger', NULL, 'PENDING'),
    ('sentry', 'SECOND_JOB', 'Sentry', NULL, 'PENDING'),
    ('rebellion', 'FIRST_JOB', 'Gunslinger', NULL, 'PENDING'),
    ('rebellion', 'SECOND_JOB', 'Sentry', NULL, 'PENDING'),
    ('rebellion', 'TRANS_SECOND_JOB', 'Rebellion', NULL, 'PENDING'),
    ('summoner', 'FIRST_JOB', 'Aprendiz', NULL, 'PENDING'),
    ('summoner', 'SECOND_JOB', 'Aprendiz de Invocador', NULL, 'PENDING'),
    ('summoner', 'TRANS_SECOND_JOB', 'Invocador', NULL, 'PENDING')
) AS path("slug", "tier", "name", "skillPointCap", "verificationStatus")
JOIN "GameClass" AS game_class ON game_class."slug" = path."slug"
ON CONFLICT ("gameClassId", "tier") DO NOTHING;
