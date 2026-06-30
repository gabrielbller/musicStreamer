# 🎵 Music Streamer

Aplicação de streaming de música (disciplina **Sistemas Web com ASP.NET**). Lista bandas e
álbuns, toca áudio, cria/edita playlists, favorita músicas e bandas, importa músicas, gerencia
assinatura e autoriza transações com notificação.

| Back-end | ORM / Banco | Front-end | Auth |
|---|---|---|---|
| ASP.NET Core Web API (.NET 10) | EF Core 10 · SQL Server | Angular 17 (SPA) | JWT + PBKDF2 |

---

## Arquitetura

Arquitetura limpa em camadas, com dependências apontando para o domínio
(`API → Application → Domain` e `Infrastructure → Application → Domain`).

| Camada | Projeto | Responsabilidade |
|--------|---------|------------------|
| Apresentação | `MusicStreamer.API` + `frontend/` | HTTP, validação, JWT e interface (Angular). |
| Serviços | `MusicStreamer.Application` | Casos de uso, DTOs, orquestração. |
| Negócios | `MusicStreamer.Domain` | Entidades, regras, enums, contratos de repositório. |
| Acesso a dados | `MusicStreamer.Infrastructure` | EF Core, Repository, Unit of Work, migrações, DI. |

---

## Como rodar (primeiro uso)

**Pré-requisitos:** .NET SDK 10, SQL Server (LocalDB no Windows ou Docker), Node.js 18+ e
Angular CLI (`npm i -g @angular/cli`).

A connection string está em `src/MusicStreamer.API/appsettings.json` (Windows/LocalDB) e
`appsettings.Development.json` (macOS/Linux/Docker), ambas já configuradas.

```bash
# 1) Banco (apenas macOS/Linux): sobe o SQL Server em container
docker compose up -d

# 2) API — no 1º run aplica as migrações e popula os dados automaticamente
cd src/MusicStreamer.API && dotnet run        # http://localhost:5080 · Swagger em /swagger

# 3) Frontend (outro terminal)
cd frontend && npm install && npm start         # http://localhost:4200
```

Login demo: `demo@musicstreamer.com` / `Demo@123`.

---

## Migrações (Entity Framework)

No primeiro uso não é preciso fazer nada: a API chama `Database.Migrate()` no startup e cria o
banco. Manualmente (requer `dotnet tool install --global dotnet-ef`):

```bash
# criar nova migração
dotnet ef migrations add Nome --project src/MusicStreamer.Infrastructure --startup-project src/MusicStreamer.API
# aplicar ao banco
dotnet ef database update --project src/MusicStreamer.Infrastructure --startup-project src/MusicStreamer.API
```

---

## Como funciona e onde as músicas ficam

Fluxo: `Angular → Controller → Service → Repository → EF Core → SQL Server`. O login gera um
JWT que o frontend injeta nas chamadas seguintes.

Cada música guarda no banco apenas a **URL** do áudio (`Song.PreviewUrl`); o arquivo é servido
pela API (`UseStaticFiles`):

| Pasta | Conteúdo | `PreviewUrl` |
|-------|----------|--------------|
| `wwwroot/audio/` | Clipes demo (royalty-free) | `/audio/track-N.mp3` |
| `wwwroot/library/` | Músicas reais do seed | `/library/arquivo.mp3` |
| `wwwroot/uploads/` | Uploads do usuário | `/uploads/guid.mp3` |

**Importar** (menu Importar): envie um arquivo de áudio; o artista é criado automaticamente se
ainda não existir (o campo tem autocomplete dos artistas já cadastrados). O salvamento é
abstraído por `IAudioStorage` — em produção, trocável por Azure Blob Storage sem mudar a regra.

---

## Microsoft Azure: onde e por quê

A aplicação foi projetada para publicação em nuvem (a conexão real não faz parte do escopo da
disciplina; esta seção explica **onde** cada serviço entraria e **por quê**).

```
Usuário ──HTTPS──► Azure Static Web Apps / App Service (Angular)
                        │ REST
                        ▼
                 Azure App Service (ASP.NET Core Web API)
                   │              │                  │
                   ▼              ▼                  ▼
          Azure SQL Database  Azure Blob Storage  Key Vault / App Config
          (dados relacionais) (áudios e capas)    (segredos: JWT, conn string)
```

