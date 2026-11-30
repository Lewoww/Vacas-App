# Vaquinha app

Trabalho de DSW2 - Leonardo Shoji Ishiy - 823830

App para o produtor rural acompanhar o rebanho: resumo, lista de animais e cadastro de nascimentos.

## Telas

- `index.html` - login
- `dashboard.html` - resumo do rebanho
- `lista.html` - lista de animais com busca e filtro
- `cadastro.html` - cadastro de nascimento

## Como rodar

```sh
npm install
npm run tailwind-watch
```

Depois abra o `index.html` no navegador (ou use o Live Server do VSCode).

## Responsividade (Tailwind CSS)

Mobile-first: a classe sem prefixo vale para a menor tela; cada prefixo vale "daquele tamanho para cima".

| Prefixo | A partir de | Aparelho | O que muda |
|---|---|---|---|
| (nenhum) | 0px | Dobrável fechado (~280px) | Tudo em 1 coluna, gráfico em cima da legenda |
| `xs:` (criado no `@theme`) | 352px | Celular comum | Gráfico ao lado da legenda, números maiores |
| `sm:` | 640px | Dobrável aberto | Login e cadastro em cartão, 4 contadores, lista em 2 colunas |
| `md:` | 768px | Tablet em pé | Cartões do resumo lado a lado |
| `lg:` | 1024px | Tablet deitado / desktop | Menu vira barra lateral, login em duas colunas |
| `xl:` | 1280px | Desktop grande | Lista em 3 colunas |
