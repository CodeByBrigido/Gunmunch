# Publicar o Gunmunch no Google Play — passo a passo

Roteiro completo, da conta de desenvolvedor até a produção, incluindo o Google Cloud
(Play Games Services). Segue o mesmo caminho do Eternal Assault e do Battle Beyond Dawn:
app Capacitor, site do estúdio em `codebybrigido.github.io` com política de privacidade e
termos, e anúncios/compras entrando por plugins nativos no lugar das simulações atuais.

> Recriando o app com o pacote `com.gunmunch.game`? Siga o [roteiro curto](RECRIAR_APP_PLAY.md).

> Os nomes de menus da Play Console e do Google Cloud mudam com frequência. Quando algo não
> bater, procure pelo nome da seção na busca da própria Console. Links oficiais no fim.

## Visão geral

| # | Onde | O quê | Status |
|---|---|---|---|
| 0 | Repositório | App Android (Capacitor), ícones, splash, artes da loja, textos | ✅ pronto (Fase 12) |
| 1 | Site do estúdio | `gunmunch/` com política de privacidade e termos | ✅ criado, falta publicar (merge) |
| 2 | Computador | Chave de upload (keystore) e primeiro AAB | 🔲 você |
| 3 | Play Console | Criar o app, ficha da loja, questionários | 🔲 você |
| 4 | Play Console | Teste interno → teste fechado (12 testadores × 14 dias) | 🔲 você |
| 5 | Google Cloud + Play Console | Play Games Services (login, conquistas, placar, save na nuvem) | 🟡 código pronto (login + save na nuvem); falta concluir a configuração na Console |
| 6 | AdMob / Faturamento | Anúncios reais e compras reais | 🟡 anúncios integrados (falta publicar a mensagem de consentimento); compras: fase futura |
| 7 | Play Console | Produção | 🔲 você |

---

## 1. Site: política de privacidade e termos

Já criado no repositório `CodeByBrigido/codebybrigido.github.io`, na pasta `gunmunch/`
(cópia do modelo do Eternal Assault, adaptada ao Gunmunch), mais um card na home do estúdio.
Está no branch `claude/funny-fermi-sddats` desse repositório; depois do merge em `main` o
GitHub Pages publica em:

- https://codebybrigido.github.io/gunmunch/
- https://codebybrigido.github.io/gunmunch/privacy-policy.html  ← vai na Play Console
- https://codebybrigido.github.io/gunmunch/terms.html

O `app-ads.txt` da raiz do site já tem o ID de editor do AdMob do estúdio e serve para todos os
jogos: basta que o **site do desenvolvedor** da ficha do Gunmunch seja `https://codebybrigido.github.io/`.

> A política já descreve AdMob, compras e Play Games. Se algum desses não entrar na primeira
> versão, tudo bem (ela diz "se o jogo oferecer"). Se entrar algo novo (analytics, crash
> reporting), atualize a política **antes** de lançar.

## 2. Chave de upload e AAB

