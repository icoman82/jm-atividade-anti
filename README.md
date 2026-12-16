# JM Atividade Física — Protótipo Editável (Juca Moreno)

Protótipo interativo criado para o Personal Trainer **Juca Moreno** (`@jmatividadefisica`), pensado especialmente para alunos **35+ não habituados a tecnologia** e acompanhamento **majoritariamente presencial**.

## O que está incluído neste protótipo

1. **Identidades Visuais (A / B / C) + Claro · Escuro · Auto**
   - **A Anatomia** — Branco de galeria (`#FFFFFF`), tipografia monumental e vermelho clínico (`#D63B2C`) — com variação escura em `#0B0B0D`.
   - **B Ginásio** — Obsidiana de laboratório (`#0A0B0A`) e esmeralda (`#2AC780`) — com variação clara em `#F6F8F7`.
   - **C Mármore** — Travertino (`#F4F0E8`), serifa clássica, azul-petróleo (`#18454C`) e cobre (`#B57242`) — com variação noturna em `#0D1719`.
   - Seletor **Claro · Escuro · Auto** no cabeçalho acompanhando o tema do sistema operacional ao vivo e persistindo em `localStorage`, além do comparador lado a lado na dock inferior (**Comparar**).
2. **Landing Page com Discóbolo Raio-X em WebGL + Parallax**
   - Hero em primeira dobra fixa (**Ninguém nasce estátua.**) enquanto as seções inferiores sobem sobre ela em parallax.
   - Compositor WebGL em tempo real combinando os vídeos sincronizados da escultura em mármore ([assets/discobolus-sculpture.mp4](assets/discobolus-sculpture.mp4)) e do raio-X anatômico ([assets/discobolus-anatomy.mp4](assets/discobolus-anatomy.mp4)), com pôsteres iniciais em WebP (`discobolus-sculpture.webp` e `discobolus-anatomy.webp`).
   - Clique na estátua ou em **▶ Animar** para rodar a animação sincronizada enquanto a lupa circular com 36 marcações radiais acompanha o mouse/toque, ou ative **Raio-X Total**.
3. **Área do Aluno (4 abas simples)**
   - UX direta sem senha com **Hoje**, **Treinos** (cronômetro de descanso e check-in pós-treino), **Agenda** (mostra apenas `Seu horário` / `Livre` / `Ocupado` sem expor outros alunos) e **Evolução**.
4. **Painel do Juca (Gestão + Edição Rápida)**
   - Agenda completa mostrando aluno e horário em tempo real (sincronizada com a Área do Aluno), lista de alunos com status, edição de recado semanal e **Edição Rápida** de textos/contatos com exportação `.json`.

## Como editar textos, cores, alunos e horários

* **Edição visual rápida (sem tocar em código):** abra **Painel do Juca → Edição Rápida do Site**, altere os textos/WhatsApp/CREF ao vivo e clique em **Baixar configuração (.json)**.
* **Edição no código-fonte:**
  * Textos, WhatsApp, CREF, zonas anatômicas, modalidades, alunos e horários iniciais: [src/config/siteData.js](src/config/siteData.js).
  * Paletas claro/escuro e filtros da lupa Raio-X das identidades A, B e C: [src/styles/themes.css](src/styles/themes.css).
  * Layout, parallax, responsividade e estilos do seletor de modo: [src/styles/main.css](src/styles/main.css).

## Como abrir, regerar ou publicar no GitHub Pages

* **Versão offline em arquivo único (pronta para enviar ao Juca):** abra [dist/jm-atividade-fisica-standalone.html](dist/jm-atividade-fisica-standalone.html) diretamente em qualquer navegador.
* **Regerar a versão standalone após alterações em `src/` ou `assets/`:**
  ```bash
  python3 scripts/build_standalone.py
  ```
* **Rodar a versão modular localmente:**
  ```bash
  python3 -m http.server 8000
  ```
  E acesse `http://localhost:8000`.
* **Publicar link online via GitHub Pages:** em **Settings → Pages** do repositório, selecione **Deploy from a branch** com a branch `main` e pasta `/ (root)` para servir `index.html` diretamente.
