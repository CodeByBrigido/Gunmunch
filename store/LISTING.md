# Ficha da loja (Google Play) — índice

Uma pasta por idioma, no mesmo formato do Eternal Assault: `store/listings/<código>/listing.md`
(nome, descrição curta e descrição completa, prontos para colar) e `posters/` com as 8 capturas
(1080×1920) na ordem de envio.

| Pasta | Idioma na Play Console | Nome na loja |
|---|---|---|
| `en-US` | English (United States) — **idioma padrão** | Gunmunch: Horde Survivor |
| `pt-BR` | Português (Brasil) | Gunmunch: Sobreviva à Horda |
| `es-419` | Español (Latinoamérica) — também serve para es-ES | Gunmunch: Sobrevive la Horda |
| `zh-CN` | 中文（简体） | Gunmunch：怪潮生存 |
| `ja-JP` | 日本語 | Gunmunch：群れサバイバル |
| `ko-KR` | 한국어 | Gunmunch: 호드 서바이벌 |
| `ru-RU` | Русский | Gunmunch: Выживание в орде |
| `id` | Indonesia | Gunmunch: Bertahan dari Horde |
| `de-DE` | Deutsch | Gunmunch: Horden-Überleben |
| `fr-FR` | Français (France) | Gunmunch : Survie à la Horde |
| `hi-IN` | हिन्दी | Gunmunch: भीड़ से बचो |
| `ar` | العربية | Gunmunch: النجاة من الحشود |
| `tr-TR` | Türkçe | Gunmunch: Sürüden Kurtul |
| `th` | ไทย | Gunmunch: เอาชีวิตรอดจากฝูง |
| `vi` | Tiếng Việt | Gunmunch: Sinh Tồn Bầy Quái |
| `it-IT` | Italiano | Gunmunch: Sopravvivi all'Orda |
| `pl-PL` | Polski | Gunmunch: Przetrwaj Hordę |
| `zh-TW` | 中文（繁體） | Gunmunch：怪潮生存 |
| `ms-MY` | Bahasa Melayu (Malaysia) | Gunmunch: Kekal Hidup |
| `fil` | Filipino | Gunmunch: Labanan ang Kawan |

O nome de cada idioma é "Gunmunch" (a marca, igual em todos) mais uma frase curta no idioma, até 30 caracteres.

**Importar de uma vez**: `store/listings/translations.csv` tem os 19 idiomas além do inglês (colunas
`language`, `title`, `short_description`, `full_description`). Na Play Console, em Presença na loja >
Página principal > Gerenciar traduções > importar arquivo, ele traz só os textos; as imagens de
cada idioma continuam sendo enviadas à mão, da pasta `posters/` de cada um.

Igual em todos os idiomas: ícone `store/icon-512.png` (512×512). O gráfico de recursos
(1024×500) é um por idioma: `feature-1024x500.jpg` dentro da pasta de cada um.

São os mesmos 20 idiomas do jogo. Nomes de conteúdo (mundos, chefes) ficam em inglês, como no jogo.

Regerar as imagens: `node scripts/store-art/render.cjs all` (ou `all <idioma>`). Frases em
`scripts/store-art/copy.ts`; depois de mudar uma, rode `node scripts/store-art/fonts.mjs` (Node 23+),
que baixa de novo os recortes das fontes em `store/fonts/` (todas SIL OFL). As capturas do jogo em
cada idioma (`store/raw/<idioma>/`) saem de `node scripts/store-art/raw.cjs <idioma>`, depois de
`npm run build:single`.
