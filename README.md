# Portfólio SESI/SENAI

Projeto desenvolvido para apresentar minha trajetória escolar, atividades, projetos e aprendizados durante o Ensino Médio e o curso técnico em Informática para Internet do SESI/SENAI.

## Tecnologias utilizadas

**Frontend**
- React
- Vite
- JavaScript
- CSS
- Supabase

**Backend**
- Node.js
- Express
- JavaScript
- Supabase

**Testes**
- Vitest
- Supertest
- Testing Library

## Funcionalidades

- Visualização das atividades escolares.
- Organização dos conteúdos por matéria e bimestre.
- Cadastro, edição e exclusão de conteúdos.
- Adição e exclusão de links de projetos.
- Envio, visualização ampliada e exclusão de imagens.
- Sistema de cadastro e autenticação de usuários.
- Integração com banco de dados e armazenamento do Supabase.

## Como executar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/anacavlc/ana_luiza_3-G.git
cd ana_luiza_3-G
```

### 2. Configurar o Supabase

O projeto utiliza um banco de dados Supabase já configurado, com as tabelas, políticas de segurança (RLS) e armazenamento de imagens.

**Backend**

Crie um arquivo `.env` dentro da pasta `backend`:

```env
SUPABASE_URL=https://vfamkkzwduzcdqgyahzo.supabase.co
SUPABASE_ANON_KEY=sb_publishable_sQjbeuY12uoDoyGvvrkgmg_Tvh3xP6a
```

**Frontend**

Crie outro arquivo `.env` dentro da pasta `frontend`:

```env
VITE_SUPABASE_URL=https://vfamkkzwduzcdqgyahzo.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_sQjbeuY12uoDoyGvvrkgmg_Tvh3xP6a
```

### 3. Executar o backend

Abra um terminal na pasta do projeto e execute:

```bash
cd backend
npm install
npm run dev
```

O backend será iniciado em:

http://localhost:3333

### 4. Executar o frontend

Abra outro terminal e execute:

```bash
cd frontend
npm install
npm run dev
```

O frontend será iniciado em:

http://localhost:5173

Acesse o endereço no navegador para utilizar o sistema.

### 5. Cadastro e login

Para acessar as funcionalidades de edição, é necessário criar uma conta e fazer login no sistema.

O cadastro é realizado pela própria tela de acesso da aplicação.

## Executar os testes

### Frontend

Dentro da pasta `frontend`, execute:

```bash
npm test
```

### Backend

Mantenha o backend em execução com `npm run dev`.

Em outro terminal, dentro da pasta `backend`, execute:

```bash
npm test
```

## Banco de dados e armazenamento

O projeto utiliza o Supabase para:
- Banco de dados.
- Autenticação de usuários.
- Armazenamento de imagens.

O banco de dados e as políticas de segurança já estão configurados no projeto Supabase utilizado pela aplicação.

---

**Desenvolvido por Ana Luiza Cavalcante dos Santos.**