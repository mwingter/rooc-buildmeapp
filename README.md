# ROOC Builds

Uma comunidade moderna para publicar, compartilhar e discutir builds de Ragnarok Origin.
O projeto usa Next.js App Router, TypeScript, Tailwind CSS, Prisma, PostgreSQL e Auth.js (NextAuth).

## Recursos implementados

- Interface responsiva com temas claro/escuro.
- Catálogo público de builds, filtros por classe, conteúdo e criador.
- Páginas detalhadas com atributos, skills, equipamentos e cartas.
- Editor de build com rascunho local/privado, edição, níveis base/job e árvore de skills consultada no catálogo mestre.
- Perfis com associação direta do nick do personagem no jogo.
- Discord OAuth2 real em produção e provedor mock local.
- APIs tipadas com Zod para builds, comentários, amizade, perfil e administração.
- Privacidade por build (`PUBLIC`, `PRIVATE`, `FRIENDS`, `GUILD`).
- Modelos para favoritos, curtidas, clones, versões, notificações, denúncias e auditoria.
- Catálogo mestre versionável com fontes, servidor, status de verificação, requisitos/efeitos de skills e licenciamento de assets.
- Testes Vitest e fluxo E2E Playwright para a navegação principal.

## Início rápido

Requisitos: Node.js 20+, npm e Docker.

```bash
cp .env.example .env
npm install
docker compose up -d postgres
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Acesse `http://localhost:3000`. Adminer estará em `http://localhost:8080`.

Para criar um banco novo em outro ambiente:

```bash
npm run db:migrate
npm run db:seed
```

## Discord OAuth2

Crie uma aplicação em Discord Developer Portal e configure o redirect:

`http://localhost:3000/api/auth/callback/discord`

