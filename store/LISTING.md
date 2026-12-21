# Ficha da loja (Google Play) — índice

Uma pasta por idioma, no mesmo formato do Eternal Assault: `store/listings/<código>/listing.md`
(nome, descrição curta e descrição completa, prontos para colar) e `posters/` com as 8 capturas
(1080×1920) na ordem de envio.

| Pasta | Idioma na Play Console |
|---|---|
| `en-US` | English (United States) — **idioma padrão** |
| `pt-BR` | Português (Brasil) |
| `es-419` | Español (Latinoamérica) — também serve para es-ES |
| `fr-FR` | Français (France) |
| `de-DE` | Deutsch |
| `ru-RU` | Русский |
| `id` | Indonesia |
| `ja-JP` | 日本語 |
| `zh-CN` | 中文（简体） |
| `hi-IN` | हिन्दी |

**Importar de uma vez**: `store/listings/translations.csv` tem os 9 idiomas além do inglês (colunas
`language`, `title`, `short_description`, `full_description`). Na Play Console, em Presença na loja >
Página principal > Gerenciar traduções > importar arquivo, ele traz só os textos; as imagens de
cada idioma continuam sendo enviadas à mão, da pasta `posters/` de cada um.

Iguais em todos os idiomas: ícone `store/icon-512.png` (512×512) e gráfico de recursos
`store/feature-1024x500.jpg` (1024×500, só o nome do jogo).

São os 10 idiomas mais falados que o jogo já tem (árabe e bengali ficaram de fora porque o jogo
não tem esses idiomas). Nomes de conteúdo (mundos, chefes) ficam em inglês, como no jogo.

Regerar os pôsteres: `node scripts/store-art/render.cjs` (títulos em `scripts/store-art/copy.ts`;
se mudar um texto em japonês, russo, chinês ou hindi, baixe de novo o recorte da fonte em
`store/fonts/` com os caracteres novos).
