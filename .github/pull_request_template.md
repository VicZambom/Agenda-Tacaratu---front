## O que foi feito?

<!-- Explique em poucas frases qual tarefa ou correção este Pull Request resolve. -->

## Print ou vídeo (se alterou tela)

<!-- Se você mexeu em layout, cores ou componentes visuais, cole aqui um print (computador e celular, se possível) ou um vídeo curto. -->

## Como testar?

<!-- Liste os passos simples para outra pessoa testar sua alteração localmente. -->

1.
2.
3.

## Checklist antes de pedir revisão

- [ ] Testei no navegador sem erros no console
- [ ] `npm run build` (TypeScript + Vite) passou sem erros
- [ ] Não usei `any` no TypeScript
- [ ] Usei CSS Modules com classes em `camelCase` e apenas variáveis `var(--...)` de `src/styles/tokens.css` (sem cores/fontes soltas)
- [ ] Usei HTML semântico (`button`, `a`, `header`, `main`, `label`), adicionei `alt` nas imagens, verifiquei foco por teclado e conferi que o botão do VLibras não cobre nenhum CTA no celular
- [ ] Testei a alteração com fonte aumentada (125%+) e em modo de alto contraste / daltonismo sem cortar texto nem depender apenas de cor
