# Central de modelos

Todos os materiais de RH da Paula Borelli (Contemporânea RH) num lugar só: por empresa, por modelo e com o mapa do que dá para reaproveitar. Cada empresa tem o passo a passo para montar o Portal de RH a partir do portal da ZenFisio.

Endereço: **https://paulaborelli.github.io/central/**

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A central (a página que abre no endereço acima) |
| `dados.json` | Os dados iniciais: empresas, modelos e materiais |
| `apps-script/Code.gs` | O script da planilha do Google que guarda os dados e permite editar |
| `GUIA-PORTAL-RH.md` | O guia completo para montar o Portal de RH de uma nova empresa |

## 1. Publicar no GitHub

1. Crie um repositório público chamado `central` na conta `paulaborelli`.
2. Envie estes arquivos para ele (Add file › Upload files), mantendo a pasta `apps-script`.
3. Em Settings › Pages, escolha a branch `main` e a pasta `/ (root)`. Em um ou dois minutos o endereço fica no ar.

Nesse ponto a central já abre, **em modo leitura**, com os dados do `dados.json`.

## 2. Ligar a planilha (para editar)

1. No Google Drive, crie uma planilha nova chamada **Central de modelos – dados**.
2. Abra **Extensões › Apps Script**, apague o que estiver em `Código.gs` e cole o conteúdo de `apps-script/Code.gs`. Salve.
3. Em **Configurações do projeto** (ícone de engrenagem) › **Propriedades do script**, adicione:
   - Propriedade: `CHAVE`
   - Valor: a senha que você vai usar para editar a central
4. Clique em **Implantar › Nova implantação**, tipo **App da Web**:
   - Executar como: **eu**
   - Quem pode acessar: **Qualquer pessoa**
   - Autorize quando o Google pedir.
5. Copie a URL que termina em `/exec`.
6. No `index.html`, procure `const SCRIPT_URL='';` e cole a URL entre as aspas. Salve no GitHub.
7. Abra a central, clique em **Entrar para editar**, digite a chave e depois clique em **Copiar dados iniciais**. Pronto: a partir daí tudo o que você cadastrar ou marcar fica salvo na planilha.

Se mudar o script depois, use **Implantar › Gerenciar implantações › Editar › Nova versão**, para manter a mesma URL.

## Bom saber

- O endereço do GitHub Pages é público: quem tiver o link vê a lista de empresas e materiais. Só edita quem tiver a chave.
- Os links para documentos no Claude e no Google Drive continuam protegidos: só abre quem tem acesso a eles.
- A chave fica guardada no navegador em que você entrou. Para sair, clique em **Sair da edição**.
