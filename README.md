# Fórmula Fácil Web

Angular 20.3.35, CLI/build 20.3.42, Material/CDK 20.2.14, TypeScript 5.9.3 e RxJS 7.8.2. Node.js 22.14+ (linha 22), npm e navegador Chromium para Playwright. Aplicação standalone, zoneless, com rotas lazy, Reactive Forms, HttpClient, guards e interceptor Bearer. Inter é empacotada localmente, sem depender de serviço externo de fontes.

## Executar

Nesta pasta:

```powershell
npm ci
npm start
```

Interface em `http://localhost:4200`. Iniciar PostgreSQL 5433 e API 8080 seguindo o [README integrado](../README.md). `proxy.conf.json` encaminha `/api` ao backend real. API/Swagger: `http://localhost:8080/swagger-ui.html`.

Contas fictícias do perfil local: ADMIN `admin@exemplo.com` / `AdminDemo123!`; FARMACEUTICO `farmaceutico@exemplo.com` / `FarmaciaDemo123!`. O cliente consulta sem conta pelo código de acompanhamento. JWT é mantido somente em memória; recarregar exige novo login. Senhas/segredo JWT pertencem à API e nunca ao bundle Angular.

Não há variáveis de ambiente secretas no frontend. `src/environments/environment.ts` define o fuso da farmácia; manter igual a `APP_TIMEZONE` da API. Em outra instalação, alterar esse arquivo e recompilar. As chamadas usam `/api/v1` relativo à origem; em hospedagem configurar reverse proxy e fallback das rotas Angular para `index.html`. `FRONTEND_URL` na API controla CORS. A validação local usa proxy e não depende de desativar CORS.

## Estrutura e telas

- `src/app/core`: autenticação, guards/interceptor, modelos e cliente HTTP.
- `src/app/features`: entrada/login, pedidos, consulta pública, dashboard e usuários.
- `src/app/layouts`: cabeçalho público e estrutura administrativa com menu responsivo.
- `src/app/shared`: marca, código, timeline, compartilhamento, status, diálogos e mensagens.
- `src/styles.scss`: tokens da SPEC-009, tipografia, estados, layout e breakpoints.
- `e2e`: fluxos Chromium com API e PostgreSQL reais.

Rotas públicas `/`, `/login`, `/acompanhar`, `/acompanhar/:codigo`; rotas autenticadas `/admin`, `/admin/pedidos`, `/admin/pedidos/novo`, `/admin/pedidos/:id`; `/admin/usuarios` exige ADMIN. Erros, carregamento, vazio, conflitos e estados terminais têm tratamento explícito. Mobile usa cartões, filtros expansíveis e menu com foco contido/retornado; tabelas permanecem em desktop.

## Testar e gerar build

```powershell
npm test
npm run build
npx playwright install chromium
# Antes do próximo comando: Maven verify concluído e PostgreSQL E2E iniciado
npx playwright test
npx playwright show-report
```

Preparar o banco E2E na raiz com `docker compose --profile test up -d --wait postgres-test`. Playwright sobe a API 8081 e Angular 4201; exige Windows PowerShell e `.env` da raiz com credenciais fictícias padrão. Os servidores de teste são encerrados ao final. `reuseExistingServer: false` evita executar contra uma aplicação diferente. O banco 5434 é separado do local e descartável; os testes criam pedidos com números únicos.

Vitest verifica componentes, guards, interceptor, formulários, estados e chamadas HTTP. Mocks HTTP existem apenas nesses unitários; E2E não substitui serviços. Playwright cobre ADMIN, FARMACEUTICO e sessão anônima, concorrência, irreversibilidade e viewports 375×812, 768×1024 e 1440×900; axe-core verifica regras WCAG A/AA automatizáveis nas telas capturadas. Isso não substitui avaliação completa com leitores de tela.

Build em `dist/formula-facil-web/browser`; relatórios E2E em `playwright-report` e `test-results`. O builder de testes do Angular 20 informa que a integração Vitest é experimental; a versão e o override de Tinypool foram validados pela suíte. O override corrige a vulnerabilidade crítica de Tinypool sem trocar Angular 20. Consultar resultados e limitações da auditoria npm no [relatório final](../docs/relatorio-final.md).
