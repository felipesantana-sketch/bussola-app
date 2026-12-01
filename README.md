# Bússola

Seu app de gestão do tempo por papéis, do sonho do ano até a tarefa de hoje, com base em *Os 7 Hábitos* (Stephen Covey) e *A Única Coisa* (Gary Keller).

**O que ele faz:**
- Quadro dos sonhos no topo de todas as telas.
- Metas do ano, do mês e da semana para cada papel.
- Pedras grandes agendadas primeiro.
- Rotinas que se repetem sozinhas.
- Modo viagem.
- Assistente que reorganiza a semana.
- Integração com o Google Agenda: as tarefas com horário viram eventos com lembrete, e seus compromissos aparecem dentro da semana.
- Sincronização entre celular e computador pelo seu Google Drive.

O app é feito de arquivos simples (HTML, CSS e JavaScript), sem etapa de build. Dá para abrir, testar e publicar sem instalar nada além do Claude Code.

---

## Passo 1: abrir no Claude Code

1. Descompacte esta pasta onde quiser, por exemplo em `Documentos/bussola-app`.
2. No terminal, entre na pasta e abra o Claude Code:
   ```
   cd Documentos/bussola-app
   claude
   ```
3. O arquivo `CLAUDE.md` já explica o projeto para o Claude Code. Você pode pedir coisas como *"rode o app no meu computador"* ou *"publique o app no GitHub Pages"*.

## Passo 2: testar no computador

Peça ao Claude Code: **"rode o app em http://localhost:5173"**. Se preferir fazer você mesmo, rode um destes comandos dentro da pasta:
```
python3 -m http.server 5173
```
ou
```
npx serve -l 5173 .
```
Depois abra http://localhost:5173 no navegador. Tudo já funciona, menos o Google e o assistente, que precisam dos passos 3 e 5.

## Passo 3: conectar ao Google Agenda (uma vez só, uns 10 minutos)

O Google exige que cada app tenha um "ID do cliente". Você cria o seu de graça:

1. Entre em https://console.cloud.google.com com a sua conta do Google e crie um projeto chamado **Bussola**.
2. Vá em **APIs e serviços › Biblioteca** e ative a **Google Calendar API** e a **Google Drive API**.
3. Vá em **Google Auth Platform** (ou **Tela de consentimento OAuth**):
   - Tipo de usuário: **Externo**.
   - Nome do app: **Bússola**.
   - Coloque o seu e-mail nos campos pedidos.
   - Em **Público-alvo**, adicione o seu e-mail como **usuário de teste**.
4. Vá em **Clientes** (ou **Credenciais › Criar credenciais › ID do cliente OAuth**):
   - Tipo: **Aplicativo da Web**.
   - Em **Origens JavaScript autorizadas**, adicione `http://localhost:5173`.
   - Depois do Passo 4, volte aqui e adicione também o endereço do site, por exemplo `https://seu-usuario.github.io`.
5. Copie o **ID do cliente** (termina em `.apps.googleusercontent.com`) e cole no arquivo `config.js`, em `googleClientId`.
6. Abra o app, vá em **Ajustes › Conectar Google** e autorize.

Como o app é só seu e fica em modo de teste, o Google mostra o aviso "app não verificado". Toque em **Avançado › Acessar Bússola**.

O que o app pede ao Google:
- **Eventos da agenda:** para criar, atualizar e mostrar compromissos.
- **Uma pasta escondida do app no seu Drive:** para guardar seus dados. Ela não aparece entre os seus arquivos, e o app não vê o resto do seu Drive.

Por segurança, o Google pede para reconectar de tempos em tempos (cerca de 1 hora sem uso). O app mostra um botão **Reconectar** quando isso acontece.

## Passo 4: publicar na internet (para usar no celular)

O celular precisa de um endereço `https://`. A forma mais simples com o Claude Code é pedir:

> "Crie um repositório no meu GitHub chamado bussola-app, envie esta pasta e ative o GitHub Pages."

O endereço fica algo como `https://seu-usuario.github.io/bussola-app/`. Volte ao Passo 3.4 e adicione `https://seu-usuario.github.io` nas origens autorizadas.

Sem GitHub, você pode arrastar a pasta inteira para https://app.netlify.com/drop e usar o endereço que ele der.

## Passo 5: assistente (opcional)

O assistente usa a API da Anthropic, que é paga por uso e cobra centavos por análise.
1. Crie uma chave em https://console.anthropic.com.
2. No app, vá em **Ajustes › Assistente**, cole a chave e toque em **Salvar**.

A chave fica guardada só no aparelho em que você colou. Se for usar o assistente no celular, cole lá também.

## Passo 6: instalar no celular

Abra o endereço do Passo 4 no celular:
- **Android (Chrome):** menu ⋮ › **Instalar app**.
- **iPhone (Safari):** botão Compartilhar › **Adicionar à Tela de Início**.

No primeiro uso no celular, vá em **Ajustes › Conectar Google**. Seus dados do computador vêm junto.

---

## Onde ficam os dados

- **Neste aparelho:** no armazenamento do navegador.
- **Com o Google conectado:** uma cópia vai para a pasta escondida do app no seu Google Drive, e é isso que liga o celular ao computador. Vale a versão salva por último.
- **Backup:** em **Ajustes › Backup** você baixa um arquivo com tudo e pode restaurar quando quiser.