O Google Play assina o app com a **chave de assinatura do app** (guardada pelo Google, "Play App
Signing"). Você assina cada envio com a sua **chave de upload**. Se perder a chave de upload, dá
para pedir troca ao suporte; mesmo assim guarde-a com cuidado.

1. Instale o **Android Studio** (traz o SDK e o JDK). Abra a pasta `android/` do projeto uma vez
   para ele baixar o SDK.
2. Crie a chave de upload (uma vez só), **fora** do repositório:
   ```bash
   keytool -genkeypair -v -keystore ~/keys/gunmunch-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
   ```
3. Crie `android/keystore.properties` (já está no `.gitignore`, nunca vai para o Git):
   ```
   storeFile=/caminho/absoluto/para/keys/gunmunch-upload.jks
   storePassword=SENHA
   keyAlias=upload
   keyPassword=SENHA
   ```
4. Gere o pacote:
   ```bash
   npm ci && npm run build && npx cap sync android
   ```
   ```bash
   cd android && ./gradlew bundleRelease
   ```
   O arquivo sai em `android/app/build/outputs/bundle/release/app-release.aab`.
5. A cada nova versão, aumente `versionCode` (inteiro, sempre maior) e `versionName` em
   `android/app/build.gradle`.

**Sem computador com Android Studio?** O workflow `.github/workflows/android.yml` gera um APK de
debug em todo push e, se você cadastrar os secrets do repositório (Settings > Secrets and
variables > Actions) `KEYSTORE_BASE64` (`base64 -w0 gunmunch-upload.jks`), `KEYSTORE_PASSWORD`,
`KEY_ALIAS` e `KEY_PASSWORD`, também o AAB de release assinado. Ele fica em **Releases** do repositório (`v<versionName>-<versionCode>`,
arquivo `gunmunch-<versão>-<code>.aab`) e também em Actions > execução > Artifacts.

**Pegue os SHA-1** (vai precisar no passo 5):
```bash
keytool -list -v -keystore ~/keys/gunmunch-upload.jks -alias upload
```
O SHA-1 da chave de assinatura do Google aparece depois do primeiro envio, em
**Play Console > Testar e lançar > Configuração > Integridade do app > Assinatura do app**.

## 3. Play Console: criar o app e preencher tudo

Conta: a mesma de desenvolvedor do estúdio (Brigido's Studio).

1. **Criar app**: nome `Gunmunch`, idioma padrão **Inglês (Estados Unidos)**, tipo **Jogo**,
   **Gratuito**, aceite as declarações.
   - O ID do pacote é definido pelo primeiro AAB enviado: `com.gunmunch.game`.
     **É permanente**: confirme antes do primeiro envio.
2. **Painel > Configurar o app** — complete cada item:
   - **Política de privacidade**: URL do passo 1.
   - **Acesso ao app**: "Todas as funcionalidades estão disponíveis sem restrições".
   - **Anúncios**: "Sim, contém anúncios" se a versão já tiver AdMob; senão "Não" e mude depois.
   - **Classificação do conteúdo** (questionário IARC): categoria Jogo; violência de fantasia,
     criaturas não realistas, sem sangue realista; sem compra de itens aleatórios com dinheiro
     real (baús são comprados com gemas; se gemas forem vendidas por dinheiro, marque
     "compras no app" e "itens aleatórios" conforme a pergunta). Resultado esperado: Livre/10+.
   - **Público-alvo**: 13+ (13–15, 16–17, 18+). Não marque menores de 13: isso obrigaria a
     seguir a política Famílias e a configuração de anúncios para crianças.
   - **App de notícias**: Não. **Apps governamentais / financeiros / saúde**: Não.
   - **Segurança dos dados** (com AdMob e Play Games): coleta **Identificadores do
     dispositivo** (ID de publicidade) e **Informações e desempenho do app** (diagnóstico),
     compartilhados para **Publicidade/marketing** e **Análise**, criptografados em trânsito; o
     usuário **não** pode pedir exclusão no nosso lado (não temos servidor). Play Games:
     **ID do usuário/nome do jogador** para funcionalidade do app. Sem AdMob e sem Play Games:
     "não coleta nem compartilha dados".
   - **Categoria e contatos**: Jogo > **Ação**; e-mail de contato; site
     `https://codebybrigido.github.io/`.
3. **Presença na loja > Página principal**: cole os textos de `store/listings/en-US/listing.md` e
   envie as imagens (ícone, gráfico de recursos e as 8 capturas de `store/listings/en-US/posters/`). Depois, em
   **Gerenciar traduções > Adicionar suas próprias traduções**, adicione os outros 19 idiomas (ou importe `store/listings/translations.csv`)
   (pt-BR, es-419/es-ES, fr-FR, de-DE, ru-RU, id, ja-JP, zh-CN, hi-IN), cada um com seus textos
   usando o `listing.md` e os `posters/` da pasta do idioma (`store/listings/pt-BR/`…;
   índice em `store/LISTING.md`).
4. **Países**: comece com todos, ou com o Brasil, e amplie depois.

## 4. Testes até a produção

1. **Teste interno** (até 100 pessoas, sem revisão demorada): Testar e lançar > Teste interno >
   Criar versão > envie o AAB > adicione sua lista de e-mails > copie o link de participação.
   Instale pelo link no celular e jogue a versão real da loja.
2. **Teste fechado obrigatório** (contas pessoais criadas depois de nov/2023): pelo menos
   **12 testadores com o app instalado por 14 dias seguidos** antes de pedir produção. Crie uma
   faixa de teste fechado, adicione um Grupo do Google ou lista com os e-mails e mantenha a
   turma ativa. Envie atualizações nesse período: conta a favor.
3. **Solicitar acesso à produção**: Painel > "Solicitar acesso à produção", responda o
   questionário sobre o teste. A revisão leva de dias a ~1 semana.
4. **Produção**: Criar versão > AAB > notas da versão (en-US e pt-BR) > lançamento gradual
   (comece com 20%).

## 5. Google Cloud + Play Games Services (PGS)

Necessário para login do Play Games, **save na nuvem**, **conquistas** e **placar** (hoje o
perfil do jogo simula o "Google Play"). A configuração na Console pode ser feita já; o código
nativo entra numa fase futura.

### 5.1 Projeto no Google Cloud
1. https://console.cloud.google.com/ > seletor de projeto > **Novo projeto**: `Gunmunch`
   (pode ficar na mesma organização/sem organização dos outros jogos).
2. **APIs e serviços > Biblioteca**: ative **Google Play Games Services API** (e a
   **Google Play Games Management API**, útil para resetar conquistas de testadores).

### 5.2 Tela de consentimento OAuth (Google Auth Platform)
1. **Google Auth Platform > Branding**: nome `Gunmunch`, e-mail de suporte, logo (pode usar
   `store/icon-512.png` reduzido a 120×120), página inicial `https://codebybrigido.github.io/gunmunch/`,
   política `.../gunmunch/privacy-policy.html`, termos `.../gunmunch/terms.html`,
   domínio autorizado `codebybrigido.github.io`.
   - O domínio já está verificado no Search Console (as metatags `google-site-verification`
     estão na home do site), então a verificação de marca deve passar como nos outros jogos.
2. **Público**: tipo **Externo**; enquanto estiver em "Teste", adicione os e-mails dos testadores.
   Publique o app OAuth (status "Em produção") antes do lançamento. Os escopos do Play Games
   (`games_lite`) não exigem verificação de escopo sensível.

### 5.3 PGS na Play Console
1. Play Console > Gunmunch > **Crescimento > Play Games Services > Configuração e gerenciamento >
   Configuração**: "Não, meu jogo não usa APIs do Google" > **Criar**; nome `Gunmunch`.
2. **Usar projeto do Cloud existente** e escolha o projeto do passo 5.1.
3. **Credenciais > Adicionar credencial > Android**: autorização **OAuth**, clique em
   **Criar cliente OAuth** (abre o Cloud) e crie **dois** clientes do tipo Android com o pacote
   `com.gunmunch.game`:
   - SHA-1 da **chave de assinatura do app** (Integridade do app) — usado pela versão da loja;
   - SHA-1 da **chave de upload** — usado nos testes de builds locais.
   (Opcional: um terceiro com o SHA-1 da chave de debug, `~/.android/debug.keystore`.)
   SHA-1 já informado (21/12/2026): `64:EB:C7:1F:83:A6:9C:F3:69:B3:D0:F8:95:1E:5B:1D:58:55:09:19`.
   Confira em Integridade do app se é o da chave de assinatura ou o da de upload, e cadastre o outro também.
   **Atenção:** o pacote do cliente OAuth tem que ser exatamente `com.gunmunch.game`, o mesmo do app na Play Console. Com outro pacote, o login do Play Games falha.
   Volte à Play Console, atualize a lista e selecione o cliente.
4. **Propriedades**: ative **Jogos salvos** (save na nuvem).
5. **Conquistas**: crie pelo menos **5** (exigência para publicar conquistas). Sugestão a
   partir das conquistas que o perfil já tem: primeira vitória, matar 1.000 inimigos, evoluir uma
   habilidade, derrotar o primeiro chefe, completar o mundo 1, ter um pet nível 10.
   Ícone 512×512 para cada uma.
6. **Placares**: "Maior número de abates numa missão" e/ou "Fase mais alta".
7. **Testadores**: adicione os e-mails (só eles veem o PGS antes da publicação).
8. **Revisar e publicar** a configuração do PGS (é separado do lançamento do app).
9. **ID do projeto do jogo: `843363392711`** ✅ já está no app, em
   `android/app/src/main/res/values/strings.xml` (`game_services_project_id`) e no
   `AndroidManifest.xml` (`com.google.android.gms.games.APP_ID`). O SDK do Play Games já está no
   app (login automático + save na nuvem, Fase 12.1). Para funcionar no celular, os passos 3
   (credenciais com os SHA-1), 4 (Jogos salvos ativado) e 7 (seu e-mail como testador) precisam
   estar feitos.

## 6. Monetização (fase futura de código)

Hoje anúncios e compras são **simulados** no jogo. Para valer:

- **AdMob** ✅ integrado (Fase 12.3):
  - App ID `ca-app-pub-1380848367835628~6367910170` (em `strings.xml` → `AndroidManifest.xml`);
    bloco premiado `ca-app-pub-1380848367835628/3330683293` (em `src/platform/ads.ts`), usado nos
    4 lugares: re-giro da roleta, bônus ×2, ofertas em vídeo da loja e masmorras.
  - Consentimento (UMP): o jogo pede na primeira abertura quando a região exige; o botão
    **Privacy settings** aparece nas Configurações só nessas regiões. **Falta você**: AdMob >
    Privacidade e mensagens > criar e **publicar** as mensagens "GDPR" e "Regulamentações dos
    estados dos EUA" para o app Gunmunch. Sem a mensagem publicada, quem está na Europa não recebe anúncios.
  - **Teste sem risco à conta**: nunca clique nos seus próprios anúncios reais. Cadastre o seu
    celular em AdMob > Configurações > Dispositivos de teste (ou gere um build com
    `VITE_ADS_TEST=1 npm run build`, que usa o bloco de teste do Google).
  - Anúncios novos costumam demorar algumas horas para começar a aparecer ("sem preenchimento" no
    começo é normal). Enquanto não carregar, o jogo mostra um aviso e não dá a recompensa.
  - Play Console: **Conteúdo do app > Anúncios = Sim** e atualize a **Segurança dos dados**
    (ID de publicidade, informações do app e desempenho; compartilhados para publicidade).
- **Compras no app**: perfil de pagamentos já é o da conta. Em **Monetizar > Produtos > Produtos
  no app**, crie os pacotes de gemas que a loja do jogo mostra em euro (IDs estáveis, ex.
  `gems_small`). Precisa da permissão `BILLING` e de um plugin de faturamento nativo.
- Depois disso: Segurança dos dados e "Contém anúncios" atualizados, e a classificação refeita
  se mudar algo.

## 7. Checklist final

- [ ] Merge do branch do site em `main` e URLs abrindo.
- [ ] `appId` `com.gunmunch.game` confirmado.
- [ ] Keystore criada e com backup (2 lugares).
- [ ] AAB enviado no teste interno e jogado no celular.
- [ ] Ficha en-US + pt-BR com imagens.
- [ ] Classificação, público-alvo, segurança dos dados, anúncios: preenchidos.
- [ ] 12 testadores × 14 dias no teste fechado.
- [ ] PGS publicado (se o código de PGS estiver na versão).
- [ ] Produção com lançamento gradual.

## Fontes

- Play Console, criar e configurar o app: https://support.google.com/googleplay/android-developer/answer/9859152
- Requisito de teste para contas pessoais novas: https://support.google.com/googleplay/android-developer/answer/14151465
- Play App Signing e chave de upload: https://support.google.com/googleplay/android-developer/answer/9842756
- Requisitos de API de destino: https://developer.android.com/google/play/requirements/target-sdk
- Formulário de segurança dos dados: https://support.google.com/googleplay/android-developer/answer/10787469
- Recursos gráficos da ficha: https://support.google.com/googleplay/android-developer/answer/9866151
- Play Games Services, configuração: https://developer.android.com/games/pgs/console/setup
- Credenciais OAuth do PGS: https://developer.android.com/games/pgs/console/enable-features
- Conquistas (mínimo de 5): https://developer.android.com/games/pgs/achievements
- Google Auth Platform / tela de consentimento: https://support.google.com/cloud/answer/15544987
- Capacitor Android, deploy: https://capacitorjs.com/docs/android/deploying-to-google-play
- AdMob app-ads.txt: https://support.google.com/admob/answer/9363762
