import { useState, useEffect, useRef } from 'react'

const DEMO_MODE = true

// Etapas exactas del pliego del cliente
const ETAPAS = [
  { id: 'escalado', label: 'Escalado', desc: 'Patrón ajustado a tallas' },
  { id: 'impresion', label: 'Impresión', desc: 'Estampado sobre tela' },
  { id: 'calandra', label: 'Calandra', desc: 'Fijado por calor y presión' },
  { id: 'corte', label: 'Corte', desc: 'Piezas cortadas' },
  { id: 'costura', label: 'Costura', desc: 'Ensamble de prenda' },
  { id: 'control', label: 'Control', desc: 'Revisión de calidad' },
  { id: 'envio', label: 'Envío / Listo para retirar', desc: 'Despacho al cliente' },
]

// Simula la lectura de una Google Sheet (en producción: fetch a Apps Script / API)
const HOJA_SIMULADA = {
  'TX-4821': {
    cliente: 'Confecciones del Norte',
    producto: '1,200 playeras cuello redondo · Algodón 180g',
    fecha: '2026-06-18',
    etapaActual: 4, // índice (0-based): Costura en proceso
    historial: {
      escalado: '2026-06-18 09:14',
      impresion: '2026-06-19 11:40',
      calandra: '2026-06-19 16:05',
      corte: '2026-06-21 10:22',
    },
  },
  'TX-5093': {
    cliente: 'Uniformes Aguilar',
    producto: '450 camisas oxford · Manga larga',
    fecha: '2026-06-22',
    etapaActual: 1, // Impresión
    historial: {
      escalado: '2026-06-22 08:30',
    },
  },
  'TX-4500': {
    cliente: 'Deportiva Monterrey',
    producto: '800 shorts deportivos · Dry-fit',
    fecha: '2026-06-10',
    etapaActual: 6, // Completado
    historial: {
      escalado: '2026-06-10 09:00',
      impresion: '2026-06-11 12:15',
      calandra: '2026-06-11 17:30',
      corte: '2026-06-13 10:00',
      costura: '2026-06-16 15:45',
      control: '2026-06-17 11:20',
      envio: '2026-06-18 09:10',
    },
  },
}

function buscarPedido(codigo) {
  // En producción esto es: await fetch(SHEETS_API + codigo)
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const p = HOJA_SIMULADA[codigo.trim().toUpperCase()]
      if (p) resolve(p)
      else reject(new Error('no-encontrado'))
    }, 650)
  })
}