- **Serviço de aplicativos web (App Service).** A Web API é publicada em um **Azure App
  Service** (PaaS): publicação nativa de apps .NET, escalonamento, *slots* de implantação
  (staging→produção sem downtime) e HTTPS gerenciado. O frontend Angular vai para **Azure
  Static Web Apps** (CDN global + CI).
- **Serviço de SQL (Azure SQL Database).** O banco roda no **Azure SQL Database**, compatível
  com o SQL Server usado em dev. Como o EF Core usa o provider `SqlServer`, **basta trocar a
  connection string** — sem alterar código; as mesmas migrações criam o esquema.
- **Serviços de armazenamento (Azure Blob Storage).** Os arquivos de áudio (e capas) não devem
  ficar no banco relacional. O projeto já isola isso na interface **`IAudioStorage`**: em dev,
  `LocalAudioStorage` grava em `wwwroot/uploads`; em produção, uma implementação sobre o **Azure
  Blob Storage** (entregue via Azure CDN, com SAS tokens) substitui a anterior **sem mudar a
  regra de negócio**. O banco continua guardando apenas a URL.
- **Configuração e segredos (Key Vault).** A chave do JWT e a connection string saem do
  `appsettings.json` e passam para o **Azure Key Vault**, lidos via *Managed Identity*.

Mais informações em `docs/AZURE.md`

---

## Referência de endpoints

| Módulo | Método | Rota | Autenticação |
|--------|--------|------|--------------|
| Cadastro | POST | `/api/auth/register` | Pública |
| Login | POST | `/api/auth/login` | Pública |
| Planos | GET | `/api/subscriptions/plans` | Pública |
| Assinar | POST | `/api/subscriptions` | JWT |
| Minha assinatura | GET | `/api/subscriptions/me` | JWT |
| Autorizar transação | POST | `/api/transactions/authorize` | JWT |
| Histórico de transações | GET | `/api/transactions` | JWT |
| Listar bandas | GET | `/api/bands` | Pública |
| Detalhe da banda | GET | `/api/bands/{id}` | Pública |
| Buscar | GET | `/api/search?q=termo` | Pública |
| Favoritos | GET / POST / DELETE | `/api/favorites` | JWT |
| Playlists | GET / POST / PUT | `/api/playlists` | JWT |
| Música na playlist | POST / DELETE | `/api/playlists/{id}/songs` | JWT |
| Importar música | POST | `/api/songs/import` | JWT |

---

## Mapeamento das rubricas

| Rubrica | Onde está demonstrado |
|---------|------------------------|
| 1. Camadas: apresentação | `frontend/` + `API/Controllers/*` |
| 1. Camadas: serviços | `Application/Services/*` |
| 1. Camadas: negócios | `Domain/` (entidades + `Services/TransactionAuthorizationPolicy`) |
| 1. Camadas: acesso a dados | `Infrastructure/` (DbContext, Repositories, UnitOfWork) |
| 2. Cadastro e login | `AuthController` + `AuthService` (JWT) |
| 2. Transação | `TransactionsController` + `TransactionService` + `NotificationService` |
| 2. Busca de música | `SearchController` + `SearchService` (índices) |
| 2. Favoritar música | `FavoritesController` + `FavoriteService` |
| 3. Modelo de acesso com EF | `Data/MusicStreamerDbContext.cs` + `Data/Configurations/*` |
| 3. Migrações criam o banco | `Migrations/*` + `Database.Migrate()` no `Program.cs` |
| 3. Padrão Repository | `Repositories/*` + `Domain/Interfaces/I*Repository` |
| 3. Injeção de dependência | `Infrastructure/DependencyInjection.cs` + `Application/DependencyInjection.cs` |
| 4. Azure (geral / storage / SQL / web app) | Seção *Microsoft Azure* deste README, `docs/AZURE.md` e o PDF de entrega |

---

Autor: **Gabriel Bodenmüller** · Disciplina: **Sistemas Web com ASP.NET**
