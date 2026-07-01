# Gestão de Pessoas

Aplicação frontend feita com React, TypeScript, Vite e Tailwind CSS.

O projeto possui:

- tela de login;
- controle de sessão com `sessionStorage`;
- redirecionamento por grupo do usuário;
- página simples para usuário do grupo `/geral`;
- área administrativa para usuário do grupo `/admin`;
- cadastro de pessoas com `nome` e `morada`;
- listagem de pessoas.

## Requisitos

Antes de instalar, confirme que tens:

- Node.js instalado;
- npm instalado;
- API backend rodando.

Para verificar:

```bash
node -v
npm -v
```

## Instalação

Na raiz do projeto, instala as dependências:

```bash
npm install
```

## Configuração da API

A URL da API fica em:

```ts
src/services/api.ts
```

Valor atual:

```ts
const API_URL = 'http://localhost:3000';
```

Se a tua API estiver em outra porta, por exemplo `http://localhost:5000`, altera essa linha.

## Endpoints Esperados

O frontend usa estes endpoints:

```txt
POST /login
GET /pessoas
POST /pessoas
```

### Login

O login envia:

```json
{
  "username": "root",
  "password": "senha"
}
```

A resposta esperada da API é:

```json
{
  "response": {
    "statusCode": 200,
    "message": "Success"
  },
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "userInfo": {
      "name": "root root",
      "groups": ["/admin"]
    },
    "groups": ["/admin"]
  }
}
```

## Permissões

A aplicação usa o campo `groups` para decidir o que mostrar:

- `/admin`: acessa cadastro e listagem de pessoas;
- `/geral`: acessa uma página simples com o texto `user geral`.

A sessão só é encerrada ao clicar no botão `Sair`.

## Rodar em Desenvolvimento

Para iniciar o servidor local:

```bash
npm run dev
```

Depois abre no navegador:

```txt
http://localhost:5173/
```

## Gerar Build

Para compilar o projeto:

```bash
npm run build
```

Os arquivos finais serão gerados na pasta:

```txt
dist
```

## Pré-visualizar Build

Depois do build, podes pré-visualizar com:

```bash
npm run preview
```

## Estrutura Principal

```txt
src/
  main.tsx          Tela e lógica principal da aplicação
  styles.css        Estilos globais e classes Tailwind
  services/
    api.ts          Services de autenticação e pessoas
```

## Comandos Úteis

```bash
npm install
npm run dev
npm run build
npm run preview
```
