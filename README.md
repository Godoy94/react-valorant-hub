# Valorant Hub

Guia tático de **Valorant** em português com agentes, habilidades, armas, mapas competitivos e um montador de composição de equipe salvo no navegador. Os dados vêm da [Valorant API](https://valorant-api.com) pública, sem chave.

![Captura de tela do Valorant Hub](docs/screenshot.png)

## Funcionalidades

- **Agentes**: grade com os 30 agentes jogáveis, busca por nome (sem diferenciar acentos), filtro por função (Duelista, Iniciador, Controlador, Sentinela) e modal de detalhes com descrição e todas as habilidades (C, Q, E, Suprema e Passiva).
- **Armas**: preço em créditos, cadência, pente, recarga, penetração e tabela de dano por distância; filtro por categoria, ordenação por preço, nome ou dano na cabeça e comparação de até 3 armas lado a lado.
- **Mapas**: mapas competitivos com imagem, pontos de spike (A/B ou A/B/C) e coordenadas; busca e filtro por pontos.
- **Composição**: montador de equipe com até 5 agentes, análise de equilíbrio (nota de 0 a 100, funções presentes/ausentes e dicas táticas), cópia do resumo e persistência no `localStorage`.
- Estados de carregamento (skeletons), erro com **Tentar novamente** e estado vazio com limpeza de filtros.
- Layout responsivo, navegação por teclado no modal (Esc fecha) e textos acessíveis.

## Stack

- React 19.3.1 + React DOM 19.3.1
- TypeScript 6.0.3
- Vite 8
- Vitest + Testing Library (fetch mockado, sem rede nos testes)
- ESLint 10
- GitHub Actions (Node 22)

## Estrutura de pastas

```
src/
├── components/     # AgentsView, AgentCard, AgentDetail, WeaponsView, MapsView, CompositionView, StatusViews
├── hooks/          # useAsyncData, useLocalStorage
├── services/       # valorantApi (fetch + normalização)
├── utils/          # composition (regras da equipe), text, roles, weapons
├── types/          # tipos do domínio
├── test/           # setup e fixtures
├── App.tsx
└── main.tsx
```

## Como rodar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm test         # testes unitários e de componentes
npm run lint     # ESLint
npm run build    # build de produção
npm run preview  # pré-visualiza o build
```

## API

- `GET https://valorant-api.com/v1/agents?language=pt-BR&isPlayableCharacter=true`
- `GET https://valorant-api.com/v1/weapons?language=pt-BR`
- `GET https://valorant-api.com/v1/maps?language=pt-BR`

Valorant é marca registrada da Riot Games. Este projeto não é afiliado à Riot Games.
