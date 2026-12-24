# Recriar o app na Play Console com o pacote `com.gunmunch.game`

O primeiro app da Play Console ficou preso ao pacote `com.codebybrigido.gunmunch`, porque o
pacote é fixado no primeiro envio e não muda depois. Este roteiro cria um app novo, já com
`com.gunmunch.game`, e refaz tudo na ordem certa. O guia completo, com mais detalhes de cada
tela, é o [PUBLICAR_GOOGLE_PLAY.md](PUBLICAR_GOOGLE_PLAY.md).

O que **não** muda: a chave de upload e os secrets do GitHub, o site com a política de
privacidade, o `app-ads.txt`, o app e os IDs do AdMob e o projeto do Google Cloud.

## 1. Baixar o AAB

1. Abra https://github.com/CodeByBrigido/Gunmunch/releases e escolha a versão mais recente
   (hoje `v1.0.3-4`).
2. Baixe `gunmunch-1.0.3-4.aab`. Ele já tem o pacote `com.gunmunch.game` e está assinado com a
   sua chave de upload.

## 2. Criar o app novo

1. Play Console > **Todos os apps** > **Criar app**.
2. Preencha:
   - nome `Gunmunch`;
   - idioma padrão **English (United States)**;
   - **Jogo** e **Gratuito**;
   - marque as declarações.
3. Clique em **Criar app**.

> Se a Console reclamar que já existe um app com o nome Gunmunch, use um nome provisório,
> como `Gunmunch (novo)`. O nome que aparece na loja vem da ficha (passo 5) e pode ser
> `Gunmunch`.

## 3. Primeiro envio: é ele que fixa o pacote

1. **Testar e lançar > Teste interno > Criar nova versão**.
2. Se pedir, aceite o **Play App Signing** (assinatura gerenciada pelo Google).
3. Envie o `gunmunch-1.0.3-4.aab` e confirme que aparece `com.gunmunch.game`.
4. Nas notas da versão, escreva algo como "First internal test".
5. Clique em **Próxima** e **Salvar**. Ainda não lance: alguns avisos só somem depois do passo 4.
6. Na aba **Testadores**, crie uma lista com o seu e-mail e copie o **link de participação**.

## 4. Conteúdo do app (Painel > Configurar o app)

Responda igual ao app anterior:

- **Política de privacidade**: `https://codebybrigido.github.io/gunmunch/privacy-policy.html`
- **Acesso ao app**: todas as funcionalidades sem restrições.
- **Anúncios**: **Sim, contém anúncios**.
- **Classificação do conteúdo**: categoria Jogo; violência de fantasia; sem sangue realista.
- **Público-alvo**: 13+. Não marque menores de 13.
- **App de notícias, governo, finanças, saúde**: Não.
- **Segurança dos dados**:
  - coleta **ID de publicidade** e **informações e desempenho do app**, compartilhados para
    publicidade e análise;
  - coleta **ID/nome do jogador** do Play Games, para funcionalidade do app;
  - criptografado em trânsito.
- **Categoria**: Jogo > Ação. Contato: o seu e-mail e o site `https://codebybrigido.github.io/`.

## 5. Ficha da loja

1. **Presença na loja > Página principal** (en-US):
   - textos de `store/listings/en-US/listing.md`;
   - ícone `store/icon-512.png`;
   - gráfico de recursos `store/listings/en-US/feature-1024x500.jpg`;
   - as 8 imagens de `store/listings/en-US/posters/`.
2. **Gerenciar traduções > Importar traduções**: envie `store/listings/translations.csv`. Isso
   preenche o nome e os textos dos outros 19 idiomas.
3. As imagens não vêm no arquivo. Em cada idioma, envie o `feature-1024x500.jpg` e as 8 imagens
   de `posters/` da pasta `store/listings/<idioma>/`. Se não enviar, o idioma usa as do en-US.

## 6. Liberar o teste interno

1. Volte a **Teste interno**, abra a versão salva e clique em **Iniciar lançamento**.
2. Abra o link de participação no celular, aceite e instale pela Play Store. Pode levar alguns
   minutos para aparecer.

## 7. Pegar os dois SHA-1

Vá em **Testar e lançar > Configuração > Integridade do app > Assinatura do app** e anote:

- **Chave de assinatura do app**: gerada pelo Google para este app novo, então é um SHA-1 novo.
  É ela que assina o app instalado pela loja.
- **Chave de upload**: deve ser o `64:EB:C7:…:09:19` que você já tem, porque a chave de upload é
  a mesma.

## 8. Google Cloud: clientes OAuth

Em https://console.cloud.google.com/, use o mesmo projeto Gunmunch e vá em **APIs e serviços >
Credenciais**.

1. Confirme que existe um cliente **Android** com o pacote `com.gunmunch.game` e o SHA-1 da
   **chave de upload**. Você disse que já criou: é este.
2. **Criar credenciais > ID do cliente OAuth > Android**, com o pacote `com.gunmunch.game` e o
   SHA-1 da **chave de assinatura do app** do passo 7.
3. Os clientes com o pacote antigo podem ficar; não atrapalham.

## 9. Play Games Services no app novo

Play Console > app novo > **Crescimento > Play Games Services > Configuração e gerenciamento >
Configuração**.

1. Responda "Não, meu jogo não usa APIs do Google" > **Criar**.
2. Escolha **Usar projeto do Cloud existente** e selecione o projeto Gunmunch.
   - Se a Console disser que o projeto já está ligado a outro jogo (o app antigo), crie um
     projeto novo no Cloud e repita o passo 8 nele, com os dois clientes.
3. **Credenciais > Adicionar credencial > Android**: escolha o cliente OAuth com o SHA-1 da
   chave de assinatura. Repita com o cliente da chave de upload.
4. **Propriedades**: ative **Jogos salvos**. É o save na nuvem.
5. **Testadores**: adicione o seu e-mail e o dos testadores.
6. **Revisar e publicar** a configuração do Play Games.
7. Copie o **ID do projeto** que aparece no topo da página de Configuração (um número parecido
   com `843363392711`) e **me envie**. O app novo tem um ID novo, eu troco no código e gero a
   versão 1.0.4, e com ela o login e o save na nuvem funcionam.

## 10. AdMob

O app do AdMob e os IDs continuam os mesmos; o código não muda.

1. **Privacidade e mensagens**: crie e publique as mensagens **GDPR** e **Regulamentações dos
   estados dos EUA** para o app Gunmunch, se ainda não fez.
2. **Configurações > Dispositivos de teste**: adicione o seu celular. Nunca clique nos seus
   próprios anúncios reais.
3. Quando o jogo estiver publicado na loja, vá em **Apps > Gunmunch > Configurações do app** e
   vincule-o à loja, escolhendo o app `com.gunmunch.game`.

## 11. O app antigo

- Ele não atrapalha: deixe-o parado, sem lançar nada.
- Se ele nunca foi publicado em produção, dá para excluí-lo em **Configurações > Avançadas >
  Excluir app**. Se a opção não aparecer, deixe como está.

## 12. Depois

- Cada nova versão aparece sozinha em **Releases** no GitHub (`v<versão>-<versionCode>`).
  Envie esse `.aab` numa nova versão do teste interno.
- Para chegar à produção: teste fechado com 12 testadores por 14 dias, depois **Solicitar
  acesso à produção** (seção 4 do guia completo).
