# Vaquinha app

Trabalho 2 de Desenvolvimento de Software para Web 2 (UFSCar).

Aplicação responsiva em React para acompanhar o rebanho de uma fazenda. A interface mantém o conceito visual do primeiro trabalho e agora tem navegação e telas funcionais para resumo, consulta de animais e cadastro de nascimentos.

## Requisitos implementados

- **R1, R2 e R3:** identidade visual consistente e interface responsiva para celular, tablet e desktop.
- **R4:** telas de resumo, rebanho e cadastro; busca por ID, filtro por sexo e cadastro de nascimento funcionam.
- **R5:** consulta de clima atual pela API pública Open-Meteo, com estados de carregamento e erro.
- **R6:** API de geolocalização do navegador para consultar o clima na localização do usuário. A permissão é solicitada apenas quando a pessoa seleciona “Usar minha localização”.
- Os animais criados ficam salvos no `localStorage` do navegador.

O clima inicial é consultado para São Carlos, SP. A localização do usuário requer conexão HTTPS (ou `localhost`) e autorização do navegador. Os dados de animais são locais e simulam o back-end nesta etapa.

## Como executar

Requer Node.js 18 ou superior.

```sh
npm install
npm run dev
```

Abra o endereço local informado pelo Vite. Para gerar a versão de produção:

```sh
npm run build
npm run preview
```

## Estrutura

- `src/App.jsx` — telas, navegação, estado, persistência e integrações de rede.
- `src/styles.css` — identidade visual e regras responsivas.
- `src/main.jsx` — inicialização do React.
- `index.html` — documento de entrada do Vite.
