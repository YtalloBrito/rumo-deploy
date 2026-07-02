# Rumo — Copiloto financeiro autônomo

Frontend estático + backend serverless que faz proxy seguro para a API da Anthropic.
A chave de API fica **só no servidor** (variável de ambiente) — nunca é exposta no navegador.

## Estrutura

```
rumo-deploy/
├─ index.html        → frontend (React via CDN, sem build step)
├─ api/rumo.js        → backend serverless (Vercel Function) — chama a Anthropic com a chave protegida
├─ package.json
├─ .env.example
└─ .gitignore
```

## Custo

- **Hospedagem: gratuita** no plano Hobby da Vercel (mais que suficiente para um projeto de portfólio).
- **Uso da API da Anthropic: pago por uso**, mas com custo muito baixo — cada chamada do agente é limitada a no máximo 1000 tokens de saída no backend (veja `cappedTokens` em `api/rumo.js`). Gere sua chave e créditos em https://console.anthropic.com

## Deploy em 5 minutos (via GitHub + painel da Vercel)

1. **Crie uma chave de API** em https://console.anthropic.com/settings/keys (guarde o valor, ela só aparece uma vez).
2. **Suba esta pasta para um repositório no GitHub** (crie um repo novo, ex. `rumo-copiloto`, e faça push destes arquivos).
3. Acesse https://vercel.com, entre com sua conta GitHub (gratuito) e clique em **"Add New" → "Project"**.
4. Selecione o repositório `rumo-copiloto`. A Vercel detecta o projeto automaticamente — não precisa mudar nenhuma configuração de build.
5. Antes de clicar em "Deploy", abra **"Environment Variables"** e adicione:
   - `ANTHROPIC_API_KEY` = *sua chave copiada no passo 1*
6. Clique em **Deploy**. Em ~1 minuto você recebe uma URL pública, ex. `https://rumo-copiloto.vercel.app`.

Pronto — o botão "Iniciar análise do mês" e o upload de extrato já funcionam nessa URL, publicamente, sem expor sua chave.

## Alternativa via linha de comando (sem GitHub)

```bash
npm i -g vercel
cd rumo-deploy
vercel                       # segue os prompts (cria o projeto)
vercel env add ANTHROPIC_API_KEY production   # cole a chave quando pedir
vercel --prod                 # publica a versão final
```

## Testar localmente antes de publicar (opcional)

```bash
npm i -g vercel
cp .env.example .env          # edite e cole sua chave real
vercel dev
```
Abre em `http://localhost:3000`.

## Limitações conhecidas deste protótipo (documente no seu portfólio como "próximos passos")

- Upload aceita apenas arquivos de texto (`.csv`, `.txt`, `.ofx`) lidos no navegador — **não lê PDF** ainda (exigiria uma lib de extração de PDF no backend, ex. `pdf-parse`).
- CORS do backend está aberto (`*`) por simplicidade; para produção real, restrinja `Access-Control-Allow-Origin` ao seu domínio.
- Não há rate limiting persistente entre execuções da função serverless — para uso público em maior escala, adicione algo como Vercel Firewall, Upstash Ratelimit, ou exija login.
- O extrato do usuário passa pela IA para leitura/classificação mas não é armazenado em nenhum banco de dados — cada sessão começa do zero.

## Trocando o modelo

Se sua conta não tiver acesso ao modelo configurado em `api/rumo.js` (`claude-sonnet-5`), troque pela string de modelo disponível na sua conta em https://console.anthropic.com
