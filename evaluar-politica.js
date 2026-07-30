// Evaluador simplificado de políticas de endorsement estilo Fabric
// Modela cómo Fabric valida si las firmas recolectadas satisfacen la política

function evaluar(politica, firmasRecolectadas) {
  const firmas = new Set(firmasRecolectadas);

  function evalNodo(nodo) {
    if (typeof nodo === 'string') {
      return firmas.has(nodo);
    }
    if (nodo.AND) {
      return nodo.AND.every(evalNodo);
    }
    if (nodo.OR) {
      return nodo.OR.some(evalNodo);
    }
    if (nodo.OutOf) {
      const [n, ...miembros] = nodo.OutOf;
      const cumplidas = miembros.filter(evalNodo).length;
      return cumplidas >= n;
    }
    return false;
  }

  return evalNodo(politica);
}

// ============================
// POLÍTICA 1: OutOf(2, Azul, Rojo, Verde)
// ============================
const politicaMorosos = {
  OutOf: [2, 'BancoAzulMSP.member', 'BancoRojoMSP.member', 'BancoVerdeMSP.member']
};

console.log('=== POLÍTICA 1: OutOf(2, Azul, Rojo, Verde) ===\n');

const escenarios = [
  { desc: 'Solo Banco Azul firma',                 firmas: ['BancoAzulMSP.member'] },
  { desc: 'Azul y Rojo firman',                    firmas: ['BancoAzulMSP.member', 'BancoRojoMSP.member'] },
  { desc: 'Los tres bancos firman',                firmas: ['BancoAzulMSP.member', 'BancoRojoMSP.member', 'BancoVerdeMSP.member'] },
  { desc: 'Rojo y Verde firman',                   firmas: ['BancoRojoMSP.member', 'BancoVerdeMSP.member'] },
  { desc: 'Nadie firma',                           firmas: [] },
  { desc: 'Un externo intenta firmar',             firmas: ['BancoAzulMSP.member', 'HackerMSP.member'] }
];

for (const e of escenarios) {
  const resultado = evaluar(politicaMorosos, e.firmas);
  console.log(`${resultado ? 'APROBADA ' : 'RECHAZADA'} | ${e.desc}`);
  console.log(`           firmas: [${e.firmas.join(', ') || 'ninguna'}]\n`);
}

// ============================
// POLÍTICA 2: AND(los tres)
// ============================
console.log('=== POLÍTICA 2: AND(los tres) ===\n');
const politicaEstricta = {
  AND: ['BancoAzulMSP.member', 'BancoRojoMSP.member', 'BancoVerdeMSP.member']
};

for (const e of escenarios.slice(1, 4)) {
  const resultado = evaluar(politicaEstricta, e.firmas);
  console.log(`${resultado ? 'APROBADA ' : 'RECHAZADA'} | ${e.desc}`);
  console.log(`           firmas: [${e.firmas.join(', ') || 'ninguna'}]\n`);
}

// ============================
// POLÍTICA 3: Personalizada (Azul obligatorio + al menos otro banco)
// ============================
console.log('=== POLÍTICA 3: Personalizada — AND(Azul, OR(Rojo, Verde)) ===\n');

const politicaPersonalizada = {
  AND: [
    'BancoAzulMSP.member',
    { OR: ['BancoRojoMSP.member', 'BancoVerdeMSP.member'] }
  ]
};

const escenariosPersonalizados = [
  { desc: 'Solo Azul firma (falta otro banco)',           firmas: ['BancoAzulMSP.member'] },
  { desc: 'Azul y Rojo firman',                           firmas: ['BancoAzulMSP.member', 'BancoRojoMSP.member'] },
  { desc: 'Azul y Verde firman',                          firmas: ['BancoAzulMSP.member', 'BancoVerdeMSP.member'] },
  { desc: 'Los tres bancos firman',                       firmas: ['BancoAzulMSP.member', 'BancoRojoMSP.member', 'BancoVerdeMSP.member'] },
  { desc: 'Rojo y Verde firman (falta Azul)',             firmas: ['BancoRojoMSP.member', 'BancoVerdeMSP.member'] },
  { desc: 'Solo Rojo firma',                              firmas: ['BancoRojoMSP.member'] },
  { desc: 'Nadie firma',                                  firmas: [] },
  { desc: 'Azul + externo (HackerMSP)',                   firmas: ['BancoAzulMSP.member', 'HackerMSP.member'] }
];

for (const e of escenariosPersonalizados) {
  const resultado = evaluar(politicaPersonalizada, e.firmas);
  console.log(`${resultado ? 'APROBADA ' : 'RECHAZADA'} | ${e.desc}`);
  console.log(`           firmas: [${e.firmas.join(', ') || 'ninguna'}]\n`);
}
