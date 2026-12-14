# Ilha para Windows 🏝️

---

<p align="center">
  <img src="renderer/assets/logo.svg" alt="Logo da Ilha" width="150" height="150" />
</p>

<p align="center">
  Dynamic Island para Windows, com Spotify, clima, temporizador e notificações, construída com Electron.
</p>

<p align="center">
  <img alt="Versão" src="https://img.shields.io/badge/vers%C3%A3o-1.5.1-1ed760?style=flat-square" />
  <img alt="Electron" src="https://img.shields.io/badge/Electron-34-47848f?logo=electron&logoColor=white&style=flat-square" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-LTS-339933?logo=nodedotjs&logoColor=white&style=flat-square" />
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%2F11-0078d4?logo=windows&logoColor=white&style=flat-square" />
  <img alt="Spotify" src="https://img.shields.io/badge/Spotify-Web%20API-1ed760?logo=spotify&logoColor=white&style=flat-square" />
  <img alt="Clima" src="https://img.shields.io/badge/Clima-Open--Meteo-2a7de1?style=flat-square" />
</p>

---

> **Aplicativo em desenvolvimento.** Recursos, aparência e instalação ainda podem mudar entre versões.

A Ilha para Windows é um aplicativo desktop feito com Electron. A cápsula fica centralizada junto ao topo da tela, tem fundo transparente ao redor, permanece sobre as outras janelas e inicia recolhida. Ao passar o mouse, expande para mostrar os módulos; ao tirar o cursor, recolhe novamente. Há três modos de aparência recolhida, personalização do mascote, módulos de música e utilitários. O botão de ocultar libera a área superior e o botão **×**, mostrado no modo expandido, encerra o aplicativo. O lobinho também cumprimenta ao iniciar, conforme o horário local. O aplicativo não inicia automaticamente com o Windows por padrão.

## Prévia do aplicativo

<table>
<tr>
  <td align="center"><img src="docs/screenshots/ilha-recolhida.png" alt="Ilha recolhida — aparência completa" width="440" /><br /><sub>Ilha recolhida — aparência completa</sub></td>
  <td align="center"><img src="docs/screenshots/recolhida-minimalista.png" alt="Ilha recolhida — aparência minimalista" width="440" /><br /><sub>Ilha recolhida — aparência minimalista</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/recolhida-hora-clima.png" alt="Ilha recolhida — horário e clima" width="440" /><br /><sub>Ilha recolhida — horário e clima</sub></td>
  <td align="center"><img src="docs/screenshots/ilha-expandida.png" alt="Painel expandido" width="440" /><br /><sub>Painel expandido</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/spotify-conectar.png" alt="Spotify — conectar conta" width="440" /><br /><sub>Spotify — conectar conta</sub></td>
  <td align="center"><img src="docs/screenshots/spotify-conectado.png" alt="Spotify conectado" width="440" /><br /><sub>Spotify conectado</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/temporizador-ativo.png" alt="Temporizador em execução" width="440" /><br /><sub>Temporizador em execução</sub></td>
  <td align="center"><img src="docs/screenshots/temporizador-pausado.png" alt="Temporizador pausado" width="440" /><br /><sub>Temporizador pausado</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/notificacoes-ativas.png" alt="Preferências de notificações" width="440" /><br /><sub>Preferências de notificações</sub></td>
  <td align="center"><img src="docs/screenshots/mensagens-nao-lidas.png" alt="Mensagem não lida" width="440" /><br /><sub>Mensagem não lida</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/alerta-whatsapp.png" alt="Alerta do WhatsApp com Lobinho" width="440" /><br /><sub>Alerta do WhatsApp com Lobinho</sub></td>
  <td align="center"><img src="docs/screenshots/alerta-temporizador.png" alt="Alerta de fim do temporizador" width="440" /><br /><sub>Alerta de fim do temporizador</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/saudacao-lobinho.png" alt="Saudação com Lobinho" width="440" /><br /><sub>Saudação com Lobinho</sub></td>
  <td align="center"><img src="docs/screenshots/mascote-lobinho.png" alt="Personalização — Lobinho" width="440" /><br /><sub>Personalização — Lobinho</sub></td>
</tr>
<tr>
  <td align="center"><img src="docs/screenshots/mascote-lobinha.png" alt="Personalização — Lobinha" width="440" /><br /><sub>Personalização — Lobinha</sub></td>
  <td align="center"><img src="docs/screenshots/cor-personalizada.png" alt="Personalização de cor" width="440" /><br /><sub>Personalização de cor</sub></td>
