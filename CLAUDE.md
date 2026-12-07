# Bússola: contexto para o Claude Code

App pessoal de gestão do tempo do usuário (português do Brasil, fuso America/Fortaleza). Ele planeja do ano até o dia por **papéis**, seguindo *Os 7 Hábitos* (Covey) e *A Única Coisa* (Keller). Toda a interface e todos os textos ficam em pt-BR.

## Princípios do produto (não quebrar)
- **Papéis do usuário:** Leigo Católico, Marido, Pai Afetivo, Empresário, Diretor, Homem. Nunca troque por papéis genéricos.
- **Hierarquia:** meta do ano › meta do mês › **pedra grande** (meta da semana, de 1 a 3 por papel) › tarefa. Cada tarefa mostra para qual meta contribui.
- **Pedras grandes primeiro (Covey):** elas entram na agenda antes de tudo, em blocos de manhã. O "pote" mostra pedras grandes, rotinas e pedrinhas/areia.
- **A Única Coisa (Keller):** uma da semana e uma por dia, com a Pergunta Foco ao criar metas.
- **Quadrante II:** cada tarefa tem quadrante, e o app mostra a % de tempo no Q2.
- **Rotinas recorrentes:** geradas sozinhas a cada semana. Cada rotina tem uma regra para viagens: manter, adaptar (versão curta) ou pular.
- **Modo viagem:** o usuário viaja a trabalho. Treino vira treino no hotel, tempo com o filho Josué vira videochamada, e a empresa Estilo pode ser pulada.
- **Tom:** acolhedor, nunca punitivo. Nada de vermelho para tarefa atrasada.
- **Quadro dos sonhos:** faixa de imagens no topo de todas as telas.

## Arquitetura
Sem build e sem dependências. Arquivos estáticos:
- `index.html`: casca da página. Carrega `base.css`, `styles.css`, `config.js` e `app.js`.
- `app.js`: todo o app (estado, telas, Google, assistente). Funções principais:
  - `render()` desenha a tela atual em `#view`.
  - Telas: `renderWeek`, `renderGoals`, `renderRoutines`, `renderTrips`, `renderAI`, `renderSettings`, `renderBoard`.
  - Persistência: `persist(nome, dados)` grava em `localStorage` (chaves `bussola:plano` e `bussola:sem-AAAA-Www`) e chama `markLocalChange()`. Chaves `bussola:_*` são internas e não sincronizam.
  - Google:
    - Login no navegador com Google Identity Services (token client, sem backend). Escopos `calendar.events` e `drive.appdata`.
    - `syncNow()`, `drivePull()` e `drivePush()` sincronizam o arquivo `bussola.json` na appDataFolder; vale o `ts` mais recente.
    - `syncCalendar()` cria ou atualiza eventos das tarefas com horário (`t.gcalId`, `t.gsig`), com lembrete de 10 min e cor por papel.
    - `loadGoogleEvents()` mostra os compromissos da semana.
    - Personalizar um compromisso: `adoptGEvent(id)` abre o editor e cria uma tarefa com `gevId` (id do evento). `freeGEvents()` esconde da grade o evento já adotado, e `syncCalendar()` pula tarefas com `gevId`, para não duplicar nem sobrescrever o evento original do usuário. Excluir a tarefa devolve o compromisso à grade.
  - Assistente: `makeApiSample(chave)` chama a API da Anthropic direto do navegador (chave guardada só no aparelho) e devolve `{json()}`. `runAI()` e `suggestGoals()` montam os prompts com `AI_RULES` e `planSnapshot()`.
  - O mesmo `app.js` também roda como artefato no claude.ai. `STANDALONE=false` quando existe `window.claude`. Mantenha os dois caminhos funcionando.
  - Mover a semana: `openMoveWeek()` e `moveWeekTo(off)` levam as pedras grandes e as tarefas criadas pelo usuário para outra semana, somando a diferença de dias (o dia da semana é mantido). Ficam para trás as tarefas de rotina (`recId`), porque a semana de destino gera as dela, e os compromissos adotados do Google (`gevId`), presos à data real do evento. A semana de destino não é apagada: o conteúdo entra junto.
- `styles.css`: tokens de cor em `:root`, com tema escuro via `prefers-color-scheme` e `[data-theme]`.
- `sw.js`: service worker que busca a rede primeiro (app offline). **Aumente `CACHE` (`bussola-vN`) a cada publicação.**
- `config.js`: `googleClientId` e os modelos da Anthropic.

## Modelo de dados
- `plano`: `{roles[{id,name,color}], goals[{id,roleId,title,level:"ano"|"mes",period:"2026"|"2026-12",parentId,done}], recorrentes[{id,title,roleId,goalId,days[1-7],time,dur,q,travel,travelTitle,travelDur}], viagens[{id,place,start,end}], sonhos[{id,src,legenda,roleId}]}`
- `sem-AAAA-Www`: `{metas[{id,roleId,title,parentId,done}], tasks[{id,title,date,time,dur,roleId,goalId,metaId,q,recId,done,subs[{t,d}],foco,viagem,gcalId,gsig,gevId,gevLink}], umaCoisa, revisao, gen, skipped[], gcalTrash[]}`

## Rodar
`python3 -m http.server 5173` e abrir http://localhost:5173. O OAuth do Google exige que a origem esteja autorizada no Google Cloud (ver README, passo 3).

## Próximos passos sugeridos
1. **Login do Google que não expira:** criar um backend pequeno (Cloudflare Workers, Supabase Edge Functions ou Firebase) com fluxo de código e refresh token, para não precisar reconectar a cada hora. Nesse backend também dá para guardar a chave da Anthropic com segurança.
2. **Notificações push próprias:** por exemplo, a Única Coisa do dia às 7h e o lembrete da revisão semanal no domingo.
3. **Importar compromissos do Google como bloqueios:** o assistente já recebe esses compromissos. Falta propor blocos só nos horários livres.
4. **Rotinas como eventos recorrentes no Google**, usando RRULE no lugar de um evento por semana.
5. **Histórico:** sequência de dias da Única Coisa ("não quebre a corrente", 66 dias por hábito) e gráficos de equilíbrio por papel ao longo do mês.
