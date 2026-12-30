# FocusFlow (app-metas)

App desktop para Windows: metas do ano, planejamento da semana e registro do que foi feito.
Funciona offline; os dados ficam em um SQLite local.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run setup` | Instala as dependências |
| `npm run dev` | Abre o app em modo de desenvolvimento |
| `npm test` | Roda os testes |
| `npm run typecheck` / `npm run lint` | Confere tipos / estilo |
| `npm run dist` | Gera o instalador em `release/` |

Requer Node 22.13 ou mais novo.

**Downloads ficam no projeto.** Para instalar um pacote, use
`node scripts/local-env.mjs npm install <pacote>`: o script aponta todos os caches para `.cache/`.

## Dados

- App instalado: `%APPDATA%\app-metas\app-metas.db`
- Desenvolvimento: `%APPDATA%\app-metas-dev\app-metas.db`

Desinstalar o app não apaga os dados. Para uma cópia de segurança, saia do app pela bandeja e copie a pasta.

## Arquitetura

```
View (React) → preload (window.api) → Controller → Service → Repository → DAO → SQLite
```

- `src/shared`: tipos, validação (Zod), contrato da API e cálculo de semanas.
- `src/main/modules/<nome>`: controller (IPC), service (regras), repository (linha → entidade) e DAO (SQL).
- `src/main/container.ts`: monta as dependências.
- `src/main/database/connection.ts`: único arquivo que conhece o driver do SQLite.
- `src/renderer/src/features`: uma pasta por tela.

O módulo `stats` só tem controller e service: ele calcula a partir dos repositories de metas e atividades.

**Atualização das telas:** o TanStack Query faz o papel de Observer. Toda gravação passa por `useAction`,
que invalida o cache e atualiza o que estiver aberto.

**Mudar o banco:** crie um arquivo em `src/main/database/migrations` e acrescente-o ao fim da lista em
`migrator.ts`. Nunca edite uma migration já publicada.
