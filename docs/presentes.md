# Gerenciamento da lista de presentes

A lista mantém os 76 itens originais, suas imagens, categorias, preços e links. Os dados e o fluxo de Pix continuam na página existente. A contribuição de valor livre permanece disponível sem reserva, pois pode receber várias contribuições. A lista funciona independentemente do RSVP.

## Implantação após aprovação

1. Guarde uma cópia das regras vigentes e revise o bloco de presentes em `firestore.rules`. Ele cria dois caminhos independentes de RSVP, convidados e do antigo caminho administrativo `presentes`. A publicação das regras é manual.
2. Mantenha a autenticação **Anônimo** já usada pelo RSVP e o login atual dos administradores. A página pública consulta a disponibilidade sem login visível e obtém uma sessão anônima existente ou nova quando alguém efetivamente reserva. Se o projeto já exigir App Check, o visitante usa a configuração do app público existente.
3. No painel, abra **Presentes** e clique em **Importar catálogo original** uma vez. Essa ação só cria documentos ausentes. Pode ser repetida após uma falha e preserva as edições, os estados e as exclusões já salvas. O painel e a lista mostram o catálogo original enquanto ele não estiver importado. A reserva fica desabilitada para itens ainda sem documento no Firestore.
4. Confirme no navegador que reservar muda a disponibilidade nas demais sessões e que o painel mostra o nome. Use o painel para cancelar a reserva ou marcar o item como recebido.

## Modelo de dados e segurança

| Caminho | Conteúdo e acesso |
| --- | --- |
| `catalogoPresentes/{id}` | Campos públicos do catálogo e estado `disponivel`, `reservado`, `recebido` ou `arquivado`. Os administradores cadastram e editam os itens. |
| `reservasPresentes/{id}` | Nome de quem reservou, UID de origem e hora do servidor. Só administradores podem ler ou listar. |

A reserva grava o estado público e o nome privado na mesma transação. O Firestore só permite a mudança pública de **Disponível** para **Reservado**, com o documento privado correspondente. Uma reserva em curso não pode ser substituída por outro visitante. A interface só confirma a reserva após a gravação. O WhatsApp é uma opção posterior, acionada pelo convidado.

O cancelamento administrativo muda a disponibilidade e remove o nome privado da reserva na mesma operação. Marcar como recebido pode conservar quem reservou, e também funciona para presentes recebidos sem reserva. A exclusão administrativa arquiva o item para que ele desapareça da lista sem ressurgir como item original ao repetir a importação.

O desenho usa o SDK modular do Firebase, transações e listeners do Firestore. Não exige serviço pago, Cloud Functions nem sistema de autenticação adicional. Os limites e as cotas do Spark continuam aplicáveis. No painel podem ser usadas imagens por URL HTTPS. As imagens originais são mantidas no site e não precisam ser copiadas para o Firestore.

## Homologação

Para a suíte de regras, inicie o emulador oficial de Firestore no projeto descartável `demo-presentes` com o arquivo `firestore.rules` e rode:

```sh
FIRESTORE_EMULATOR_PORT=8809 node --test tests/gifts-rules.test.mjs
```

A prévia privada salva apenas dados fictícios no navegador. Ela serve para revisar a interface, não para conferir as regras. Os testes de concorrência e autorização são executados no emulador.

### Se somente um presente puder ser reservado

Verifique no painel se a importação concluiu e se os itens restantes aparecem como **Aguardando importação**. A presença no catálogo visual pode vir do catálogo local. Para habilitar reservas, cada item reservável precisa ter um documento publicado em `catalogoPresentes`, com status `disponivel` e `ilimitado: false`. Se uma importação parar, a mensagem informa o progresso e o código do Firestore quando disponível. Repita a importação para preencher apenas os documentos ausentes. O número de itens gravados na tentativa informa apenas os lotes confirmados pelo servidor.
