# Proteção do RSVP contra automação

## Revisão

A pessoa continua chegando pelo link único e obtém uma sessão anônima automaticamente. O UID protege a consulta e a edição do próprio envio. Ele não comprova identidade e uma pessoa pode obter outros UIDs. O Firestore aceita até 12 posições por UID. Posições fixas, transações e histórico auditado já impedem duplicação por repetição do mesmo envio. A revisão de nomes repetidos permanece no formulário e pede confirmação explícita quando necessário.

O risco observado era a repetição de edições válidas pelo mesmo UID, criando eventos de histórico em sequência. A regra proposta exige 10 segundos entre alterações públicas sucessivas da mesma resposta, pelo relógio do servidor. A primeira correção e a inclusão de novas pessoas ficam livres dessa espera. O limite se aplica por pessoa, então as confirmações familiares continuam podendo ser gravadas juntas. Administradores ativos continuam editando normalmente. A aplicação reaproveita os mesmos slots e IDs ao retomar um envio.

## App Check no plano Spark

O código está preparado para inicializar Firebase App Check, com reCAPTCHA v3, tanto no formulário público quanto no painel e na rota de convite existente. O PR mantém a chave pública vazia. A proteção por App Check só passa a barrar chamadas ao Firestore quando o proprietário registra o aplicativo, configura a chave e habilita a aplicação obrigatória no Firebase. O segredo do reCAPTCHA fica no console.

1. Confirme a disponibilidade e as cotas do provedor para o projeto. Registre o aplicativo Web no Firebase App Check com reCAPTCHA v3 e autorize o domínio oficial do GitHub Pages no reCAPTCHA. Use a chave pública do site em `config/firebase-app.js`.
2. Publique primeiro o código com a chave e acompanhe as métricas de requisições válidas. Homologue a sessão anônima, o painel, a lista de presentes e os links legados que estiverem em uso. Breves bloqueios decorrentes de scripts externos, extensões ou navegadores precisam ser identificados antes da aplicação obrigatória.
3. Com os clientes compatíveis, decida separadamente quando exigir App Check para o **Cloud Firestore**. As regras revisadas precisam ser publicadas manualmente para aplicar o intervalo de edição. Em caso de regressão de atestação, volte o Firestore para o modo de monitoramento.

## Limites

App Check avalia a origem da chamada e pode reduzir tráfego automatizado fora do site. Ele não autentica a pessoa física, não garante que o nome informado é verdadeiro e não elimina automação que opera em navegadores válidos. A regra limita edições por registro e a quantidade de posições por UID. O Firestore neste modelo não oferece limite por IP, nem uma cota global para diferentes contas anônimas. Em caso de abuso, use o fechamento existente do RSVP e monitore o uso. O desenho não exige Cloud Functions ou servidor pago, mas as cotas do Spark e do provedor de atestação continuam aplicáveis.

O emulador oficial é usado para validar a regra do servidor. A atestação real do reCAPTCHA e a decisão de aplicar App Check dependem do domínio e da configuração no console e não são validadas pelo emulador.
