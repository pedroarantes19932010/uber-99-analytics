'use strict';

const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');

const html = process.env.PLANNER_HTML || readFileSync(join(__dirname, '..', 'planejador.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function boot() {
  class Element {
    constructor() {
      this.children = [];
      this.value = '';
      this.validity = {valid: true};
      this.listeners = {};
    }
    get valueAsNumber() { return Number(this.value); }
    addEventListener(type, handler) { this.listeners[type] = handler; }
    replaceChildren() { this.children = []; }
    append(...values) { this.children.push(...values); }
    insertRow() { return this.insertCell(); }
    insertCell() {
      const cell = new Element();
      this.children.push(cell);
      return cell;
    }
  }
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, new Element());
    return elements.get(id);
  };
  for (const [id, value] of Object.entries({gross: 50, distance: 20, fuel: 6.65, efficiency: 38.4375, maintenance: .042786, rest: 7, earliest: 17})) {
    element(id).value = String(value);
  }
  let downloaded;
  const context = vm.createContext({
    document: {getElementById: element, createElement: () => new Element()},
    Blob,
    URL: {createObjectURL: blob => { downloaded = blob; return 'blob:planner-test'; }, revokeObjectURL() {}},
    setTimeout() {},
  });
  const createElement = context.document.createElement;
  context.document.createElement = tag => Object.assign(createElement(tag), {click() {}});
  vm.runInContext(script, context, {filename: 'planejador.html'});
  async function upload(id, data) {
    const input = element(id);
    input.files = [{text: async () => data}];
    await input.listeners.change({target: input});
  }
  return {element, upload, download: async id => { element(id).onclick(); return downloaded.text(); }};
}

test('demonstração abre e gera CSV de comparação', async () => {
  const app = boot();
  assert.match(app.element('status').textContent, /Agenda fictícia/);
  assert.match(app.element('historyStatus').textContent, /fictício/);
  assert.match(await app.download('biExport'), /^inicio,apps_realizados/);
});

test('recusa data de calendário impossível e preserva a agenda anterior', async () => {
  const app = boot();
  await app.upload('file', 'inicio,fim,tipo\n2026-02-30T19:00-03:00,2026-03-03T01:00-03:00,turno');
  assert.match(app.element('status').textContent, /Dados inválidos na linha 2/);
  assert.equal(app.element('week').value, '2026-01-05');
});

test('valida fim do dia, mas aceita data bissexta e fuso explícito', async () => {
  const app = boot();
  await app.upload('file', 'inicio;fim;tipo\n2028-02-29T19:00-03:00;2028-03-01T00:00-03:00;turno');
  assert.match(app.element('status').textContent, /Agenda importada/);
  assert.match(app.element('historyStatus').textContent, /Nenhum histórico/);
  await app.upload('file', 'inicio,fim,tipo\n2028-02-29T24:00-03:00,2028-03-01T01:00-03:00,turno');
  assert.match(app.element('status').textContent, /Dados inválidos/);
});

test('recusa data inválida no vínculo do histórico', async () => {
  const app = boot();
  await app.upload('historyFile', 'inicio,app,horas,km,repasse,turno_planejado\n2026-03-01T19:00-03:00,Uber,2,40,90,2026-02-29T19:00-03:00');
  assert.match(app.element('historyStatus').textContent, /Histórico inválido na linha 2/);
});

test('vincula importações ao início de qualquer turno sobreposto e exporta um único total', async () => {
  const app = boot();
  await app.upload('file', 'inicio,fim,tipo\n2026-01-05T19:00-03:00,2026-01-05T22:00-03:00,turno\n2026-01-05T21:00-03:00,2026-01-05T23:00-03:00,turno');
  await app.upload('historyFile', 'inicio,app,horas,km,repasse,turno_planejado\n2026-01-05T21:00-03:00,Uber,2,40,90,2026-01-06T00:00Z');
  const lines = (await app.download('biExport')).trim().split('\r\n');
  assert.equal(lines.length, 2);
  assert.deepEqual(lines[1].split(',').slice(0, 6), ['2026-01-05T22:00:00.000Z', 'Uber', '4.00', '2.00', '40.00', '90.00']);
});
