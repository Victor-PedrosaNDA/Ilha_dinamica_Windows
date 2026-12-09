# Ilha para Windows 🏝️

---

<p align="center">
  <img src="renderer/assets/logo.svg" alt="Logo da Ilha" width="150" height="150" />
</p>

<p align="center">
  Dynamic Island para Windows, com Spotify, clima, temporizador e notificações, construída com Electron.
</p>

<p align="center">
  <img alt="Versão" src="https://img.shields.io/badge/vers%C3%A3o-1.5-1ed760?style=flat-square" />
  <img alt="Electron" src="https://img.shields.io/badge/Electron-34-47848f?logo=electron&logoColor=white&style=flat-square" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-LTS-339933?logo=nodedotjs&logoColor=white&style=flat-square" />
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%2F11-0078d4?logo=windows&logoColor=white&style=flat-square" />
  <img alt="Spotify" src="https://img.shields.io/badge/Spotify-Web%20API-1ed760?logo=spotify&logoColor=white&style=flat-square" />
  <img alt="Clima" src="https://img.shields.io/badge/Clima-Open--Meteo-2a7de1?style=flat-square" />
</p>

---

> **Aplicativo em desenvolvimento.** Recursos, aparência e instalação ainda podem mudar entre versões.

Aplicativo desktop feito com Electron. A ilha fica no topo da tela, é transparente ao redor, permanece sobre as outras janelas e começa recolhida. Passar o mouse sobre ela expande os controles; ao tirar o mouse, ela recolhe. O botão de ocultar libera a área superior da tela, e o botão **×**, visível quando expandida, encerra o aplicativo.

## Funções

- **Spotify:** conexão por OAuth com PKCE, exibição da faixa e da capa, progresso da música e controles para voltar, pausar/reproduzir e avançar. Os controles ficam visíveis apenas quando a ilha está expandida. Ao lado do título da música há um indicador do estado da conexão (Conectado, Desconectado ou Offline), visível também com a ilha recolhida. A reprodução pela API do Spotify exige uma conta Premium.
- **Clima:** consulta a localização do dispositivo e busca a temperatura e a condição atual no Open-Meteo. Atualiza ao iniciar e a cada 30 minutos. O resultado aparece logo abaixo do horário, também com a ilha recolhida, e é apenas informativo (não é clicável). O card com a busca manual de cidade está oculto; uma cidade já salva localmente continua sendo usada.
- **Temporizador:** duração configurável em minutos e segundos, com iniciar, pausar, continuar e zerar. Ao terminar, a ilha expande e mostra o aviso por cerca de 7 segundos.
- **Notificações:** acompanha notificações publicadas pelo Opera (incluindo Gmail, se o Opera as receber) e pelo WhatsApp para Windows. A ilha expande sozinha quando recebe um aviso, mostra o ícone do aplicativo, o remetente, a prévia da mensagem (até cinco linhas) e o horário por cerca de 8 segundos. O card **Notificações** é uma barra que expande e recolhe ao clicar, com uma bolinha com o número de mensagens não lidas. Dentro dele há a lista **Ver mensagens não lidas**, com o botão discreto **✓ lida** em cada mensagem, que a remove da lista. Ao abrir, a ilha carrega como não lidas até 15 notificações que o Windows ainda guarda, sem disparar alerta. O Gmail pelo Opera mostra apenas o que o Windows recebe (em geral remetente e assunto).
- **Formatos:** permite escolher entre dez formatos visuais e ver uma prévia na própria ilha.

## Alterações visuais recentes

- Estilo redesenhado para o padrão iOS: fundo preto puro (`#000000`), fonte SF Pro / -apple-system com antialiasing, borda superior como reflexo sutil.
- Botões de controle de música no estilo iOS: circulares com backdrop blur, botão primário branco sólido com ícone preto.
- Barra de progresso branca, sem gradiente colorido.
- Ícone de pausa alterado para `❚❚`.
- Banner de notificação com ícone colorido do aplicativo, fonte e remetente da mensagem e horário de chegada.
- Controles de música movidos para abaixo da barra de progresso e visíveis apenas na visão expandida, sem o retângulo cinza atrás dos botões.
- Expansão e recolhimento mais suaves: a animação é feita em CSS com curvas de mola; a janela cresce na hora e só encolhe depois que a animação termina. O card de Temporizador deixou de ser cortado (janela expandida com 720 px de altura).
- Horário e data maiores, com o clima logo abaixo, sem "bolha" de fundo.
- Ilha em preto, sem o tom azulado, e sem sombra externa (a janela é transparente e cortava a sombra num retângulo claro).