</tr>
</table>

<sub>Prévia visual da interface da versão 1.5.1. Música, horário, clima, localização e mensagens exibidos são dados fictícios de demonstração.</sub>

## Mascotes

<p align="center">
  <img src="renderer/assets/cyber-wolf-headphones.png" alt="Lobinho cibernético com fones de ouvido" width="300" />
  <img src="renderer/assets/cyber-wolf-female-headphones.png" alt="Lobinha cibernética com fones de ouvido" width="300" />
</p>

<p align="center"><sub>Lobinho mais robusto e Lobinha com seus traços característicos, ambos com fones cibernéticos.</sub></p>
## Funções

- **Spotify:** conexão por OAuth com PKCE, exibição da faixa e da capa, progresso da música e controles para voltar, pausar/reproduzir e avançar. Os controles para faixa anterior, reproduzir/pausar e próxima faixa aparecem quando a ilha está expandida. A posição atual e o tempo restante são exibidos acima da barra de progresso. Ao lado do título da música há um indicador do estado da conexão (Conectado, Desconectado ou Offline), visível também com a ilha recolhida. A reprodução pela API do Spotify exige uma conta Premium.
- **Clima:** consulta a localização do dispositivo e busca a temperatura e a condição atual no Open-Meteo. Atualiza ao iniciar e a cada 30 minutos. O resultado aparece logo abaixo do horário, também com a ilha recolhida, e é apenas informativo. Se a localização automática falhar e não houver cidade salva, a busca manual aparece.
- **Temporizador:** aparece ao lado de **Notificações** nos módulos expandidos. A duração é configurável em minutos e segundos, com iniciar, pausar, continuar e zerar. Ao terminar, o lobinho salta para fora da cápsula e fala “Seu tempo terminou!” por 3 segundos; depois, a ilha expande por cerca de 8 segundos. O aviso antigo dentro da ilha e a notificação do Windows não são exibidos para o temporizador.
- **Notificações:** acompanha notificações publicadas pelo Opera (incluindo Gmail, se o Opera as receber) e pelo WhatsApp para Windows. Quando chega uma mensagem, a área transparente da própria janela aumenta por alguns segundos e o lobinho sai animado pela borda inferior da cápsula, falando o aplicativo e mostrando até oito linhas do texto recebido por 3 segundos. Depois, a ilha expande e exibe o aviso animado identificado como **Nova mensagem**, com o ícone do aplicativo, remetente, prévia (até oito linhas) e horário por cerca de 8 segundos. Os cartões **Temporizador** e **Notificações** ficam lado a lado no painel expandido. O card **Notificações** é uma barra que expande e recolhe ao clicar, com uma bolinha com o número de mensagens não lidas. Dentro dele há a lista **Ver mensagens não lidas**, com o botão discreto **✓ lida** em cada mensagem, que a remove da lista. No modo de leitura JavaScript, ao iniciar, até 15 avisos ainda guardados podem ser carregados como não lidos, sem disparar alerta. O Gmail pelo Opera mostra apenas o que o Windows recebe (em geral remetente e assunto).
- **Mascote:** escolha entre uma lobinha e um lobinho cibernéticos com a mesma identidade visual. A Lobinha tem traços femininos mais evidentes, com olhos expressivos, cílios definidos e um enfeite metálico integrado ao visual. O Lobinho recebeu maxilar mais largo e sobrancelhas marcadas para reforçar a aparência masculina. Os dois mascotes agora usam fones futuristas com detalhes luminosos. As opções Lobinho/Lobinha ficam abaixo da paleta, que oferece 12 cores nomeadas (azul, rosa, roxo, azul-claro, vermelho, verde-oliva, laranja, amarelo, verde, turquesa, ciano e magenta) e um seletor para qualquer cor. A cor selecionada aparece no contorno, na faixa lateral e nos ícones, com brilho e reflexo superiores suaves; o fundo e os cartões permanecem predominantemente pretos. As escolhas ficam salvas neste computador e recolorem os detalhes luminosos do mascote; cores personalizadas neutras, como branco, removem os tons originais coloridos. O mascote aparece em tamanho maior nas aparências recolhida e expandida (40 px), se movimenta em repouso com balanço e leve rotação visíveis, cumprimenta ao iniciar com “Bom dia, tudo bem?”, “Boa tarde, tudo bem?” ou “Boa noite, tudo bem?” conforme o horário local, reage quando chega uma notificação e comemora quando o temporizador termina; é apenas visual e não lê nem controla conteúdo.
- **Aparência recolhida:** escolha entre os modos Completa, Minimalista ou Hora e clima. A seleção é salva neste computador; os cartões e controles continuam disponíveis ao expandir a ilha.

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
- Base reta com cantos inferiores arredondados, tanto recolhida quanto expandida.

