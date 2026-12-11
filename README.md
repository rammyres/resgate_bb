# Resgate BB — Gerador de Formulário de Resgate (Depósito Judicial / Precatório)

#### ***  README.md gerado por IA ***

Ferramenta web que coleta os dados de uma solicitação de resgate de depósito
judicial/precatório e exporta o `formulario.pdf` do Banco do Brasil já
preenchido — incluindo, quando aplicável, a Declaração de Isenção de Imposto
de Renda (modelo IN SRF nº 491/2005) anexada ao final do PDF.

## Funcionalidades

- **Modal de confirmação antes de liberar o preenchimento**: ao abrir a
  página, o usuário precisa confirmar 4 itens (assinatura física/QR-Code do
  alvará, tipo de conta/ID informada, condições da procuração ad judicia
  quando aplicável, e poderes para declaração de isenção de IR em RPV) antes
  de conseguir interagir com o formulário.
- **Wizard web em etapas**, com campos condicionais conforme as escolhas do
  usuário (não mostra o que não se aplica).
- **Quem preenche**: o próprio beneficiário ou um procurador/representante
  legal em nome dele. Há uma pergunta própria e independente — "há um
  representante legal/procurador envolvido nesta solicitação?" — que libera
  os dados do representante mesmo quando quem preenche é o beneficiário
  (por exemplo, para dividir o valor com o procurador).
- **Forma de recebimento**: crédito em conta do beneficiário, crédito em
  conta do representante legal, divisão do valor entre as duas contas
  (usando as opções "Parcial R$/%" já previstas em cada bloco do PDF
  original), ou pagamento em espécie.
- **Crédito em conta do advogado / escritório de advocacia**: nova forma de
  recebimento, com duas perguntas que definem as regras de preenchimento.
  1. *Em que condição o advogado ou o escritório recebe?* (define o bloco do PDF)
     - **Conta indicada pelo beneficiário** → bloco "Crédito para o BENEFICIÁRIO"
       (é o beneficiário quem ordena o crédito).
     - **Advogado como representante legal** → bloco "Crédito para o
       REPRESENTANTE LEGAL" (exige representante identificado).
     - **Advogado/escritório como beneficiário** (ex.: honorários) → bloco
       "Crédito para o BENEFICIÁRIO".
  2. *De quem é a conta?*
     - **Escritório/sociedade de advogados** → pede razão social e CNPJ.
     - **Advogado (pessoa física)** → no caso de conta indicada pelo
       beneficiário, pede nome e CPF do advogado; como representante legal ou
       beneficiário, aproveita os dados já informados.
  - Se o **escritório é o próprio beneficiário** (CNPJ no início do
    formulário), a pergunta 2 não aparece: razão social e CNPJ do beneficiário
    são aproveitados como titular da conta.
  - As demais formas de recebimento permanecem inalteradas.
- **Busca de banco**: campo de busca por código ou nome que preenche
  automaticamente "Banco — Nº" e "Banco — Nome"; um link permite alternar
  para preenchimento manual quando o banco não está na lista.
- **Beneficiário pessoa jurídica (CNPJ) com múltiplos assinantes**: quando o
  CPF/CNPJ informado é detectado como CNPJ, o formulário permite indicar que
  a assinatura exige mais de uma pessoa (ex.: presidente e tesoureiro) — os
  nomes e CPFs de até **2** assinantes são concatenados, em ordem, no campo
  "Representante Legal" do PDF (não há campos próprios no formulário do BB
  para múltiplos assinantes). Para mais de 2 representantes legais, a
  própria tela avisa que o ideal é preencher esse campo manualmente no PDF
  gerado, por limitação de espaço no formulário.
- **Beneficiário menor de idade (pai e mãe)**: para beneficiário pessoa
  física, é possível indicar que o menor será representado pelo pai e pela
  mãe (ambos assinam). Os nomes e CPFs dos dois são concatenados, em ordem
  (pai, mãe), no campo "Representante Legal" do PDF, exatamente como nos
  múltiplos assinantes de PJ. Se apenas um responsável (ou tutor/curador)
  representar o menor, basta usar o representante legal comum.
- **Declaração de Isenção de Imposto de Renda**: se o tipo de depósito for
  Precatório/RPV Federal e o beneficiário se declarar isento de IR, uma
  seção adicional coleta os dados da declaração (endereço, processo, vara,
  município, valor) e a anexa como última página do PDF, com o valor por
  extenso calculado automaticamente. Nome, CPF, local e data são
  reaproveitados dos dados já informados no restante do formulário — não
  são pedidos de novo.
