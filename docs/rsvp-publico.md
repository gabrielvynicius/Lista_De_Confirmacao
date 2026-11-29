# RSVP público — modelo e regras da Etapa 2

O contrato desta etapa prepara a confirmação por um link único. O formulário e a integração da lista ao painel ficam para as próximas etapas. O fluxo por convite, os convidados cadastrados manualmente, os grupos familiares, o histórico existente e a lista de presentes continuam usando suas estruturas atuais. Nenhum dado precisa ser migrado.

## Dados

| Caminho | Finalidade |
| --- | --- |
| `configuracoes/rsvpPublico` | Campo booleano `ativa` e campo booleano opcional `convitesLegadosAtivos`. Sem o documento ou com `ativa: false`, o Firestore recusa gravações públicas nos dois fluxos. |
| `configuracoes/casamento` | Configuração existente com `aberta`, `prazo` (Timestamp) e `permitirAlteracoes`. |
| `rsvpEnvios/{uid}/rsvpPessoas/{slot}` | Uma pessoa do envio, identificada pelo UID do Firebase Authentication e pela posição estável de `1` a `12`. O documento pai do envio é implícito. |
| `rsvpEnvios/{uid}/rsvpPessoas/{slot}/historico/{eventoId}` | Eventos de criação, alteração e exclusão, legíveis apenas por administradores ativos. |

Uma resposta contém exatamente `nome`, `classificacao`, `status`, `versao`, `eventoId`, `criadoEm` e `atualizadoEm`. As classificações são `crianca`, `adolescente` e `adulto`. Os status públicos são `confirmado`, `ausente` e `indeciso`. A resposta pública não armazena telefone, observações internas ou dados de administração. A integração futura do painel pode associar informações privadas usando o mesmo par UID e posição, em documentos separados com acesso administrativo.

O cliente deve chamar `formatGuestName` de `js/names.js` antes de enviar. As regras verificam o formato com letras Unicode, acentos e separadores admitidos, comprimento de até 160 e rejeição de números, emojis e espaços excedentes. A conversão de caixa para todos os sistemas de escrita e a normalização NFC são feitas no cliente. As regras do Firestore validam o formato, mas não executam a mesma conversão Unicode. A chave da futura comparação de nomes será derivada para revisão administrativa. Ela não deve decidir o ID, o acesso ou a fusão de dois registros.

## Leitura e gravação

- Uma sessão autenticada com o provedor `anonymous` lê somente as respostas atuais do seu UID. A leitura continua disponível após o prazo, mesmo com alterações fechadas. O histórico e a consulta global reservada `collectionGroup("rsvpPessoas")` são administrativos.
- As gravações públicas exigem ativação e confirmação aberta, com `request.time < prazo`. Alterar uma resposta exige também `permitirAlteracoes == true`. Administradores ativos podem editar e excluir depois do prazo. Usuários públicos não excluem respostas.
- Na criação, o cliente mantém uma posição fixa para cada pessoa do rascunho e usa uma transação com a resposta e o evento `inicio`. O registro começa com versão `1`. Ambos os timestamps da resposta e `em` do evento usam o horário do servidor. Se a posição já existir ao repetir um envio, o cliente consulta a gravação existente, em vez de tentar outra posição.
- Na edição, o cliente compara a versão lida com a versão que o usuário editou. A mesma transação grava a próxima versão, um UUID para o evento e o novo horário de atualização. A data de criação é preservada. O evento tem `tipo`, `origem`, `em` e `estado`. O estado contém nome, classificação, status e versão da resposta.
- Na exclusão administrativa, a mesma transação remove a resposta atual e acrescenta o evento fixo `exclusao` com o estado anterior. O Firestore mantém os documentos de histórico. O evento `inicio` também impede que o mesmo slot seja recriado após exclusão. Defina a retenção dos dados pessoais de histórico com os noivos, pois eles continuam privados e armazenados.
- Reserve até 12 posições por UID e use lotes de até quatro pessoas por operação atômica. Quatro foram validadas no emulador. Se houver vários lotes, o formulário deve acompanhar quais foram confirmados e repetir só os pendentes, mantendo seus IDs. Isso respeita o orçamento de acessos das regras do Firestore. O limite por UID reduz abuso por uma sessão, mas não impede que alguém crie novas contas anônimas. App Check e monitoramento de cotas são etapas complementares.

## Próxima implantação manual

O `firestore.rules` deste PR é um arquivo completo para substituir as regras transitórias **somente após aprovação**. Mantém as coleções antigas, seus registros e as permissões do administrador ativo. A listagem global, a edição e a exclusão auditadas de respostas do novo fluxo já estão autorizadas para a integração administrativa. A interface do painel ainda não foi conectada aos novos registros.

No Console do Firestore, confira os seguintes documentos antes de revisar a publicação.