As notificações funcionam inclusive em `npm start`, sem MSIX e sem .NET: o leitor JavaScript consulta, somente para leitura, o banco SQLite local do Windows (`%LOCALAPPDATA%\Microsoft\Windows\Notifications\wpndatabase.db`) e seu arquivo WAL, a cada segundo quando há alterações. No início, ele pode preencher a lista com até 15 avisos ainda guardados sem disparar alertas; durante a execução, avisa sobre novas notificações. A ponte nativa do pacote MSIX usa a API oficial do Windows e verifica avisos aproximadamente a cada 900 ms; notificações anteriores à autorização são marcadas como vistas e não são repetidas. Em ambos os casos, só são repassados avisos do Opera e do WhatsApp conforme as opções escolhidas.

Para as mensagens chegarem, o Windows precisa estar gerando as notificações desses aplicativos (configurações de Notificações ativas para o WhatsApp e o Opera).

## Dados, privacidade e permissões

- A Ilha não entra diretamente na conta Gmail nem na conta WhatsApp. Ela observa os avisos desses aplicativos publicados pelo Windows; para Gmail, o Opera precisa estar configurado para exibir notificações.
- A leitura da base de notificações é somente para leitura. O texto das mensagens não é incluído nos logs de diagnóstico. As mensagens recentes aparecem na lista da sessão do app e podem ser marcadas como lidas.
- Para o clima, o dispositivo fornece coordenadas ao Open-Meteo para consultar a condição local. A consulta precisa de conexão à internet e permissão de localização.
- Para o Spotify, a autorização ocorre pelo OAuth com PKCE. O token é protegido pelo armazenamento seguro do Windows; o Client ID e as preferências ficam nos arquivos locais do usuário.
- A Ilha usa a ponte `preload.js` com isolamento de contexto; a interface não tem acesso direto ao Node.js.

## Organização do código

- `renderer/index.html`: estrutura dos elementos da ilha.
- `renderer/styles/main.css`: estilos e animações.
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

Para formatar o HTML, CSS, JavaScript e arquivos de configuração compatíveis com Prettier, rode `npm run format`. O app está na versão **1.5.1** (valor sincronizado em `package.json`, `package-lock.json` e `preload.js`).

## Gerar instaladores

- `npm run dist`: gera o instalador NSIS em `dist/` (por exemplo, `Ilha Setup 1.5.1.exe`). Não depende da ponte nativa: o leitor de notificações em JavaScript é usado. No Windows, ligue o **Modo do Desenvolvedor** (Configurações → Sistema → Avançado) antes de rodar; sem ele, o Electron Builder falha ao extrair o `winCodeSign` por falta de privilégio para criar links simbólicos. O instalador não é assinado, então o SmartScreen pode avisar. Se algo falhar nessa extração, apague `%LOCALAPPDATA%\electron-builder\Cache\winCodeSign` e rode de novo.
- `npm run dist:msix`: compila a ponte nativa e solicita ao Electron Builder o pacote MSIX em `dist/`.

A ponte nativa usa o .NET 10 SDK. O script procura primeiro um `dotnet` instalado no sistema e depois um SDK local em `work/dotnet/`. O MSIX de desenvolvimento não é assinado para a Microsoft Store; para instalar, a assinatura e a identidade do pacote precisam ser aceitas pelo Windows.

## Conectar o Spotify

1. Crie um aplicativo Web API no [Spotify for Developers](https://developer.spotify.com/dashboard).
2. Adicione o URI de redirecionamento `http://127.0.0.1:43821/callback` nas configurações do aplicativo.
3. Copie o Client ID e cole na seção Spotify da ilha expandida.
4. Autorize a conta na página do Spotify que abre no navegador.

O app usa OAuth com PKCE e armazena os tokens com o armazenamento seguro do Windows. Não é necessário fornecer um Client Secret. A disponibilidade da API e dos controles depende das regras atuais do Spotify e do tipo de conta.