- **Beneficiário analfabeto**: assinatura com duas testemunhas (campos
  preenchidos diretamente no PDF) ou termo de quitação "a rogo" — nesse
  caso o nome/CPF de quem assina são reaproveitados automaticamente para o
  campo impresso sob a assinatura, e o termo pede duas testemunhas próprias
  distintas. Em ambos os casos as testemunhas são opcionais — quem preferir
  pode deixar em branco e assinar à mão no documento impresso.
- **Máscaras de entrada** (formatadas conforme o usuário digita ou cola):
  CPF/CNPJ (detecta automaticamente qual dos dois pelo número de dígitos),
  CPF (campos que só aceitam CPF, limitados a 11 dígitos), número de
  processo no padrão CNJ, valores em R$ (`14.500,26`, preenchidos da direita
  para a esquerda; ao colar, `14.500,26`, `14500.26` e `R$ 14500` são
  interpretados corretamente), percentual (0 a 100, até 2 casas decimais),
  telefone (`0000-0000` / `00000-0000`) e DDD, datas `dd/mm/aaaa`, número do
  alvará `AAAA/SSSSSSSSS`, agência/conta (dígitos, hífen e dígito verificador
  numérico ou `X`) e campos puramente numéricos (conta judicial, código do
  banco, variação da poupança, prefixo da agência). O cursor é preservado
  ao editar no meio do campo.
- **Sem persistência de dados**: nenhuma informação da solicitação (nome,
  CPF, dados bancários, dados de IR) é gravada no servidor. O PDF é montado
  inteiramente em memória a partir do payload recebido e devolvido direto
  na resposta HTTP.

## Estrutura do projeto

```
resgate_bb/
├── app/
│   ├── __init__.py         # app factory
│   ├── routes.py           # rotas Flask (/, /api/gerar-pdf, /healthz)
│   ├── field_map.py        # mapeamento dos campos do AcroForm do formulario.pdf
│   ├── pdf_fill.py         # preenchimento do formulario.pdf
│   ├── declaracao.py       # geração da Declaração de Isenção de IR (reportlab)
│   ├── build_payload.py    # validação + tradução do JSON do wizard -> campos do PDF
│   ├── pdf_assets/formulario.pdf   # PDF original do BB (não editar)
│   ├── templates/          # index.html + macro _macros.html
│   └── static/
│       ├── css/style.css
│       └── js/
│           ├── main.js     # wizard: campos condicionais, máscaras, combobox de bancos, envio
│           └── bancos.js   # lista de bancos (código + nome) para o combobox
├── wsgi.py                 # entrypoint gunicorn
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
└── .dockerignore
```

## Rodando localmente para testes

Sem Docker, direto com Python:

```bash
cd resgate_bb
python3 -m venv venv
./venv/bin/pip install -r requirements.txt
FLASK_APP=wsgi.py ./venv/bin/flask run --host 0.0.0.0 --port 5051
```

Acesse http://localhost:5051

Para conferir rapidamente que tudo está no ar:

```bash
curl http://localhost:5051/healthz
# {"status": "ok"}
```

## Deploy via Docker

O projeto já inclui `Dockerfile` e `docker-compose.yml` prontos: imagem
baseada em `python:3.12-slim`, roda como usuário não-root, expõe um
healthcheck na própria rota `/healthz`, e o `docker-compose.yml` publica a
porta **apenas em `127.0.0.1:5051`** — a ideia é sempre ficar atrás de um
reverse proxy (Nginx/Caddy) com HTTPS na frente, já que o formulário trata
CPF, dados bancários e dados de IR.

### 1. Gerar a `SECRET_KEY`

```bash
python3 -c "import secrets; print(secrets.token_hex(32))"
```

### 2. Criar o arquivo `.env` (não é versionado)

Na raiz do projeto:

```bash
echo "SECRET_KEY=<chave gerada no passo anterior>" > .env
```

> Confirme que `.env` está no `.gitignore` antes de commitar qualquer coisa
> — hoje ele **não** está listado lá, então vale adicionar essa linha para
> não correr o risco de a chave real ir parar no histórico do Git.

### 3. Subir o container

```bash
docker compose up -d --build
```

### 4. Conferir

```bash
docker compose ps
docker compose logs -f resgate-bb
curl http://127.0.0.1:5051/healthz
```

### 5. Reverse proxy (Nginx + HTTPS)

Exemplo de configuração apontando para o container:

```nginx
server {
    listen 80;
    server_name resgate.seudominio.com.br;
    location / {
        proxy_pass http://127.0.0.1:5051;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo certbot --nginx -d resgate.seudominio.com.br
```

### Atualizando para uma nova versão

```bash
./deploy/update.sh
```

Faz `git pull` + `docker compose down` + `docker compose up -d --build` (o
código vai embutido na imagem, então o rebuild é necessário a cada
atualização). Equivalente manual, se preferir rodar passo a passo:

```bash
git pull
docker compose down
docker compose up -d --build
```

### Parar / remover

```bash
docker compose down
```
