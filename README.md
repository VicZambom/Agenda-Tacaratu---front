# Agenda Tacaratu — Front-end

Interface web do sistema de agendamento de saúde pública de Tacaratu (PE), feita com **React**, **Vite**, **TypeScript** e **CSS Modules**.

Este projeto foi organizado para ser simples de ler, fácil de manter e acessível (alinhado à WCAG 2.2 AA, com foco em leitura confortável para baixa visão e suporte ao VLibras).

---

## 1. Pré-requisitos

Antes de começar, instale no seu computador:

- **Node.js (versão LTS):** [nodejs.org](https://nodejs.org/)
- **Git:** [git-scm.com](https://git-scm.com/)
- **VS Code:** [code.visualstudio.com](https://code.visualstudio.com/)
  - Extensões recomendadas no VS Code: **ESLint** e **Prettier - Code formatter**.

---

## 2. Como rodar o projeto localmente

1. Clone o repositório e entre na pasta:

```bash
git clone https://github.com/VicZambom/Agenda-Tacaratu---front.git
cd Agenda-Tacaratu---front
```

2. Instale as dependências e inicie o servidor de desenvolvimento:

```bash
npm install
npm run dev
```

O terminal vai mostrar um link (normalmente `http://localhost:5173`). Abra esse endereço no navegador.

### Outros comandos úteis

- `npm run lint` — verifica erros de código com o ESLint.
- `npm run format` — formata automaticamente os arquivos com o Prettier.
- `npm run format:check` — confere se os arquivos já estão formatados.
- `npm run build` — valida o TypeScript e gera a versão final para produção.

---

## 3. Mapa das pastas (`src/`)

```text
src/
├── assets/                   # Arquivos da marca (brand/logo-clara.svg e logo-escura.svg)
├── components/               # Componentes reutilizáveis e seções da landing page
│   ├── AccessibilityMenu/    # Painel de fonte, alto contraste e daltonismo
│   ├── AuthPromptModal/      # Modal acessível de acesso (e-mail / Gov.br)
│   ├── BrandLogo/            # Logo oficial com troca automática entre fundo claro e escuro
│   ├── Button/               # MODELO oficial de componente com CSS Modules
│   ├── CampaignHero/         # Seção principal da campanha do mês
│   ├── Footer/               # Rodapé institucional
│   ├── Header/               # Cabeçalho responsivo com menu mobile e skip link
│   ├── SchedulingSteps/      # Passo a passo e regra de agendamento
│   └── UnitsSection/         # Busca, filtros e grade de UBS
├── hooks/                    # Hooks reutilizáveis (useAccessibility.ts)
├── pages/                    # Telas da aplicação (ex.: Home/)
├── services/                 # Dados fictícios (mockData.ts) e futuras chamadas de API
├── styles/                   # Design System (tokens.css), global.css e accessibility.css
├── types/                    # Interfaces e tipos compartilhados (saude.ts, acessibilidade.ts)
├── App.tsx                   # Componente raiz que conecta as telas
├── main.tsx                  # Ponto de entrada do React (tokens -> global -> accessibility)
└── vite-env.d.ts             # Tipagem do Vite (reconhece imports de *.module.css)
```

> **Dica para novos componentes:** copie a estrutura de `src/components/Button/` (`Button.tsx` + `Button.module.css`) como modelo.

---

## 4. Design System e acessibilidade

Todas as cores, tipografia (`Lato`), espaçamentos, raios de borda, sombras e tokens de foco ficam centralizados em **`src/styles/tokens.css`** e foram extraídos do documento **`Design System.pdf`**.

Ao trabalhar nas telas:

1. **Nunca coloque cores hexadecimais ou tamanhos soltos** dentro de arquivos `.module.css` — use sempre `var(--...)` de `src/styles/tokens.css`.
2. Se o Design System for atualizado no Figma/PDF, altere os valores apenas em `src/styles/tokens.css` e valide o contraste **WCAG 2.2 AA** (`4,5:1` para texto normal e `3:1` para texto grande e componentes):
   - Use sempre texto grafite (`--color-on-accent`) sobre o amarelo Sol (`--color-accent`), nunca texto branco.
   - Para links pequenos sobre os fundos claros (`areia-50` / `areia-100`), use `--color-primary-text` (`#165FA8`) em vez de `--color-blue-500` (`#1D77D1`).
   - Em alertas/badges verdes sobre `--color-success-bg`, use `--color-success-text-accessible` para garantir contraste acima de `4,5:1`.

### Controles reais de acessibilidade (`src/hooks/` e `src/styles/accessibility.css`)

- `src/hooks/useAccessibility.ts` aplica os atributos `data-font-scale`, `data-contrast` e `data-color-mode` no `<html>` e salva as preferências no `localStorage`.
- `src/styles/accessibility.css` sobrescreve apenas variáveis CSS semânticas (`--color-*`) e o `font-size` percentual no `<html>`.
- **Regras importantes:**
  - **Nunca use CSS `filter`** (`grayscale`, `hue-rotate`, `invert`) no `<html>` ou `<body>`, pois isso quebra elementos `position: fixed` como o botão do **VLibras** e modais.
  - **Nunca dependa só da cor:** diferencie status, filtros ativos e alertas também por texto explícito, ícone e estilo de borda.
  - **Como testar antes do PR:** abra o menu **Acessibilidade** no cabeçalho, teste a página em `125%` e `137,5%` (inclusive no celular `375px`) e alterne entre **Alto contraste claro**, **Alto contraste escuro** e os modos de **Daltonismo** (**Protanopia e deuteranopia**, **Tritanopia** e **Monocromático**) conferindo que nenhum texto corta e não surge rolagem horizontal.

---

## 5. Passo a passo Git (sempre em branch separada)

> **Regra de ouro:** nunca faça `git push` direto na branch `main`. Sempre crie uma branch para a sua tarefa e abra um Pull Request no GitHub.

```bash
# 1. Vá para a main e baixe as últimas atualizações
git checkout main
git pull origin main

# 2. Crie uma branch nova com o nome da sua tarefa
git checkout -b feat/nome-da-tarefa

# 3. Depois de fazer e testar suas alterações, salve no Git
git add .
git commit -m "feat: descrição curta do que foi feito"

# 4. Envie sua branch para o GitHub
git push -u origin feat/nome-da-tarefa
```

Depois disso, abra o repositório no GitHub e clique em **Compare & pull request**. Preencha o template de Pull Request antes de pedir revisão.

---

## 6. Combinados rápidos do projeto

### React

- Um componente por arquivo, sempre começando com letra maiúscula (ex.: `Button.tsx`).
- Use `className` no lugar de `class`.
- Sempre passe uma `key` única ao renderizar listas com `.map()` (ex.: `key={unidade.id}`).
- Use HTML semântico (`header`, `main`, `section`, `footer`, `button`, `a`, `label`) — evite `div` clicável.

### TypeScript (3 regras)

1. **Tipar `props` com `interface`** em todo componente (veja `ButtonProps` em `src/components/Button/Button.tsx`).
2. **Evitar `any`** — se travar em algum tipo, peça ajuda no Pull Request em vez de usar `any`.
3. **Deixar o TypeScript inferir tipos simples** em variáveis locais (ex.: `const total = 3;` não precisa de `: number`).

### CSS Modules (3 regras)

1. Criar `NomeDoComponente.module.css` ao lado do `.tsx` usando classes em `camelCase` (ex.: `.unitCard`).
2. Usar apenas variáveis `var(--...)` definidas em `src/styles/tokens.css`.
3. Evitar cores hexadecimais (como `#1D77D1`) e tamanhos soltos diretamente nos arquivos `.module.css`.

---

## 7. Erros comuns rápidos

- **`npm` não reconhecido no terminal:** o Node.js não foi instalado ou o terminal precisa ser fechado e aberto de novo após a instalação.
- **Porta `5173` ocupada:** feche outro terminal onde o `npm run dev` já esteja rodando, ou use a nova porta que o Vite mostrar (como `5174`).
- **Erro vermelho ao importar `.module.css` no VS Code:** confira se `src/vite-env.d.ts` existe com `/// <reference types="vite/client" />` e reinicie o servidor TypeScript no VS Code (`Ctrl+Shift+P` → _TypeScript: Restart TS Server_).
- **Alteração não aparece no navegador:** confira se você salvou o arquivo (`Ctrl+S`) e se o terminal do `npm run dev` não mostra nenhum erro.
- **Erro de tipo no `npm run build`:** leia a linha e o arquivo indicados no erro; geralmente falta tipar uma prop, um nome foi digitado errado ou uma variável não está sendo usada.
- **Conflito no Pull Request:** rode `git checkout main`, `git pull origin main`, volte para sua branch (`git checkout feat/sua-branch`) e rode `git merge main` para resolver os trechos marcados pelo Git antes de fazer novo commit e push.

## 8. Painel da equipe: autenticação e gestão de usuários

Telas do painel já montadas (dados de exemplo, sem API ainda):

| Endereço                                             | Tela                                              | Requisitos         |
| ---------------------------------------------------- | ------------------------------------------------- | ------------------ |
| `/painel/entrar`                                     | T-13 Login com verificação em duas etapas         | RF-004, RNF-SEG-10 |
| `/painel/recuperar-senha`, `/painel/redefinir-senha` | Recuperar e criar nova senha                      | RF-004             |
| `/painel/usuarios`                                   | T-21 Lista de usuários                            | RF-003             |
| `/painel/usuarios/novo`, `/painel/usuarios/<id>`     | Cadastro, perfil, permissões e segurança da conta | RF-003, RF-063     |
| `/painel/usuarios/perfis`                            | Perfis e permissões padrão                        | RF-063             |

**Contas de demonstração** (só em desenvolvimento). A senha de todas é `Tacaratu@2026!`:
`editora@exemplo.gov.br`, `revisor@exemplo.gov.br`, `gestora@exemplo.gov.br` e
`admin@exemplo.gov.br`. Gestor e administrador pedem um código: use `123456`.

**Como o painel abre:** o `main.tsx` carrega o painel (`src/routes/PainelApp.tsx`)
só quando o endereço começa com `/painel`. Dentro do painel, os links são `<a href>`
comuns e `src/routes/navegacao.ts` troca de tela sem recarregar, usando só a
History API do navegador (sem biblioteca de rotas).

**Onde trocar pela API:** `src/services/*Service.ts`. As funções têm a mesma
assinatura que a API vai ter. Os dados falsos ficam em `src/services/mock/`.

**Dados de demonstração no navegador:** o `localStorage` guarda só dados não
sensíveis (usuários, tentativas de login e sessões), na chave
`agenda-tacaratu:mock-usuarios:v2`. Senhas e links de redefinição ficam apenas
em memória: ao recarregar a página, os links expiram e toda conta com senha
volta a aceitar a senha de demonstração.

> A tela só mostra as regras de segurança: bloqueio após 5 tentativas,
> sessão que expira em 15 minutos, senha forte e separação entre editar,
> revisar e aprovar. **Quem garante essas regras é o servidor.** A sessão
> real deve usar um cookie `HttpOnly` + `Secure` + `SameSite`.

## 9. Diretório de unidades e configurações institucionais

| Tela                              | Endereço                | Requisitos              |
| --------------------------------- | ----------------------- | ----------------------- |
| T-08 Diretório público            | `/unidades`             | RF-035 a RF-041, RF-086 |
| T-20 Gestão do diretório (painel) | `/painel/diretorio`     | RF-035 a RF-039, RF-086 |
| T-24 Configurações institucionais | `/painel/configuracoes` | RF-075, RF-084, RF-040  |

- **Quem pode o quê:** editar unidades exige "Criar e editar" no Diretório
  (perfil Editor); configurações exigem "Gerenciar" em Configurações
  (Administrador). Os outros perfis só visualizam.
- **Dados de implantação (RF-084):** ficam em `src/constants/institucional.ts`.
  Telefone, e-mail e endereço com `(00)` / `exemplo.gov.br` são provisórios:
  a Secretaria confirma os valores oficiais pela tela de Configurações.
- **PDF para uso offline (RF-041):** o botão "Salvar em PDF ou imprimir" usa a
  impressão do navegador ("Salvar como PDF"), sem biblioteca nova. A versão
  impressa esconde menus e filtros.
- **Mapa (RF-037):** não usamos serviço externo de mapas; cada unidade tem
  ponto de referência e rota descritiva.
- **Dados de demonstração:** `localStorage`, chaves
  `agenda-tacaratu:mock-diretorio:v1` e `agenda-tacaratu:mock-configuracoes:v1`
  (só informação pública). Em desenvolvimento, o site público lê o que foi
  salvo no painel; recarregue a página para ver.

## 10. Gestão administrativa da agenda (T-19)

| Tela                              | Endereço                                     | Requisitos                     |
| --------------------------------- | -------------------------------------------- | ------------------------------ |
| T-19 Gestão da agenda (listagem)  | `/painel/agenda`                             | RF-014, RF-016, RF-058         |
| T-19 Cadastro e edição de horário | `/painel/agenda/novo`, `/painel/agenda/<id>` | RF-014, RF-015, RF-016, RF-058 |

- **Quem pode o quê:** cadastrar, editar, reagendar e cancelar lançamentos exige
  "Criar e editar" na Agenda (perfil Editor). Revisor e Aprovador visualizam em
  modo leitura.
- **Unidades e serviços:** a seleção de unidade vem do Diretório (T-20),
  preenchendo automaticamente os serviços da unidade e o endereço inicial.
- **Cancelamento, reagendamento e histórico:** cancelar exige motivo obrigatório
  e bloqueia novas edições; cada alteração fica registrada no histórico interno
  (não exposto na agenda pública `/agenda`).
- **Dados de demonstração:** `localStorage`, chave
  `agenda-tacaratu:mock-agenda:v1` (somente lançamentos de exemplo). Em
  desenvolvimento, `/agenda` reflete o que foi salvo no painel.

## 11. Acompanhamento do pedido de agendamento (T-25)

| Tela                          | Endereço      | Requisitos                          |
| ----------------------------- | ------------- | ----------------------------------- |
| T-25 Acompanhamento do pedido | `/acompanhar` | RF-093, RF-095, RF-096, RNF-LGPD-14 |

- **O que mostra:** protocolo, situação atual (enviado, em análise, confirmado,
  recusado, encaminhado para outro canal, cancelado ou prazo vencido), prazo de
  resposta, data da última atualização, resposta da unidade, justificativa da
  recusa, canal de redirecionamento, andamento e canal oficial da unidade.
- **Proteção dos dados:** o pedido só abre com o protocolo **e** os 4 últimos
  números do telefone. A mesma mensagem aparece para protocolo inexistente e
  dígitos errados; depois de 5 erros a consulta pausa por 5 minutos. Nada vai
  para o endereço da página nem fica salvo no aparelho, o telefone aparece
  mascarado e a tela esconde o pedido após 10 minutos sem uso.
- **API sugerida:** `POST /api/pedidos/consulta` com `{ protocolo, digitos }`
  no corpo (nunca na URL). O servidor também deve limitar as tentativas.
- **Dados de demonstração (só em desenvolvimento, fora do build):** pedidos
  fictícios em `src/dev/pedidos.ts`. Teste com:

| Protocolo         | 4 dígitos | Situação                     |
| ----------------- | --------- | ---------------------------- |
| `TAC-2026-000101` | `1111`    | Em análise                   |
| `TAC-2026-000102` | `2222`    | Confirmado                   |
| `TAC-2026-000103` | `3333`    | Recusado (com justificativa) |
| `TAC-2026-000104` | `4444`    | Encaminhado para outro canal |
| `TAC-2026-000105` | `5555`    | Prazo vencido                |
| `TAC-2026-000106` | `6666`    | Enviado                      |
| `TAC-2026-000107` | `7777`    | Cancelado                    |
