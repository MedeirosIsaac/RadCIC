# Kanban de Atividades (JavaScript + HTML + CSS puros)

Versão simplificada, sem TypeScript, sem React, sem banco de dados
externo — só JavaScript, HTML e CSS, para ser fácil de editar.

## Como rodar

```bash
npm install
npm run seed     # popula alguns exemplos (opcional)
npm start
```

Acesse **http://localhost:3000**

Para editar e ver as mudanças na hora, use `npm run dev` (reinicia o
servidor sozinho a cada alteração).

## Como o projeto está organizado

```
server.js              -> servidor Express: define as rotas da API
src/
  db.js                 -> "banco de dados": lê e escreve em data/activities.json
  priority.js            -> a regra de cálculo automático de prioridade
  seed.js                  -> cria atividades de exemplo
data/
  activities.json         -> aqui ficam TODAS as atividades salvas
                              (dá pra abrir esse arquivo e ver os dados direto)
public/
  index.html              -> estrutura da página (abas, colunas, modal)
  styles.css               -> toda a aparência visual
  app.js                    -> toda a interatividade: buscar dados da API,
                                desenhar os cards, arrastar entre colunas,
                                abrir/fechar o formulário
```

Não tem build, não tem compilação — você edita `public/app.js` ou
`public/styles.css`, salva, e dá refresh na página (F5) para ver.

## Onde estão as regras que definimos juntos

- **Status separado de prioridade**: `src/priority.js`, função
  `getEffectivePriority()`. As colunas (`nao_iniciada`, `fazendo`,
  `concluida`) nunca mudam sozinhas — só a prioridade (a bolinha
  colorida e o selo no card) muda automaticamente.

- **Regra de dias**: também em `src/priority.js`, função
  `calculateAutoPriority()`:
  ```js
  if (daysLeft <= 1) return "urgente";
  if (daysLeft <= 3) return "importante";
  ```
  Se quiser mudar esse número de dias, é só editar essas duas linhas.

- **Atividades sem data**: ficam com prioridade `"nenhuma"` (selo
  cinza "sem prazo") até alguém colocar uma data ou escolher a
  prioridade manualmente no formulário (campo "Prioridade" no modal).

- **Prioridade manual trava a automática**: se você escolher uma
  prioridade manualmente no formulário (em vez de "Automática"), ela
  fica travada — o sistema para de recalcular pela data até você
  voltar a opção pra "Automática".

- **Duas abas**: `public/index.html` (os botões `.tab`) +
  `public/app.js` (função `setupTabs()`).

- **Arrastar e soltar entre colunas**: feito com a API nativa do
  navegador (`draggable="true"` + eventos `dragstart`/`dragover`/`drop`
  em `public/app.js`, função `setupDropZones()`) — nenhuma biblioteca
  externa.

## Publicando (hospedagem simples)

Esse projeto é um servidor Node.js comum (Express). Funciona bem em:

- **Railway** ou **Render** (planos gratuitos/baratos, suportam Node
  nativamente, fácil de configurar).
- Qualquer VPS simples com Node instalado.

⚠️ **Atenção**: hospedagem compartilhada tradicional (cPanel, tipo
Locaweb/HostGator no plano básico) geralmente **não roda aplicações
Node.js** — elas esperam PHP. Confirme com o suporte da hospedagem se
o plano contratado tem "Node.js App" no painel antes de tentar subir
lá. Se não tiver, Railway/Render são a alternativa mais simples.

⚠️ **Sobre o arquivo `data/activities.json`**: em hospedagens como
Railway/Render no plano gratuito, o sistema de arquivos pode ser
"efêmero" (os dados se perdem a cada novo deploy/restart). Para uso
sério da empresa, o próximo passo recomendado é trocar `src/db.js`
por um banco de verdade (ex: SQLite com arquivo persistente, ou
Postgres gerenciado). A estrutura do arquivo já foi pensada pra essa
troca ser simples: todas as funções de banco ficam isoladas em
`src/db.js`, então só essas mudam — o resto do projeto (rotas,
front-end) continua igual.

## Próximos passos sugeridos

- Trocar `data/activities.json` por um banco persistente antes de usar
  em produção (ver aviso acima).
- Autenticação (login por usuário).
- Recálculo automático "no relógio" (hoje ele recalcula toda vez que
  a página busca os dados — funciona bem, mas se quiser um job rodando
  sozinho de tempos em tempos, dá pra adicionar um `setInterval` em
  `server.js`).
# RadCIC
