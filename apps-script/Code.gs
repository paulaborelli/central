/**
 * Central de modelos — Apps Script da planilha de dados.
 *
 * Como usar (detalhes no LEIA-ME.md):
 * 1. Crie uma planilha nova no Google Drive e abra Extensões › Apps Script.
 * 2. Apague o conteúdo do arquivo Código.gs e cole este arquivo inteiro.
 * 3. Em Configurações do projeto › Propriedades do script, crie a propriedade
 *    CHAVE com a senha que você vai usar para editar a central.
 * 4. Implantar › Nova implantação › App da Web
 *    (Executar como: eu · Quem pode acessar: Qualquer pessoa).
 * 5. Copie a URL que termina em /exec e cole em SCRIPT_URL, no index.html.
 *
 * Os dados ficam na aba "dados": uma linha por registro
 * (coleção, id, conteúdo em JSON, data da última alteração).
 */

const ABA = 'dados';
const COLECOES = ['empresas', 'modelos', 'itens', 'progresso'];

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    sh.appendRow(['colecao', 'id', 'json', 'atualizado']);
    sh.setFrozenRows(1);
  }
  return sh;
}

function resposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function chaveOk_(chave) {
  const certa = PropertiesService.getScriptProperties().getProperty('CHAVE');
  return !!certa && String(chave || '') === certa;
}

function linha_(sh, colecao, id) {
  const ultima = sh.getLastRow();
  if (ultima < 2) return 0;
  const v = sh.getRange(2, 1, ultima - 1, 2).getValues();
  for (let i = 0; i < v.length; i++) {
    if (v[i][0] === colecao && String(v[i][1]) === String(id)) return i + 2;
  }
  return 0;
}

function salvar_(sh, colecao, id, dados) {
  if (COLECOES.indexOf(colecao) < 0) throw new Error('coleção inválida: ' + colecao);
  if (!id) throw new Error('registro sem id');
  const o = Object.assign({}, dados);
  delete o.id;
  const linha = [colecao, String(id), JSON.stringify(o), new Date()];
  const i = linha_(sh, colecao, id);
  if (i) sh.getRange(i, 1, 1, 4).setValues([linha]);
  else sh.appendRow(linha);
}

function doGet(e) {
  const acao = (e && e.parameter && e.parameter.acao) || 'listar';
  if (acao === 'ping') return resposta_({ ok: chaveOk_(e.parameter.chave) });

  const sh = aba_();
  const out = { empresas: [], modelos: [], itens: [], progresso: [] };
  const ultima = sh.getLastRow();
  let total = 0;
  if (ultima >= 2) {
    sh.getRange(2, 1, ultima - 1, 3).getValues().forEach(function (r) {
      if (!r[0] || !out[r[0]]) return;
      try {
        const d = JSON.parse(r[2]);
        d.id = String(r[1]);
        out[r[0]].push(d);
        total++;
      } catch (err) { /* linha com JSON inválido: ignora */ }
    });
  }
  out.vazio = total === 0;
  return resposta_(out);
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); }
  catch (err) { return resposta_({ ok: false, erro: 'pedido inválido' }); }
  if (!chaveOk_(b.chave)) return resposta_({ ok: false, erro: 'chave de edição inválida' });

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = aba_();
    if (b.acao === 'salvar') {
      salvar_(sh, b.colecao, b.id, b.dados || {});
    } else if (b.acao === 'excluir') {
      const i = linha_(sh, b.colecao, b.id);
      if (i) sh.deleteRow(i);
    } else if (b.acao === 'importar') {
      COLECOES.forEach(function (c) {
        (b.dados && b.dados[c] || []).forEach(function (d) { salvar_(sh, c, d.id, d); });
      });
    } else {
      return resposta_({ ok: false, erro: 'ação desconhecida' });
    }
    return resposta_({ ok: true });
  } catch (err) {
    return resposta_({ ok: false, erro: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}
