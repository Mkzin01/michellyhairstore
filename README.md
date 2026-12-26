# Loja Michelly Hair

Loja de produtos Truss com levantamento no salão. A cliente envia o pedido por
WhatsApp e a Michelly gere produtos, stock e pedidos em `/gestao`.

Next.js (App Router), TypeScript, Tailwind CSS e Supabase, alojada na Cloudflare
Workers com o adaptador OpenNext.

## Publicar pela primeira vez

### 1. Supabase

1. Cria um projeto em supabase.com, numa região da União Europeia.
2. Aplica as migrações, por uma destas vias:
   - no terminal: `npx supabase@3 login`, `npx supabase@3 link` e `npx supabase@3 db push`;
   - no site: em **SQL Editor**, corre cada ficheiro de `supabase/migrations`, por ordem de nome.
3. Em **Authentication**:
   - desliga os registos de novos utilizadores;
   - põe o mínimo da palavra-passe em 10 caracteres;
   - em **URL Configuration**, põe o endereço da loja em *Site URL*;
   - liga um serviço de email (SMTP). O incluído é muito limitado e só serve para testes;
   - no modelo de email **Reset password**, cola o conteúdo de
     `supabase/templates/recuperar.html`. Sem isto, a recuperação não funciona.
4. Cria a conta da Michelly em **Authentication > Users > Add user**, com o email confirmado.
5. Dá-lhe acesso à gestão no **SQL Editor**:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'EMAIL_DA_MICHELLY';
   ```

   Para retirar o acesso, apaga essa linha de `admins`.

### 2. Cloudflare

1. No painel, em **Storage & databases**, cria:
   - um espaço **KV**, por exemplo `loja-cache`;
   - uma base de dados **D1** chamada `loja-cache`.
2. Os ids em `wrangler.jsonc` são os da conta do salão. Noutra conta, troca-os
   pelos novos. Não são segredos.
3. Em **Workers & Pages**, cria um Worker a partir deste repositório, com o nome
   `michelly-hair-loja` (tem de ser igual ao de `wrangler.jsonc`):
   - branch de produção: `main`;
   - comando de compilação: `npm run cf:build`;
   - comando de publicação: `npm run cf:deploy`.
4. Em **Build variables and secrets**, cria as três variáveis de `.env.example`.
   `NEXT_PUBLIC_SITE_URL` é obrigatória: é o endereço público da loja. A chave
   `secret`/`service_role` não é usada: não a coloques aqui.
5. Publica. Cada alteração no `main` volta a publicar sozinha.

O plano gratuito limita o processamento a 10 ms por visita. Se aparecer o erro
1102 (sobretudo na gestão), é preciso o plano pago dos Workers.

Também funciona no Netlify, com o `netlify.toml` incluído.

### 3. Antes de divulgar

- Preenche morada, horário e dados legais em `src/lib/salao.ts`.
- Revê o texto de `/privacidade`.
- Faz um pedido real num iPhone e num Android, também a partir do Instagram.

## Desenvolver

Precisas de Node 22 e Docker.

```bash
npm install
npx supabase@3 start
cp .env.example .env.local
npm run dev
```

Em `.env.local`, usa o endereço e a chave *publishable* que o `supabase start`
mostra. Os emails locais aparecem em http://127.0.0.1:54324.

| Comando | O que faz |
| --- | --- |
| `npm run lint` / `npm run typecheck` | Verifica o código |
| `npm test` | Testes. Os da base de dados pedem as variáveis `TESTE_SUPABASE_*` (ver `tests/base-de-dados.test.ts`) |
| `npm run build` | Compila. Precisa de acesso ao Supabase |
| `npm run cf:build` e `npm run cf:preview` | Compila e corre a loja no simulador da Cloudflare |

Alterações à base de dados são sempre um ficheiro novo em `supabase/migrations`.

## Regras importantes

- **Stock:** só muda pelas funções SQL `ajustar_stock`, `definir_stock` e
  `mudar_estado_pedido`. Nem um admin pode escrever na coluna diretamente.
- **Estados:** por confirmar → reservado (desconta) → levantado. Cancelar um
  reservado ou levantado devolve ao stock. Um cancelado não reabre.
- **Pedidos públicos:** entram por `criar_pedido`, que usa os preços da base de
  dados. Limites: 30 produtos por pedido, 10 unidades de cada, 8 pedidos por 10
  minutos da mesma origem e 100 por hora no total.
- **Avaliações:** cada produto pode ter uma nota de 1 a 5, escolhida na gestão a partir da
  opinião real das clientes. A página do produto diz que a nota é dada pelo salão.
- **Preços:** `numeric` na base de dados e cêntimos inteiros no código.
- **Atualização da loja:** é imediata quando a mudança é feita na gestão. Se mexeres
  diretamente no Supabase, pode demorar até uma hora.
- **Acesso:** verificado na página ou ação e outra vez pelo RLS, a partir da tabela `admins`.
