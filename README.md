# Site da Pau Brasil Home Center

Catálogo online: o cliente encontra os produtos, monta uma lista e pede o orçamento pelo WhatsApp. A loja cadastra tudo em `/admin`. O site não tem preços nem venda online.

Siga os passos na ordem. Você não precisa saber programar.

## 1. Instalar

1. Instale o **Node.js** (versão LTS) em <https://nodejs.org>.
2. Abra o terminal **dentro da pasta do projeto**. No Windows: abra a pasta, clique na barra de endereço, digite `cmd` e tecle Enter.
3. Rode:

```bash
npm install
```

O site já abre sem nenhuma chave, com o catálogo vazio. Para ver, rode `npm run dev` e acesse <http://localhost:3000>. Para parar, tecle `Ctrl + C`.

## 2. Criar o projeto no Supabase

O Supabase guarda os produtos, as fotos e o login da administração.

1. Crie uma conta em <https://supabase.com> e clique em **New project**.
2. Dê um nome, crie uma senha para o banco (guarde-a) e escolha a região **South America (São Paulo)**.
3. Espere o projeto ficar pronto.

## 3. Rodar o SQL

1. No menu lateral do Supabase, abra **SQL Editor** e clique em **New query**.
2. Abra o arquivo `supabase/schema.sql` deste projeto, copie **tudo** e cole ali.
3. Clique em **Run**. Deve aparecer "Success".

Isso cria as tabelas, as regras de segurança, o espaço das fotos e as 8 categorias iniciais. Pode rodar de novo sem perder dados.

## 4. Preencher as chaves

1. Faça uma cópia do arquivo `.env.example` e dê à cópia o nome `.env.local`.
2. Preencha:

| Nome no arquivo | O que é | Onde fica no Supabase |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto | botão **Connect**, no topo, ou **Project Settings > Data API** |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | chave pública | **Project Settings > API Keys > Publishable key** |
| `SUPABASE_SECRET_KEY` | chave secreta | **Project Settings > API Keys > Secret keys** |

3. Se o site estiver rodando, pare com `Ctrl + C` e rode `npm run dev` de novo.

> **Nunca** envie a chave secreta para ninguém nem publique o `.env.local`. Se ela vazar, apague-a no painel do Supabase e crie outra.

Se faltar alguma chave, um aviso no terminal diz qual é.

## 5. Desativar cadastros públicos

1. No Supabase, abra **Authentication > Sign In / Providers**.
2. Desligue **Allow new users to sign up** e salve.

## 6. Criar o primeiro administrador

São duas partes: criar o login e dizer que ele é administrador. Só ter login não dá acesso.

1. Abra **Authentication > Users**, clique em **Add user > Create new user**, digite o e-mail e uma senha forte, deixe **Auto Confirm User** marcado e confirme.
2. Abra **SQL Editor > New query**, cole o comando abaixo, **troque o e-mail** e clique em **Run**:

```sql
insert into public.administradores (user_id)
select id from auth.users where email = 'seu-email@exemplo.com'
on conflict do nothing;
```

3. Confira se funcionou. O e-mail precisa aparecer no resultado:

```sql
select u.email from public.administradores a join auth.users u on u.id = a.user_id;
```

Para outros administradores, repita estes passos. Para remover alguém, apague o usuário em **Authentication > Users**.

## 7. Rodar no computador

```bash
npm run dev
```

- Site: <http://localhost:3000>
- Administração: <http://localhost:3000/admin> (não há link no site; guarde nos favoritos)

## 8. Publicar

Escolha **uma** das opções. O código já está no GitHub? Então pule a etapa de envio.

### Opção A: Netlify (gratuita)

