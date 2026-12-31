// Grupo de 3 o 4 por zona WiFi: quien crea se enlaza con cada invitado (un par de QR por celular),
// aplica las reglas y manda el estado. Tiene la misma forma que la sala a distancia (grupo-red.js).
export function crearMesaWifi({ anfitrion, id, datos, cupo = 4, avisos }) {
  const gente = new Map(); // invitados, en orden de llegada
  const canales = new Map(); // canal y conexión de cada uno
  let jefe = null, rev = 0, ultimo = null, cerrada = false;
  const mandar = (canal, m) => canal?.readyState === 'open' && canal.send(JSON.stringify(m));
  const estado = g => ultimo && mandar(canales.get(g.id)?.canal, { tipo: 'estado', rev, tu: g.puesto, ...ultimo });
  const nombres = () => {
    if (ultimo) return;
    const lista = [...gente.values()].map(g => g.nombre);
    for (const { canal } of canales.values()) mandar(canal, { tipo: 'gente', nombres: lista });
  };

  function soltar(canal, pc) {
    if (!canal) return;
    canal.onclose = canal.onmessage = null;
    if (pc) pc.onconnectionstatechange = null;
    canal.close();
    pc?.close();
  }

  // Un enlace recién hecho. En quien crea es un invitado nuevo o uno que vuelve.
  function agregar(canal, pc) {
    let quien = null, caido = false;
    const caida = () => {
      if (cerrada || caido) return;
      caido = true;
      if (!anfitrion) return avisos.alCorte?.();
      if (!quien || canales.get(quien)?.canal !== canal) return;
      const g = gente.get(quien);
      canales.delete(quien);
      // Antes de empezar se quita de la sala; jugando, se le guarda el puesto.
      if (!ultimo) { gente.delete(quien); avisos.alGente?.([...gente.values()]); nombres(); }
      else avisos.alCorte?.(g.nombre);
    };
    canal.onclose = caida;
    if (pc) pc.onconnectionstatechange = () => pc.connectionState === 'failed' && caida();
    canal.onmessage = e => {
      const m = JSON.parse(e.data);
      if (!anfitrion) {
        if (m.tipo === 'llena') return avisos.alLlena?.();
        if (m.tipo === 'duelo') return avisos.alDuelo?.(m.d);
        if (m.tipo === 'gente') return avisos.alGente?.(m.nombres);
        if (m.tipo === 'estado' && m.rev > rev) { rev = m.rev; avisos.alEstado(m.estado, m.tu, m.evento); }
        return;
      }
      if (m.tipo === 'aqui') {
        const sabido = gente.get(m.id);
        if (!sabido && (ultimo || gente.size >= cupo - 1)) return mandar(canal, { tipo: 'llena' });
        quien = m.id;
        const viejo = canales.get(quien);
        if (viejo && viejo.canal !== canal) soltar(viejo.canal, viejo.pc);
        canales.set(quien, { canal, pc });
        const g = { id: m.id, nombre: m.nombre, faccion: m.faccion, quitadas: m.quitadas, puesto: sabido?.puesto };
        gente.set(quien, g);
        avisos.alGente?.([...gente.values()]);
        nombres();
        if (m.rev < rev) estado(g);
      }
      if (m.tipo === 'accion' && quien) avisos.alAccion(gente.get(quien).puesto, m.accion);
    };
    if (!anfitrion) {
      soltar(jefe?.canal, jefe?.pc);
      jefe = { canal, pc };
      mandar(canal, { tipo: 'aqui', id, rev, ...datos() });
    }
  }

  return {
    invitado: !anfitrion, wifi: true, agregar,
    gente: () => [...gente.values()],
    // Los que ya estaban jugando y ahora no tienen enlace.
    caidos: () => [...gente.values()].filter(g => !canales.has(g.id)).map(g => g.nombre),
    // Mensaje solo para un puesto (duelos del torneo).
    a(puesto, d) {
      const g = [...gente.values()].find(x => x.puesto === puesto);
      if (g) mandar(canales.get(g.id)?.canal, { tipo: 'duelo', d });
    },
    difundir(p, evento) {
      const { azar, ...copia } = p;
      rev++;
      ultimo = { estado: copia, evento };
      for (const g of gente.values()) estado(g);
    },
    enviar: accion => mandar(jefe?.canal, { tipo: 'accion', accion }),
    cerrar() {
      cerrada = true;
      soltar(jefe?.canal, jefe?.pc);
      for (const { canal, pc } of canales.values()) soltar(canal, pc);
    },
  };
}
