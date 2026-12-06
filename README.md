# DSM Conecta

[![CI](https://github.com/DSM-conecta/DSM-Conecta/actions/workflows/ci.yml/badge.svg)](https://github.com/DSM-conecta/DSM-Conecta/actions/workflows/ci.yml)

Plataforma de divulgação do curso de **Desenvolvimento de Software Multiplataforma (DSM)** da **Fatec Zona Sul – Dom Paulo Evaristo Arns**, desenvolvida por estudantes do próprio curso.

O DSM Conecta apresenta o curso a quem quer ingressar, recebe dúvidas e opiniões dos visitantes e oferece à equipe um painel administrativo com **telemetria em tempo real** do uso do site.

> Para aprender a usar a plataforma, consulte o **Manual do Usuário** em [`Manual_do_Usuario_DSM_CONECTA.pdf`](Manual_do_Usuario_DSM_CONECTA.pdf).

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como executar](#como-executar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Aplicativo mobile](#aplicativo-mobile)
- [API REST](#api-rest)
- [Testes e qualidade](#testes-e-qualidade)
- [Equipe](#equipe)

## Funcionalidades

### Site público

- **Tela inicial** com a apresentação do curso.
- **Grade curricular** com as disciplinas e os cursos preparatórios para o vestibular, mais uma pesquisa de opinião sobre a grade.
- **Sobre nós**, com a equipe do projeto.
- **Formulário** para dúvidas e interesse no curso.
- **Contato** com endereço, telefone e site oficial da Fatec Zona Sul.

### Painel administrativo (`/admin`)

- Login por e-mail e senha, com sessão de 8 horas.
- **Visão geral**: total de acessos, páginas visitadas, mensagens recebidas e gráfico de acessos por página.
- **Grade curricular**: edição das disciplinas, com histórico das últimas publicações.
- **Respostas do formulário**: lista das mensagens enviadas pelos visitantes.
- **Tempo real**: contadores, gráfico e mensagens se atualizam sozinhos, com indicador do estado da conexão MQTT.

### Telemetria

- Cada visita às páginas públicas gera um registro anônimo (página, plataforma, data e hora).
- O backend também assina mensagens MQTT em `dsm/#` e grava tudo no MongoDB.
- Um motor estatístico calcula média móvel e desvio para detectar anomalias nas leituras.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Node.js, Express, Mongoose |
| Banco de dados | MongoDB |
| Mensageria | MQTT (Eclipse Mosquitto) |
| Tempo real | Server-Sent Events (SSE) |
| Frontend web | React, React Router, Vite |
| App mobile | Expo, React Native |
| Documentação da API | OpenAPI / Swagger UI |
| Testes e qualidade | Jest, ESLint, GitHub Actions |
| Infraestrutura de apoio | Docker Compose |

## Arquitetura

```text
site/app ──MQTT──► Mosquitto ──► backend (subscriber dsm/#) ──► MongoDB
site ──HTTP POST /api/telemetria──────────────┘                    │
                                                                   ▼
                              painel administrativo ◄── SSE ◄── barramento de eventos
```

O backend em Express serve a API (`/api`), a documentação (`/api/docs`) e o frontend compilado (`frontend/dist`).

## Estrutura do projeto

```text
DSM-Conecta/
├── .github/workflows/ci.yml   # Integração contínua (lint + testes)
├── backend/
│   ├── index.js               # Ponto de entrada do servidor
│   ├── scripts/               # Criação de admin e teste de carga
│   ├── src/
│   │   ├── app.js             # Montagem do app Express
│   │   ├── config/            # Banco, MQTT e servidor
│   │   ├── controllers/       # Regras de cada rota
│   │   ├── docs/openapi.js    # Especificação da API
│   │   ├── middleware/        # Autenticação de administrador
│   │   ├── models/            # Modelos do MongoDB
│   │   ├── mqtt/              # Publisher e subscriber de telemetria
│   │   ├── realtime/          # Barramento de eventos e SSE
│   │   ├── routes/            # Rotas da API
│   │   ├── services/          # Métricas, painel e motor estatístico
│   │   └── validators/        # Validação das pesquisas
│   └── tests/                 # Testes de API e validadores
├── frontend/
│   ├── src/main.jsx           # Aplicação React (site e painel)
│   ├── DSM-conecta/           # Aplicativo mobile (Expo)
│   └── vite.config.js
├── docker-compose.yml         # MongoDB + Mosquitto
├── mosquitto.conf
└── README.md
```

## Como executar

### Pré-requisitos

- Node.js 20 ou superior e npm
- Git
- MongoDB e um broker MQTT (ou Docker, para subir os dois com um comando)

### 1. Clonar o repositório

```bash
git clone https://github.com/DSM-conecta/DSM-Conecta.git
cd DSM-Conecta
```

### 2. Subir MongoDB e Mosquitto com Docker (opcional)

Crie o arquivo de senhas do Mosquitto (uma única vez; ele não vai para o Git):

```bash
docker run --rm -v "$PWD":/work eclipse-mosquitto:2.0 \
  mosquitto_passwd -c -b /work/mosquitto_passwords.txt dsm-mosquitto SUA_SENHA
```

Depois suba os serviços:

```bash
docker compose up -d
```

Use o mesmo usuário e senha em `MQTT_USER` e `MQTT_PASSWORD` do arquivo `.env`.

### 3. Configurar e iniciar o backend

```bash
cd backend
npm install
cp .env.example .env   # edite o .env com os seus valores
npm start
```

### 4. Gerar o frontend

Em outro terminal, na raiz do projeto:

```bash
cd frontend
npm install
npm run build
```

Reinicie o backend para que ele sirva os arquivos compilados.

### 5. Acessar

| O quê | Endereço |
|---|---|
| Site | http://localhost:5000/ |
| Painel administrativo | http://localhost:5000/admin |
| Documentação da API | http://localhost:5000/api/docs |
| Estado do sistema | http://localhost:5000/api/saude |

Ao iniciar, o terminal exibe um **QR Code** com o endereço do site na rede local, útil para abrir a plataforma no celular.

### Conta de administrador

Ao iniciar, o backend cria ou atualiza a conta principal do painel com `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Para criar outras contas:

```bash
cd backend
npm run admin:create
```

O comando pede nome, e-mail e senha no terminal.

> ⚠️ **Segurança:** se `ADMIN_EMAIL` e `ADMIN_PASSWORD` não forem definidos, o sistema usa valores padrão de desenvolvimento. **Sempre defina credenciais próprias antes de publicar a aplicação.**

### Desenvolvimento do frontend

Para trabalhar na interface com recarregamento automático:

```bash
cd frontend
npm run dev
```

A interface abre em `http://localhost:5173` e encaminha as chamadas `/api` para o backend em `http://localhost:5000`.

### Testando o canal MQTT

Com o servidor em execução, publique uma mensagem de telemetria de exemplo:

```bash
cd backend
node src/mqtt/telemetriaPublisher.js
```

## Variáveis de ambiente

As configurações ficam em `backend/.env` (modelo em `backend/.env.example`).

| Variável | Descrição | Exemplo |
|---|---|---|
| `PORT` | Porta do servidor | `5000` |
| `MONGODB_URI` | Endereço do MongoDB | `mongodb://localhost:27017/dsmconecta` |
| `ADMIN_TOKEN_SECRET` | Segredo que assina as sessões de administrador. Use um valor longo, aleatório e fixo | `troque-por-um-valor-longo-e-aleatorio` |
| `ADMIN_EMAIL` | E-mail da conta principal do painel | `admin@exemplo.com` |
| `ADMIN_PASSWORD` | Senha da conta principal do painel | defina uma senha forte |
| `MQTT_BROKER` | Endereço do broker MQTT | `localhost` |
| `MQTT_PORT` | Porta do broker | `1883` |
| `MQTT_USER` | Usuário do broker | `dsm-mosquitto` |
| `MQTT_PASSWORD` | Senha do broker | definida no `mosquitto_passwords.txt` |
| `MQTT_TOPICO` | Tópicos assinados pelo backend | `dsm/#` |
| `MQTT_HABILITADO` | Use `false` para rodar sem broker | `true` |

Se `ADMIN_TOKEN_SECRET` ficar vazio, um segredo aleatório é gerado a cada início e todos os administradores precisam entrar de novo após reiniciar o servidor.

O arquivo `.env` contém senhas e **não deve ser enviado ao repositório** (já está no `.gitignore`).

## Aplicativo mobile

O app em `frontend/DSM-conecta` apresenta o curso no celular, com a mesma navegação do site (Tela inicial, Grade curricular, Sobre nós, Formulário e Contato).

```bash
cd frontend/DSM-conecta
npm install
npm start
```

Abra o projeto pelo Expo no celular ou em um emulador Android/iOS.

## API REST

A documentação interativa (Swagger UI) fica em `/api/docs` e a especificação OpenAPI em `/api/openapi.json`. Todas as rotas usam o prefixo `/api`.

**Autenticação:** `POST /api/administradores/login` devolve um token, válido por 8 horas, que deve ser enviado em `Authorization: Bearer <token>`. No Swagger UI, use o botão **Authorize**.

| Grupo | Endpoints principais | Acesso |
|---|---|---|
| Conteúdo | `GET /painel/grade-atual`, `GET/POST/PUT/DELETE /painel`, `POST/GET /formularios` | leitura da grade e envio de mensagem são públicos; o restante exige token |
| Métricas | `GET /metricas/resumo`, `GET /metricas/acessos` | token |
| Tempo real | `GET /tempo-real/eventos` (SSE), `GET /tempo-real/status` | token |
| Telemetria | `POST /telemetria` | envio público; leitura e alteração exigem token |
| Pesquisas | `POST /fg`, `POST /fgc` | envio público; leitura e alteração exigem token |
| Administradores | `/administradores` | token (o login é público) |
| Sistema | `GET /saude` | público |

Ao criar uma rota nova, documente-a em `backend/src/docs/openapi.js`. O teste `tests/api/docs.test.js` confere se tudo o que está documentado existe e se as rotas protegidas realmente recusam quem não tem token.

## Testes e qualidade

Dentro de `backend/`:

```bash
npm test       # testes com Jest
npm run lint   # análise estática com ESLint
```

O workflow de CI (`.github/workflows/ci.yml`) roda a análise estática e os testes com Node.js 20 a cada push nas branches `main` e `pre-desenvolvimento` e em pull requests para a `main`.

Há também um script de teste de carga que insere registros fictícios de telemetria em lote:

```bash
node scripts/loadTest.js
```

## Equipe

- Daniela Pereira Bosco
- Emanuelly Araújo de Jesus
- Lucas Rossi de Oliveira
- Vitória Alejandra Bandeira dos Santos
- Welber Eugenio dos Santos Junior

Projeto acadêmico do curso de Desenvolvimento de Software Multiplataforma da Fatec Zona Sul.

## Repositório

https://github.com/DSM-conecta/DSM-Conecta
