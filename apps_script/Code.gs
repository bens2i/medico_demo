/**
 * apps_script/Code.gs — Web App Google Apps Script para Demo Jornada do Paciente
 * Abas: Tokens | Triagens
 * Esqueleto inicial — implementação completa na etapa seguinte.
 */

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, error: "not_implemented" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, error: "not_implemented" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function cleanupOldRecords() {
  // Implementação na etapa seguinte
}