| Documento | Campos e valores |
| --- | --- |
| `configuracoes/rsvpPublico` | `ativa` (Boolean) **false** até a homologação final. `convitesLegadosAtivos` (Boolean, opcional) **false** ou ausente. O convite antigo só libera acesso público se os dois campos forem `true`. |
| `configuracoes/casamento` | `prazo` (Timestamp) com a data e a hora reais combinadas. `aberta` (Boolean) com o estado desejado. Pode permanecer em `false` durante a homologação. `permitirAlteracoes` (Boolean) conforme a política do evento. |
| `administradores/{uid}` | Preserve os documentos existentes. O ID deve ser o UID da conta administrativa, com `role` (String) igual a `admin` e `ativo` (Boolean) igual a `true`. O campo `nome` (String) é opcional e usado pelo painel. |

Use apenas os campos listados nos dois documentos de configuração. O formulário pode ler os documentos exatos, mas não listar a coleção. Campos extras podem causar `PERMISSION_DENIED`, pois os documentos ficam inelegíveis para leitura pública. Confirme também que os métodos **Anônimo** e **E-mail/senha** estão ativos no Firebase Authentication. Respostas e eventos de histórico são criados automaticamente nas operações do fluxo. Não há coleções de convidados, convites ou histórico a preencher manualmente.

1. **Antes da publicação**, salve uma cópia das regras vigentes e anote o estado atual das configurações. Crie ou verifique `configuracoes/rsvpPublico` com `ativa: false`. Preserve os cadastros, o histórico e o prazo real. Não use o prazo fictício da prévia.
2. **Após aprovação**, revise o arquivo completo contra as regras em produção, incluindo eventuais permissões externas ao portal. Publique-o manualmente na aba **Regras** do Firestore com o RSVP desativado. O novo formulário deve ler o prazo, consultar as respostas do próprio UID e continuar sem habilitar envio. Verifique o login e as operações do painel atual.
3. **Após a homologação final**, habilite `ativa` em uma etapa separada, com `aberta: true` e prazo futuro. Deixe `convitesLegadosAtivos` em `false` se apenas o link único será usado. O prazo é validado no servidor e a consulta da própria resposta permanece disponível após o encerramento.
4. **Se houver problema**, volte `ativa` para `false` para bloquear imediatamente novas gravações públicas. Se necessário, restaure a cópia das regras vigentes. Essa reversão preserva os registros gravados.

O modelo usa Authentication e Firestore, sem Cloud Functions. Monitore as cotas do Spark e avalie App Check antes da abertura.

## Teste local

Com Java e o emulador oficial do Firestore, carregue `firestore.rules` no projeto descartável `demo-rsvp-publico`. Exemplo com o JAR do emulador oficial.

```sh
java -jar /caminho/cloud-firestore-emulator.jar --host 127.0.0.1 --port 8796 --project_id demo-rsvp-publico --rules firestore.rules
node --test tests/rsvp-rules.test.mjs
```

O teste usa apenas loopback e limpa o projeto emulado `demo-rsvp-publico` antes da execução. Use `FIRESTORE_EMULATOR_PORT` para outra porta. As credenciais do teste simulam as identidades aceitas pelo emulador. Nenhum dado ou credencial de produção é usado.

## Formulário da Etapa 3

O acesso normal é `confirmacao.html`, sem código. O formulário usa uma instância Firebase separada do login do painel e cria uma sessão anônima automaticamente, persistida pelo Firebase no navegador. Links antigos com `#convite=...` continuam seguindo para a página de convites anterior. O painel e a coleção de convidados existentes continuam independentes do novo fluxo. A unificação das listas será feita na etapa seguinte.

O navegador registra os slots usados e mantém, na aba, apenas o rascunho de um envio já iniciado. Em caso de falha, retomar o envio reutiliza os mesmos slots, versões e IDs de eventos, inclusive depois de recarregar a aba. Se o servidor já gravou um lote e a confirmação de rede se perdeu, a retomada verifica os registros existentes antes de passar ao lote seguinte. O rascunho é removido na conclusão ou quando a pessoa decide consultar o que ficou salvo e encerrar a tentativa. A sessão anônima é necessária para consultar ou editar, mesmo que se saiba o nome usado no envio.

A prévia privada é uma demonstração separada, com prazo fictício e gravação local no navegador para avaliar a interface. O frontend do PR usa o Firebase. Os testes de integração devem apontar para instâncias emuladas de Authentication e Firestore com um projeto de demonstração e as regras da Etapa 2.

## Integração administrativa

A [proposta de regras complementares da Etapa 4](regras-integracao-rsvp.md) detalha o contrato de grupos e observações privados, a auditoria e a sequência de revisão.

## Proteção contra abuso

O [guia de proteção do RSVP](protecao-rsvp.md) descreve a regra de intervalo, a preparação para App Check e a configuração manual futura.