Preencha `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `NEXTAUTH_URL` e
`NEXTAUTH_SECRET` no `.env`. O provider mock aparece em ambiente local na tela
de Auth.js e não pode ser usado em produção.

## Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | PostgreSQL via Prisma |
| `NEXTAUTH_URL` | URL pública da aplicação |
| `NEXTAUTH_SECRET` | Assinatura de sessão |
| `DISCORD_CLIENT_ID` | OAuth2 Discord |
| `DISCORD_CLIENT_SECRET` | OAuth2 Discord |
| `S3_*` | Integração futura de objetos |

Os tokens OAuth do Discord são gerenciados pelo adapter do NextAuth/Prisma.
Tokens sensíveis não são enviados ao navegador nem armazenados em campos de perfil.

## Segurança e autorização

Todas as mutações privadas são protegidas por sessão no servidor.
Validação Zod é aplicada no backend e nos formulários.
Prisma usa consultas parametrizadas. Comentários e nomes são renderizados como texto,
não como HTML. Acesso a builds privadas é validado por autoria, amizade ou grupo/guilda.

As APIs de login, comentários e amizade possuem rate limiting em memória.
Para múltiplas instâncias ou produção, substitua por Redis. CSRF é coberto pelas
proteções de sessão do Auth.js. Logs de auditoria existem para ações administrativas.

## Dados, editor e status de verificação

O catálogo não usa scraping, dumps de cliente/servidor ou APIs privadas. A pesquisa inicial consultou:

- [ROOCDB — classes](https://roocdb.com/pt/classes), [simulador de skills](https://roocdb.com/pt/classes/simulador) e páginas de classe Espadachim, Cavaleiro, Lorde e Sumo Sacerdote.
- [ROOCDB — novo guia de build](https://roocdb.com/pt/tools/build-guides/new), [equipamentos](https://roocdb.com/pt/equipamentos), [cartas](https://roocdb.com/pt/cartas), [plumas/estátuas](https://roocdb.com/pt/plumas/estatuas) e [Ymir Astrocore](https://roocdb.com/pt/astrocore).
- [ROOC Companion — cartas](https://rooccompanion.com/pt/cards/), cuja página reporta 282 registros.
- [BlueStacks — guia ROOC](https://www.bluestacks.com/pt-br/blog/game-guides/ragnarok-origin-classic/rgoc-best-builds-guide-ptbr.html), usado somente como contexto editorial para especializações, não como fonte de regras.

O seed inclui apenas nomes/níveis máximos de skills reportados nas páginas públicas do ROOCDB para Espadachim, Cavaleiro, Lorde e Sumo Sacerdote, e o limite de 40 pontos por tier exibido no simulador. Esses dados têm status `SOURCE_REPORTED`, não `VERIFIED`: a compatibilidade precisa ser confirmada por servidor/versão antes de validar uma build. Requisitos, efeitos por nível e IDs oficiais de skills ainda não foram carregados; por isso não são inventados, não aparecem como fatos e builds recebem status não validado. A listagem do ROOC Companion (282 cartas) e os demais catálogos foram referenciados, mas não copiados para o banco.

O seletor agora lista 17 classes/job targets e organiza os caminhos de evolução conhecidos por família. Isso não significa que todas as classes, skills ou regras estejam completas: as árvores detalhadas disponíveis continuam limitadas a Lord Knight e High Priest; outros caminhos permanecem sem skills jogáveis até validação por versão/região.

O esquema separa fontes, evoluções, skills, requisitos, efeitos, seleções de skill por ID e assets. A migração instala o catálogo de classes/job paths para que builds possam ser salvas em instalações de produção sem executar seeds de demonstração. O catálogo de skills detalhado ainda é preenchido pelo seed curado. Imagens não licenciadas ou sem atribuição/status não são servidas: a interface mostra “ícone pendente”. O texto de sobre do ROOCDB declara que o projeto não é afiliado à Gravity e que marcas, arte e dados pertencem aos respectivos donos. Não distribuímos imagens do jogo nem copiamos a tela exata; a interface é original e inspirada nos fluxos de configuração.

**Fase atual:** identidade do preset, atribuições numéricas informativas, árvore de skills por evolução, pontos por tier conforme a referência pública, rascunho privado, edição e exibição das skills selecionadas. **Pendências:** fórmula/orçamento de atributos ROOC, requisitos e efeitos por nível confirmados para Américas, ícones autorizados e catálogos funcionais de equipamentos/refinos, cartas, encantamentos, plumas/estátuas, Astrocore, medalhas, pets, montarias e Armamento Divino. Até a fonte de dados regional e o licenciamento estarem confirmados, essas categorias são explicitamente marcadas como pendentes.

## Integração oficial futura

`lib/game-api.ts` define um adaptador estável para uma API autorizada.
Permanece com implementação local até uma API oficial existir.
Quando disponível, a implementação pode obter personagens, inventário e equipamentos
por nick, desde que esse endpoint seja público, licenciado e aprovado pelo fornecedor.
A associação do nick do jogo é declarada pelo usuário e não requer senha nem verificação na conta do jogo.

## Scripts

```bash
npm run dev          # servidor local
npm run build        # Prisma generate + build de produção
npm run lint
npm run format
npm run test
npm run test:e2e
npm run db:seed
```

## Próximos passos

- Conectar as telas interativas ao banco via React Query ou Server Actions.
- Usar Redis para rate limiting distribuído.
- Configurar S3/R2 para imagens com validação de tipo/tamanho.
- Implementar moderação de comentários/denúncias na interface administrativa.
- Substituir o adaptador local por uma API oficial quando houver autorização.

## Deploy com Vercel e PostgreSQL

O projeto é um runtime Next.js com APIs server-side e não usa mais exportação estática.

1. Crie um banco PostgreSQL no Neon e copie a connection string para `DATABASE_URL`.
2. Crie uma aplicação Discord em `https://discord.com/developers/applications`.
3. Configure o redirect do Discord após criar o domínio da implantação:
   `https://SEU-DOMINIO/api/auth/callback/discord`
4. Importe o repositório na Vercel.
5. Configure os secrets no ambiente de produção:
   - `DATABASE_URL`
   - `NEXTAUTH_URL=https://SEU-DOMINIO`
   - `NEXTAUTH_SECRET`
   - `DISCORD_CLIENT_ID`
   - `DISCORD_CLIENT_SECRET`
   - `ENABLE_MOCK_AUTH=false`
6. Execute `npm run db:deploy` para aplicar migrações em produção antes de liberar o deploy.
7. Para habilitar as árvores curadas de Lord Knight e High Priest, execute `npm run db:seed` após as migrações. O seed é idempotente e não cria usuários nem builds fictícias.

O provider de credenciais mockado só pode ser habilitado com
`ENABLE_MOCK_AUTH=true` fora de `NODE_ENV=production`.