function Timeline({ pedido }) {
  return (
    <div className="timeline">
      {ETAPAS.map((etapa, i) => {
        const completa = i < pedido.etapaActual
        const actual = i === pedido.etapaActual
        const ts = pedido.historial?.[etapa.id]
        const estado = completa ? 'completa' : actual ? 'actual' : 'pendiente'
        return (
          <div className={`fila ${estado}`} key={etapa.id} style={{ animationDelay: `${i * 90}ms` }}>
            <div className="costura-col">
              <span className="nodo">
                {completa ? '✓' : actual ? '' : i + 1}
              </span>
              {i < ETAPAS.length - 1 && <span className="hilo" />}
            </div>
            <div className="contenido">
              <div className="fila-top">
                <span className="etapa-label">{etapa.label}</span>
                {completa && <span className="badge ok">Completado</span>}
                {actual && <span className="badge prog">En proceso</span>}
              </div>
              <span className="etapa-desc">{etapa.desc}</span>
              {ts && <span className="ts">{ts}</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function App() {
  const [codigo, setCodigo] = useState('')
  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  async function consultar() {
    if (!codigo.trim()) return
    setCargando(true); setError(''); setPedido(null)
    try {
      const p = await buscarPedido(codigo)
      setPedido(p)
    } catch {
      setError('No encontramos ese código. Revisa que esté completo (ej. TX-4821).')
    } finally {
      setCargando(false)
    }
  }

  const pct = pedido ? Math.round((pedido.etapaActual / (ETAPAS.length - 1)) * 100) : 0

  return (
    <div className="wrap">
      <header className="head">
        <div className="brand">
          <span className="trama" />
          <div>
            <h1>Seguimiento de pedidos</h1>
            <p>Consulta el estado de tu orden con tu código único</p>
          </div>
        </div>
        {DEMO_MODE && <span className="demo-tag">DEMO</span>}
      </header>

      <section className="buscador">
        <label htmlFor="cod">Código de pedido</label>
        <div className="input-row">
          <input
            id="cod"
            ref={inputRef}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && consultar()}
            placeholder="TX-4821"
            autoComplete="off"
          />
          <button onClick={consultar} disabled={cargando}>
            {cargando ? 'Buscando…' : 'Consultar'}
          </button>
        </div>
        <div className="hints">
          <span>Prueba:</span>
          {Object.keys(HOJA_SIMULADA).map((c) => (
            <button key={c} className="chip" onClick={() => { setCodigo(c); }}>{c}</button>
          ))}
        </div>
        {error && <p className="error">{error}</p>}
      </section>

      {pedido && (
        <section className="resultado">
          <div className="ficha">
            <div className="ficha-head">
              <div>
                <span className="cli">{pedido.cliente}</span>
                <span className="prod">{pedido.producto}</span>
              </div>
              <div className="prog-circ">
                <span className="prog-num">{pct}%</span>
                <span className="prog-lbl">avance</span>
              </div>
            </div>
            <div className="barra"><span style={{ width: `${pct}%` }} /></div>
          </div>
          <Timeline pedido={pedido} />
        </section>
      )}

      <footer className="foot">
        <span>Datos desde Google Sheets · Actualización automática</span>
        <span className="os">Orquesta Supply</span>
      </footer>

      <Estilos />
    </div>
  )
}

function Estilos() {
  return <style>{`
    .wrap { max-width: 680px; margin: 0 auto; padding: 32px 20px 60px; }

    .head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px; }
    .brand { display: flex; gap: 16px; align-items: center; }
    .trama {
      width: 46px; height: 46px; border-radius: 10px; flex-shrink: 0;
      background:
        repeating-linear-gradient(45deg, var(--indigo) 0 4px, var(--indigo-claro) 4px 8px);
      box-shadow: inset 0 0 0 2px rgba(0,0,0,.08);
    }
    .head h1 { font-size: 22px; font-weight: 700; letter-spacing: -.02em; color: var(--tinta); }
    .head p { font-size: 13px; color: var(--gris); margin-top: 2px; }
    .demo-tag {
      font-size: 10px; font-weight: 700; letter-spacing: .12em;
      background: var(--hilo); color: var(--tinta);
      padding: 4px 9px; border-radius: 4px;
    }

    .buscador {
      background: var(--blanco); border: 1px solid var(--linea); border-radius: 14px;
      padding: 22px; box-shadow: 0 1px 2px rgba(28,37,65,.04);
    }
    .buscador label { display: block; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: var(--gris); margin-bottom: 10px; }
    .input-row { display: flex; gap: 10px; }
    .input-row input {
      flex: 1; padding: 14px 16px; font-size: 17px; font-family: inherit;
      border: 1.5px solid var(--linea); border-radius: 10px; background: var(--lino);
      color: var(--tinta); letter-spacing: .04em; transition: border-color .15s;
    }
    .input-row input:focus { outline: none; border-color: var(--indigo); background: #fff; }
    .input-row button {
      padding: 14px 24px; font-size: 15px; font-weight: 600; font-family: inherit;
      background: var(--indigo); color: var(--blanco); border: none; border-radius: 10px;
      cursor: pointer; transition: background .15s, transform .1s; white-space: nowrap;
    }
    .input-row button:hover:not(:disabled) { background: var(--tinta); }
    .input-row button:active:not(:disabled) { transform: scale(.98); }
    .input-row button:disabled { opacity: .6; cursor: wait; }

    .hints { display: flex; align-items: center; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
    .hints > span { font-size: 12px; color: var(--gris); }
    .chip {
      font-size: 12px; font-family: inherit; padding: 5px 11px; border-radius: 20px;
      background: var(--lino-2); border: 1px solid var(--linea); color: var(--indigo);
      cursor: pointer; font-weight: 500; transition: background .12s;
    }
    .chip:hover { background: var(--linea); }
    .error { margin-top: 14px; color: var(--oxido); font-size: 14px; font-weight: 500; }

    .resultado { margin-top: 24px; animation: subir .4s ease both; }
    .ficha {
      background: var(--tinta); color: var(--blanco); border-radius: 14px;
      padding: 22px; margin-bottom: 22px;
    }
    .ficha-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 18px; }
    .cli { display: block; font-size: 18px; font-weight: 700; letter-spacing: -.01em; }
    .prod { display: block; font-size: 13px; color: #B8C0D8; margin-top: 4px; }
    .prog-circ { text-align: right; flex-shrink: 0; }
    .prog-num { display: block; font-size: 30px; font-weight: 800; color: var(--hilo); line-height: 1; letter-spacing: -.03em; }
    .prog-lbl { font-size: 10px; text-transform: uppercase; letter-spacing: .14em; color: #B8C0D8; }
    .barra { height: 6px; background: rgba(255,255,255,.14); border-radius: 4px; overflow: hidden; }
    .barra span { display: block; height: 100%; background: linear-gradient(90deg, var(--hilo), #E0BE4A); border-radius: 4px; transition: width .6s cubic-bezier(.4,0,.2,1); }

    .timeline { padding-left: 4px; }
    .fila { display: flex; gap: 18px; animation: subir .4s ease both; }
    .costura-col { display: flex; flex-direction: column; align-items: center; }
    .nodo {
      width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; font-weight: 700; border: 2px solid var(--linea);
      background: var(--blanco); color: var(--gris); z-index: 1; transition: all .2s;
    }
    .hilo { width: 2px; flex: 1; min-height: 22px; background: var(--linea);
      background-image: repeating-linear-gradient(0deg, var(--linea) 0 4px, transparent 4px 8px); }
    .contenido { padding-bottom: 22px; flex: 1; }
    .fila-top { display: flex; align-items: center; gap: 10px; }
    .etapa-label { font-size: 16px; font-weight: 600; }
    .etapa-desc { display: block; font-size: 13px; color: var(--gris); margin-top: 1px; }
    .ts { display: block; font-size: 11px; color: var(--indigo-claro); margin-top: 4px; font-variant-numeric: tabular-nums; letter-spacing: .02em; }
    .badge { font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 20px; text-transform: uppercase; letter-spacing: .05em; }
    .badge.ok { background: #DCE9DF; color: var(--verde); }
    .badge.prog { background: #FBEFC9; color: #8A6D12; }

    .fila.completa .nodo { background: var(--verde); border-color: var(--verde); color: #fff; }
    .fila.completa .hilo { background: var(--verde); background-image: none; }
    .fila.completa .etapa-label { color: var(--tinta); }
    .fila.actual .nodo {
      border-color: var(--hilo); background: var(--hilo); color: var(--tinta);
      box-shadow: 0 0 0 5px rgba(201,162,39,.18); animation: latido 1.8s ease-in-out infinite;
    }
    .fila.actual .etapa-label { color: var(--tinta); font-weight: 700; }
    .fila.pendiente .etapa-label { color: var(--gris); }

    .foot { margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--linea);
      display: flex; justify-content: space-between; font-size: 12px; color: var(--gris); }
    .foot .os { font-weight: 600; color: var(--indigo); }

    @keyframes subir { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes latido { 0%,100% { box-shadow: 0 0 0 5px rgba(201,162,39,.18); } 50% { box-shadow: 0 0 0 9px rgba(201,162,39,.06); } }

    @media (max-width: 520px) {
      .ficha-head { flex-direction: column; }
      .prog-circ { text-align: left; }
      .head h1 { font-size: 19px; }
    }
  `}</style>
}
