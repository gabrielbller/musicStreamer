# Publicação no Microsoft Azure

Este documento descreve **por que** e **onde** cada serviço do Microsoft Azure seria utilizado
para hospedar o Music Streamer. A conexão real com a plataforma não faz parte do escopo da
entrega; o objetivo é demonstrar a compreensão dos serviços (Rubrica 4).

## Visão geral da topologia

```
Usuário ──HTTPS──► Azure Static Web Apps / App Service (Angular)
                         │  chamadas REST
                         ▼
                  Azure App Service (ASP.NET Core Web API)
                    │                 │                 │
                    ▼                 ▼                 ▼
            Azure SQL Database   Azure Blob Storage   Key Vault / App Config
            (dados relacionais)  (capas, áudios)      (segredos: JWT, conn string)
```

## 1. Compreender o Microsoft Azure
O Azure é a nuvem da Microsoft com forte integração ao ecossistema .NET. Para esta aplicação,
o modelo **PaaS** (Plataforma como Serviço) é o mais adequado: a startup foca no código e o
Azure cuida de sistema operacional, escalabilidade, balanceamento e patches. Benefícios diretos:
elasticidade (escala conforme a audiência do streaming), alta disponibilidade por SLA, e
pipelines de CI/CD com GitHub Actions/Azure DevOps publicando direto no App Service.

## 2. Serviço de aplicativos web (Azure App Service)
A **Web API ASP.NET Core** é publicada em um **Azure App Service** (plano Linux). Justificativa:
- Publicação nativa de apps .NET (`dotnet publish` + deploy ou contêiner).
- Escalonamento horizontal/vertical, *slots* de implantação (staging → produção sem downtime).
- HTTPS gerenciado, autenticação integrada e variáveis de ambiente para configuração.

O **frontend Angular** pode ir para **Azure Static Web Apps** (ideal para SPA, CDN global e
integração com CI) ou outro App Service servindo os arquivos estáticos do `ng build`.

## 3. Serviço de SQL (Azure SQL Database)
O banco relacional roda no **Azure SQL Database** (PaaS), compatível com o SQL Server usado em
desenvolvimento (LocalDB). Como o EF Core já usa o provider `SqlServer`, **basta trocar a
connection string** — nenhuma alteração de código. Justificativa:
- Mesmo modelo gerado pelas migrações do EF (`dotnet ef database update` aponta para o Azure SQL).
- Backups automáticos, geo-replicação e camada *serverless* para reduzir custo fora de pico.
- Segurança: firewall, Managed Identity e *Always Encrypted*.

## 4. Serviços de armazenamento (Azure Storage / Blob)
Arquivos binários — **capas de álbum (`Album.CoverUrl`) e os arquivos de áudio das músicas** —
não devem ficar no banco relacional. O **Azure Blob Storage** é o serviço indicado:
- Armazenamento barato e altamente escalável de objetos (imagens, áudio).
- Entrega via **Azure CDN** para baixa latência no streaming.
- URLs com **SAS tokens** para acesso temporário e seguro.

O banco guarda apenas a **URL/identificador** do blob, mantendo a tabela enxuta e performática.

## 5. Configuração e segredos (Azure App Configuration + Key Vault)
Segredos como a `SecretKey` do JWT e a connection string saem do `appsettings.json` e passam
para o **Azure Key Vault**, lidos via **Managed Identity** — sem credenciais no código.

## Mapeamento dos itens da Rubrica 4
| Item da rubrica                          | Onde está demonstrado                          |
|------------------------------------------|------------------------------------------------|
| Compreender o Microsoft Azure            | Seções 1 e visão geral da topologia            |
| Serviços de armazenamento de dados       | Seção 4 (Blob Storage para capas/áudios)       |
| Serviço de SQL do Azure                  | Seção 3 (Azure SQL + connection string do EF)  |
| Serviço de aplicativos web do Azure      | Seção 2 (App Service / Static Web Apps)        |
