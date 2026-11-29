# Portal de casamento — Ana Claudia & Gabriel

O portal é estático e usa o SDK modular do Firebase via CDN. Pode ser servido pelo GitHub Pages, sem instalação de dependências ou etapa de build.

## Implantação do RSVP

O [guia de implantação](docs/rsvp-publico.md#próxima-implantação-manual) detalha o arquivo completo de regras, os documentos do Firestore e a reversão. Mantenha `configuracoes/rsvpPublico.ativa` em `false` até a homologação final. A página por link único é `confirmacao.html`.

## Convites legados

Se os noivos decidirem manter esse fluxo, a leitura pública de convites antigos exige que `ativa` e `convitesLegadosAtivos` estejam em `true`. A gravação também exige o prazo e as permissões de confirmação do casamento.

Na tabela de convidados ou de grupos familiares, use a ação de convite para gerar o link. Compartilhe-o em particular com as pessoas autorizadas. Um novo link substitui o acesso das pessoas incluídas e preserva as respostas. Remover alguém do grupo revoga o acesso da pessoa pelo link familiar. Gere os links a partir do domínio em que serão utilizados.

O código contém 192 bits aleatórios gerados por Web Crypto, fica no fragmento do link e pode ser colado manualmente. O Firestore só aceita como nome informado o nome cadastrado da pessoa autorizada. A interface aceita grafias equivalentes antes de gravar o nome cadastrado. Linhas do formulário são associadas ao ID de cada pessoa, inclusive quando dois convidados têm o mesmo nome. As regras bloqueiam listagens públicas, protegem os dados administrativos e exigem uma transação com histórico para alterações públicas. É possível enviar até quatro respostas por vez para respeitar o limite de 20 acessos a documentos nas regras de uma operação atômica, além do limite de 10 por escrita individual. Para famílias maiores, reabra o mesmo convite e responda pelos demais.

### Compatibilidade e histórico

Os registros existentes continuam usando os códigos de faixa `crianca`, `adolescente` e `adulto`, exibidos respectivamente como até 7, de 8 a 17 e 18 anos ou mais. Revise a classificação antiga caso ela tenha sido preenchida com outros limites. O estado legado `pendente` é exibido como **Sem resposta**. Respostas anteriores sem datas preservam os status existentes. As datas são preenchidas quando houver uma gravação de resposta ou alteração auditada.

Cada evento em `convidados/{id}/historico/{evento}` grava a faixa, o status, a origem e o horário do servidor. As regras permitem acrescentar um evento coerente com a alteração, mas impedem que clientes editem ou apaguem eventos existentes. Os dados de convidados e os códigos não devem ser versionados.

O fluxo utiliza apenas Firestore e o login administrativo já existente, dentro dos limites de uso do plano Spark. Não requer Cloud Functions, servidor próprio ou uma conta Firebase para cada convidado.

## Modelo de dados

O [contrato do RSVP por link público](docs/rsvp-publico.md) descreve o modelo por UID anônimo e os testes no emulador. A listagem e as operações administrativas estão previstas nas regras. A integração dos novos registros à interface do painel será entregue separadamente.

## Estrutura do projeto

| Local | Finalidade |
| --- | --- |
| `index.html`, `confirmacao.html`, `confirmacao-convite.html` | Página inicial, RSVP por link único e rota para convites antigos. |
| `presentes.html`, `css/presentes.css`, `js/presentes.js` | Estrutura, identidade visual e comportamento da lista pública de presentes. |
| `admin.html`, `css/admin.css`, `js/admin*.js` | Painel administrativo, grupos familiares, RSVP do Site e gestão de presentes. |
| `js/presentes-catalogo.js`, `js/presentes-imagens.js` | Catálogo de referência e mapa das imagens originais por chave `fotoOriginal`. |
| `js/presentes-store.js`, `js/presentes-publico.js` | Consultas, transações de presentes e adaptação para a sessão pública existente. |
| `assets/images/presentes/`, `assets/images/casal/` | Fotos de produtos, retrato e imagem de compartilhamento. |
| `config/`, `firestore.rules` | Configuração Web do Firebase, inicialização do SDK e permissões. |
| `tests/`, `docs/` | Suítes automatizadas e guias de operação. |

### Imagens

As páginas usam caminhos relativos para funcionar no subdiretório do GitHub Pages. Para substituir uma imagem original, troque o arquivo correspondente em `assets/images/presentes/` mantendo o mesmo nome. Se mudar o caminho, atualize apenas o valor correspondente em `js/presentes-imagens.js`. A chave do mapa deve continuar igual ao valor `fotoOriginal` já gravado no Firestore. O caminho da foto do casal aparece na página inicial e na lista de presentes.

### Catálogo e Firebase

No painel, use **Presentes → Novo presente** ou **Editar**. O formulário permite informar uma URL HTTPS para a imagem, com prioridade sobre a imagem original. As edições mantêm o ID do documento. Os valores do Firestore prevalecem sobre o catálogo de referência. A lista se atualiza em tempo real com `catalogoPresentes`, e o nome de quem reservou fica em `reservasPresentes`, com leitura administrativa.

**Importar catálogo original** cria apenas documentos ausentes. A importação mostra o progresso e pode ser retomada sem sobrescrever presentes, reservas ou exclusões. Um item que ainda aparece só no catálogo local aguarda importação para poder ser reservado. A contribuição livre funciona sem reserva. [Guia operacional de presentes](docs/presentes.md)

O arquivo `presenteados.js` da raiz continua em uso para identificar itens recebidos no catálogo local, inclusive na primeira importação. Foram removidos `js/presenteados.js`, uma cópia vazia sem referências, e `teste/Txt.txt`, um arquivo vazio sem participação nos testes ou na implantação.
