# Ficha da loja (Google Play)

Textos prontos para colar na Play Console (**Crescimento > Presença na loja > Página principal da loja**).
Inglês (en-US) como idioma padrão e português (pt-BR) como tradução.

## Arquivos de imagem

| Campo na Play Console | Arquivo | Formato |
|---|---|---|
| Ícone do app | `store/icon-512.png` | 512×512 PNG |
| Gráfico de recursos | `store/feature-1024x500.jpg` | 1024×500 JPEG, sem transparência |
| Capturas de tela do telefone (en-US) | `store/en/screenshot-1.jpg` … `-8.jpg` | 1080×1920 (9:16) |
| Capturas de tela do telefone (pt-BR) | `store/pt/screenshot-1.jpg` … `-8.jpg` | 1080×1920 (9:16) |

Para regerar as artes: `node scripts/store-art/render.cjs` (arte desenhada com o canvas do
próprio jogo; as capturas reais ficam em `store/raw/`). Ícone e splash: `node scripts/android-assets.cjs`.

## en-US

**App name** (30 max): `Gunmunch`

**Short description** (80 max):
`Survive the horde with one thumb: evolve skills, collect gear and beat bosses!`

**Full description** (4000 max):

```
Move with one thumb. Your hero shoots on its own. Survive!

Gunmunch is a fast survival action game: endless hordes pour in from every side, you dodge, grow stronger every level and hunt down a giant boss at the end of each mission.

★ ONE-THUMB ACTION
Drag anywhere to move; auto-aim does the shooting. Short 4–5 minute missions, perfect for any break.

★ 13 SKILLS, 13 EVOLUTIONS
Pick a new skill every level: lasers, drones, mines, lightning, frost, missiles and more. Pair a skill with the right passive to evolve it into a screen-clearing super weapon.

★ GIANT BOSSES IN 10 WORLDS
From the Abandoned City to the Hive, each world has 7 stages, its own monsters and a huge boss waiting at the end.

★ EPIC GEAR
Six gear slots, five rarities and fusion: combine items to climb from Common to Mythic. Your gear even changes how your hero looks.

★ PETS FIGHT BY YOUR SIDE
Six companions with their own powers: zap, heal, fetch loot, shoot fireballs, freeze enemies or charge in. Level them up for permanent bonuses.

★ ALWAYS SOMETHING TO DO
Daily quests, dungeons, talents, crates and events keep the rewards coming.

Free to play. Optional rewarded videos. Plays offline.
```

## pt-BR

**Nome do app**: `Gunmunch`

**Descrição curta** (80 máx.):
`Sobreviva à horda com um dedo: evolua habilidades e derrote chefes gigantes!`

**Descrição completa**:

```
Mova com um dedo. Seu herói atira sozinho. Sobreviva!

Gunmunch é um jogo de ação e sobrevivência rápido: hordas sem fim chegam de todos os lados, você desvia, fica mais forte a cada nível e caça um chefe gigante no fim de cada missão.

★ AÇÃO COM UM DEDO SÓ
Arraste em qualquer lugar para mover; a mira automática atira por você. Missões curtas de 4 a 5 minutos, perfeitas para qualquer pausa.

★ 13 HABILIDADES, 13 EVOLUÇÕES
Escolha uma habilidade nova a cada nível: lasers, drones, minas, raios, gelo, mísseis e mais. Combine a habilidade com o passivo certo para evoluí-la numa super arma que limpa a tela.

★ CHEFES GIGANTES EM 10 MUNDOS
Da Cidade Abandonada à Colmeia, cada mundo tem 7 fases, monstros próprios e um chefe enorme esperando no final.

★ EQUIPAMENTOS ÉPICOS
Seis espaços de equipamento, cinco raridades e fusão: combine itens para subir de Comum a Mítico. O equipamento muda até o visual do herói.

★ PETS LUTAM AO SEU LADO
Seis companheiros com poderes próprios: choque, cura, buscar prêmios, bolas de fogo, congelar inimigos ou investir. Evolua-os para bônus permanentes.

★ SEMPRE TEM ALGO PARA FAZER
Missões diárias, masmorras, talentos, baús e eventos mantêm as recompensas chegando.

Grátis para jogar. Vídeos com recompensa opcionais. Funciona offline.
```

Revise os números (13 habilidades, 10 mundos, 6 pets) se o conteúdo do jogo mudar antes do lançamento.
