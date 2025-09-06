# Sistema de Biblioteca gRPC

Sistema simples de gerenciamento de biblioteca usando gRPC com Node.js.

## Pré-requisitos

- Node.js
- npm

## Instalação

```bash
npm install
```

## Estrutura do Projeto

```
.
├── proto/
│   └── biblioteca.proto
├── server.js
└── client.js
```

## Como Executar

1. Inicie o servidor:
```bash
node server.js
```

2. Em outro terminal, execute o cliente:
```bash
node client.js
```

## Funcionalidades

- Listar livros disponíveis
- Reservar livro
- Devolver livro
- Listar livros por usuário
