# AXISORA | Site institucional (GitHub Pages)

Site estático em três idiomas, publicado em https://axisoratecnologia.com.br. O formulário "Fale conosco" envia os dados para o Web3Forms, que entrega os e-mails na caixa do administrador.

## Estrutura

```
index.html              página em português (raiz do site)
en/index.html           página em inglês  (/en/)
es/index.html           página em espanhol (/es/)
404.html                página de erro
assets/css/style.css    estilos (compartilhado pelas três páginas)
assets/js/main.js       menu, animações, seletor e envio do formulário
assets/img/logo-axisora.png        logomarca (fundo transparente)
assets/img/bandeira-eua.png        bandeira dos EUA (inglês)
assets/img/bandeira-espanha.png    bandeira da Espanha (espanhol)
CNAME                   domínio personalizado do GitHub Pages
.nojekyll               desativa o processamento Jekyll
robots.txt, sitemap.xml SEO (sitemap com os três idiomas)
```

As três páginas têm o mesmo layout. Se você mudar um texto, altere-o nas três páginas (pt, en e es).

---

## Passo 1: configurar o formulário (Web3Forms)

A chave de acesso é pública por design. Ela identifica o formulário e não dá acesso à sua conta.

1. Crie uma conta em https://web3forms.com com o e-mail que deve receber os contatos e confirme o endereço.
2. Crie um formulário e copie a **Access Key**.
3. Substitua `COLE_SUA_ACCESS_KEY_AQUI` pela chave em **três** arquivos: `index.html`, `en/index.html` e `es/index.html`. Use a busca do editor do GitHub (passo 5) para achar a linha `access_key`.

Enquanto a chave não for colada, o botão do formulário fica desativado e aparece uma mensagem de configuração, no idioma da página.

Plano gratuito: 250 envios por mês.

## Passo 2: e-mail institucional no rodapé

Em cada uma das três páginas, troque `contato@seudominio.com.br` pelo e-mail institucional (aparece duas vezes por página: no `href` e no texto).

## Passo 3: publicar pelo navegador

Os arquivos precisam estar na raiz da branch `main`.

1. Entre em https://github.com/katingue/axisora.
2. Clique em **Add file > Upload files**. O endereço direto é `https://github.com/katingue/axisora/upload/main`.
3. Abra no Windows a pasta `C:\Users\leonardo.mendonca\kirobolado\axisora-pages`.
4. Arraste para a área de upload:
   - `index.html`, `404.html`, `README.md`, `robots.txt`, `sitemap.xml`, `.nojekyll` e `CNAME`
   - a pasta `en`
   - a pasta `es`
   - a pasta `assets` inteira
5. Confira na lista que aparecem `en/index.html`, `es/index.html`, `assets/img/logo-axisora.png`, `assets/img/bandeira-eua.png` e `assets/img/bandeira-espanha.png`.
6. Role até o fim, escreva a mensagem `Versões PT, EN e ES do site AXISORA`, deixe marcado **Commit directly to the main branch** e clique em **Commit changes**.
7. Abra a aba **Actions** e espere o fluxo **pages build and deployment** ficar verde (de 1 a 3 minutos).
8. Abra `https://axisoratecnologia.com.br` em uma janela anônima, pressione `Ctrl+F5`, e teste `/en/` e `/es/`.

## Passo 4: remover arquivos antigos (se existirem)

Se o repositório ainda tiver `assets/img/logo-fundo-branco.jpg` ou `assets/img/logo-fundo-preto.jpg` (de versões anteriores), apague-os: entre na pasta `assets/img`, clique no arquivo, use o ícone de lixeira, e faça um commit. Eles não são mais usados.

## Passo 5: editar um arquivo direto no GitHub

1. Abra o arquivo (por exemplo `en/index.html`).
2. Clique no ícone de lápis (**Edit this file**).
3. Use `Ctrl+F` para achar o texto, edite e clique em **Commit changes**.

Depois do commit, o site atualiza em 1 a 3 minutos.

---

## Seletor de idiomas

O cabeçalho tem três botões: PT, EN (bandeira dos EUA) e ES (bandeira da Espanha). Cada botão abre a versão do site naquele idioma, com a URL própria (`/`, `/en/`, `/es/`). A página atual aparece destacada. Para trocar a bandeira ou adicionar outra língua, substitua o arquivo em `assets/img` e copie o bloco `<nav class="idiomas">` para as outras páginas.

## SEO

- Cada idioma tem título, descrição, palavras-chave, Open Graph e dados estruturados (JSON-LD) próprios.
- As páginas se referenciam com `hreflang` (pt-BR, en, es e x-default), para que o Google mostre a versão certa a cada público.
- Sede em Uberlândia, MG, com coordenadas, área de atendimento e serviços.

O que depende de você, fora do código:
1. **Perfil da Empresa no Google** (business.google.com): cadastre a AXISORA com o mesmo nome, a cidade e as categorias de consultoria de TI e segurança. Peça avaliações de clientes.
2. **Google Search Console** (search.google.com/search-console): adicione o domínio, verifique a propriedade e envie `https://axisoratecnologia.com.br/sitemap.xml`.
3. **Bing Webmaster Tools**: mesmo processo.
4. **LinkedIn**: informe o site oficial na página da empresa.

Depois de publicar, teste em https://search.google.com/test/rich-results.

## Segurança aplicada

**No código**
- Nenhum script ou estilo inline. Tudo fica em arquivos próprios.
- Política de segurança do conteúdo (CSP) por meta tag: scripts, estilos e imagens só do próprio domínio; envio do formulário só para `api.web3forms.com`.
- Formulário só com campo de e-mail, validação no navegador e campo armadilha (`botcheck`) contra robôs, além da proteção do próprio Web3Forms.
- Nenhum link abre nova aba, então não há risco de `window.opener`.

**Limitações do GitHub Pages**
- Não é possível definir cabeçalhos HTTP personalizados. Por isso, `frame-ancestors` (proteção contra clickjacking) não funciona via meta tag.
- Solução opcional: colocar a Cloudflare na frente, com uma regra de **Transform Rules > Modify Response Header** que adiciona `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Permissions-Policy` e `Referrer-Policy`. Ative também o WAF e o Bot Fight Mode.

**Conta e repositório**
- Autenticação em dois fatores na conta do GitHub e no Web3Forms.
- Em **Settings > Code security**, ative **Secret scanning** e **Push protection**.
- Não coloque senhas nem chaves privadas no repositório.