As notificações funcionam inclusive em `npm start`, sem MSIX e sem .NET: a Ilha lê, somente para leitura, o banco local em que o Windows registra as notificações (`%LOCALAPPDATA%\Microsoft\Windows\Notifications\wpndatabase.db`) e repassa apenas as do WhatsApp e do Opera conforme as caixas marcadas. Só notificações novas aparecem; as antigas não são reproduzidas e o conteúdo das mensagens não é gravado em log. Se o app for instalado como MSIX com a ponte nativa compilada, a ponte (API oficial de notificações do Windows) é usada no lugar desse leitor.

Para as mensagens chegarem, o Windows precisa estar gerando as notificações desses aplicativos (configurações de Notificações ativas para o WhatsApp e o Opera).

## Organização do código

- `renderer/index.html`: estrutura dos elementos da ilha.
- `renderer/styles/main.css`: estilos, animações e formatos visuais.
- `renderer/scripts/renderer.js`: interações da interface, Spotify, clima, temporizador e notificações.
- `renderer/assets/`: imagens e ícones da interface.
- `main.js`: processo principal do Electron, janela, integrações e comunicação com o Windows.
- `preload.js`: ponte segura entre a interface e o processo principal.
- `notification-reader.js`: leitor das notificações do Windows a partir do banco local (não exige MSIX).
- `native/notification-bridge/`: leitor nativo opcional das notificações do Windows em C# (exige MSIX).
- `scripts/`: scripts de compilação da ponte e configuração do pacote MSIX.
- `package.json`: versão do app, dependências e comandos do projeto.

## Executar em modo de desenvolvimento

1. Instale o Node.js LTS.
2. Abra a pasta do projeto no VS Code e use o terminal integrado.
3. Rode `npm install` para instalar as dependências.
4. Rode `npm start` para abrir a ilha, ou `npm run dev` para abrir com recarga automática ao alterar arquivos.

Para formatar o HTML, CSS, JavaScript e arquivos de configuração compatíveis com Prettier, rode `npm run format`.

## Gerar instaladores

- `npm run dist`: gera o instalador NSIS em `dist/` (por exemplo, `Ilha Setup 1.5.0.exe`). Não depende da ponte nativa: o leitor de notificações em JavaScript é usado. No Windows, ligue o **Modo do Desenvolvedor** (Configurações → Sistema → Avançado) antes de rodar; sem ele, o Electron Builder falha ao extrair o `winCodeSign` por falta de privilégio para criar links simbólicos. O instalador não é assinado, então o SmartScreen pode avisar. Se algo falhar nessa extração, apague `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign` e rode de novo.
- `npm run dist:msix`: compila a ponte nativa e solicita ao Electron Builder o pacote MSIX em `dist/`.

A ponte nativa usa o .NET 10 SDK. O script procura primeiro um `dotnet` instalado no sistema e depois um SDK local em `work/dotnet/`. O MSIX de desenvolvimento não é assinado para a Microsoft Store; para instalar, a assinatura e a identidade do pacote precisam ser aceitas pelo Windows.

## Conectar o Spotify

1. Crie um aplicativo Web API no [Spotify for Developers](https://developer.spotify.com/dashboard).
2. Adicione o URI de redirecionamento `http://127.0.0.1:43821/callback` nas configurações do aplicativo.
3. Copie o Client ID e cole na seção Spotify da ilha expandida.
4. Autorize a conta na página do Spotify que abre no navegador.

O app usa OAuth com PKCE e armazena os tokens com o armazenamento seguro do Windows. Não é necessário fornecer um Client Secret. A disponibilidade da API e dos controles depende das regras atuais do Spotify e do tipo de conta.