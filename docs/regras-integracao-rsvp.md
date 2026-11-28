# Regras complementares — integração administrativa do RSVP

Este PR propõe uma atualização do `firestore.rules` publicado na Etapa 3. O formulário público, a ativação do RSVP e os registros existentes continuam com o mesmo contrato. A prévia privada usa dados fictícios locais e não depende da publicação destas regras.

## Dados e permissões

| Caminho | Acesso e finalidade |
| --- | --- |
| `convidados/{id}` | Cadastros manuais e suas operações existentes. |
| `rsvpEnvios/{uid}/rsvpPessoas/{slot}` | Resposta do Site. O convidado continua lendo apenas sua própria resposta. O painel reúne as respostas via consulta administrativa. |
| `rsvpEnvios/{uid}/rsvpPessoas/{slot}/rsvpMetadados/dados` | Grupo familiar e observações nas respostas do Site. Só administradores ativos podem consultar ou modificar. É criado na primeira edição desses campos. |
| `…/rsvpMetadados/dados/historico/{eventoId}` | Histórico imutável dos campos administrativos, com horário do servidor. A leitura exige administrador ativo. |

A consulta administrativa `collectionGroup("rsvpMetadados")` permite associar os documentos privados às respostas. Campos privados jamais são adicionados ao documento da resposta. O metadado contém os campos `familiaId`, `observacoes`, `versao`, `eventoId` e `atualizadoEm`.

Cada criação ou alteração de metadados exige um evento correspondente na mesma transação. Uma exclusão remove a resposta e, se houver, seu metadado em uma única transação, acrescentando eventos de exclusão e mantendo o histórico anterior. A desvinculação de grupos preserva os convidados e grava histórico para as respostas do Site. A desvinculação de muitos registros do Site é processada em lotes para respeitar o limite das regras do Firestore.

## Revisão e implantação

1. Compare a versão proposta de `firestore.rules` com as regras de produção e guarde a versão anterior. Os blocos novos são os auxiliares e os caminhos de `rsvpMetadados`, além da verificação de que a exclusão de uma resposta também remove seu documento administrativo.
2. Se a alteração for aprovada, publique as regras revisadas manualmente antes de disponibilizar o painel integrado. Antes disso, o painel continua mostrando os cadastros manuais e avisa quando os metadados do Site estão indisponíveis. A edição dos registros do Site e a exclusão ou desvinculação de grupos dependem das regras complementares.
3. Mantenha `configuracoes/rsvpPublico.ativa: false` durante a homologação. Nenhum documento de configuração, índice composto ou migração adicional é exigido por esta etapa.
4. O painel marca coincidências pelo nome normalizado. Os registros continuam separados, identificados pelos seus respectivos IDs. O CSV mantém o comportamento de exportar a lista inteira e identifica a origem e as possíveis duplicidades.

A suíte de permissões usa o emulador oficial e o projeto descartável descrito em [RSVP público](rsvp-publico.md#teste-local).