1. Crie uma conta em <https://www.netlify.com> entrando com o GitHub e escolha o plano **Free**.
2. Clique em **Add new project > Import an existing project**, escolha **GitHub** e o repositório. As configurações de build já vêm prontas do arquivo `netlify.toml`.
3. Antes de publicar, abra **Environment variables** e adicione as três chaves da tabela do passo 4, com os mesmos nomes.
4. Clique em **Deploy**. O endereço termina em `.netlify.app`; dá para mudar o nome nas configurações do projeto.
5. Domínio próprio: adicione em **Domain management** e crie a variável `NEXT_PUBLIC_SITE_URL` com o endereço completo.

Mudou alguma variável? Em **Deploys**, clique em **Trigger deploy** para valer.

O plano gratuito tem um limite mensal de créditos. Se ele acabar, o site fica fora do ar até o mês seguinte. Cada publicação do código gasta créditos; cadastrar produtos no `/admin` não é uma publicação.

### Opção B: Vercel (paga para uso comercial)

1. Crie uma conta em <https://github.com> e um repositório **privado**. Envie o projeto para ele. O jeito mais fácil é o [GitHub Desktop](https://desktop.github.com): **File > Add local repository**, escolha a pasta e clique em **Publish repository**. O `.env.local` fica de fora automaticamente.
2. Crie uma conta em <https://vercel.com> entrando com o GitHub. Clique em **Add New > Project** e importe o repositório.
3. Antes de publicar, abra **Environment Variables** e adicione as mesmas três chaves do `.env.local`, com os mesmos nomes.
4. Clique em **Deploy**.
5. Domínio próprio: em **Settings > Domains**, adicione o domínio. Depois, em **Settings > Environment Variables**, crie `NEXT_PUBLIC_SITE_URL` com o endereço completo (ex.: `https://www.seudominio.com.br`).

Mudou alguma variável? Vá em **Deployments > ⋯ > Redeploy** para valer.

O plano gratuito da Vercel (Hobby) é só para uso pessoal e não comercial. Para a loja, o plano é o Pro.

### Sobre o Supabase

Projetos gratuitos são pausados após cerca de 1 semana sem uso. Se acontecer, clique em **Restore project** no painel.

## Usar a administração

- **Fotos:** até 10 por produto, em JPG, PNG ou WebP. São reduzidas antes do envio. A primeira é a principal.
- **Ativo:** desmarque para tirar o produto do site sem apagar.
- **Destaque:** o produto aparece também em "Produtos em destaque".
- **Categorias:** só dá para excluir as que não têm produtos.
- O que você salva aparece no site na hora. Se a página já estava aberta, recarregue.

## Mudar dados da loja

Telefone, endereço, horários e pagamentos ficam em `lib/config.js`. As unidades de venda ficam em `lib/opcoes.js`. Se trocar uma logo em `/public`, mantenha o nome do arquivo e rode `npm run logos`.

## Problemas comuns

| O que acontece | O que fazer |
|---|---|
| "Este usuário não é administrador da loja" | Refaça a parte 2 do passo 6 e confira o e-mail |
| "Não foi possível carregar os produtos agora" | Confira as chaves e se o SQL foi executado; veja o erro no terminal |
| "Falta a chave secreta" ao salvar | Preencha `SUPABASE_SECRET_KEY` e reinicie |
| O site publicado está vazio | Confira as variáveis na Netlify ou na Vercel e publique de novo |
| Projeto pausado | No painel do Supabase, clique em **Restore project** |

## Comandos

| Comando | Para que serve |
|---|---|
| `npm run dev` | roda no computador |
| `npm run lint` | procura erros no código |
| `npm run build` e `npm start` | testa a versão de produção |
| `npm run logos` | refaz os recortes das logos, os ícones e a imagem de compartilhamento |

## Organização

```
app/(site)     páginas públicas
app/admin      administração e operações no servidor (acoes.js)
componentes    partes das telas (site e admin)
lib            dados da loja, horários, lista, WhatsApp, validação e Supabase
public         logos e imagens
scripts        preparo das logos
supabase       SQL do banco
```
