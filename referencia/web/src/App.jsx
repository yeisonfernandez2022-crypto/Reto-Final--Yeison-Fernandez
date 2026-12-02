import { useEffect, useState } from "react";

const vacio = {
  cliente: "",
  servicio: "",
  terapeuta: "",
  fecha: "",
  hora: "",
  estado: "pendiente",
};

const estados = ["pendiente", "confirmada", "atendida", "cancelada"];

const colorEstado = {
  pendiente: { fondo: "#fff3d6", texto: "#8a5a00" },
  confirmada: { fondo: "#dcf5e7", texto: "#116b3d" },
  atendida: { fondo: "#e3edff", texto: "#234f9b" },
  cancelada: { fondo: "#ffe3e3", texto: "#9b2c2c" },
};

const tarjeta = {
  background: "#ffffff",
  border: "1px solid #e6ddd2",
  borderRadius: "18px",
  boxShadow: "0 10px 30px rgba(85, 63, 43, 0.07)",
};

export default function App() {
  const [reservas, setReservas] = useState([]);
  const [version, setVersion] = useState("…");
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    try {
      const respuesta = await fetch("/api/reservas");
      if (!respuesta.ok) throw new Error("No se pudo cargar la agenda.");
      setReservas(await respuesta.json());
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargar();
    fetch("/api/version")
      .then((r) => r.json())
      .then((d) => setVersion(d.version))
      .catch(() => setVersion("dev"));
  }, []);

  async function guardar(evento) {
    evento.preventDefault();
    setError("");

    const respuesta = await fetch("/api/reservas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!respuesta.ok) {
      const cuerpo = await respuesta.json().catch(() => ({}));
      setError(typeof cuerpo.detail === "string" ? cuerpo.detail : "Revisa los datos de la reserva.");
      return;
    }

    setForm(vacio);
    await cargar();
  }

  const campo = (nombre, extra = {}) => ({
    name: nombre,
    value: form[nombre],
    onChange: (e) => setForm({ ...form, [nombre]: e.target.value }),
    required: true,
    ...extra,
  });

  const total = reservas.length;
  const resumen = estados.reduce((acumulado, estado) => {
    acumulado[estado] = reservas.filter((r) => r.estado === estado).length;
    return acumulado;
  }, {});

  const estadisticas = [
    { etiqueta: "Reservas", valor: total, color: "#5d4633" },
    { etiqueta: "Confirmadas", valor: resumen.confirmada, color: "#116b3d" },
    { etiqueta: "Pendientes", valor: resumen.pendiente, color: "#8a5a00" },
    { etiqueta: "Atendidas", valor: resumen.atendida, color: "#234f9b" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f7f1e8 0%, #eef5ef 100%)", color: "#2f2923" }}>
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "2.5rem 1.25rem 4rem", fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif' }}>
        <header style={{ display: "flex", justifyContent: "space-between", gap: "1.5rem", alignItems: "flex-end", flexWrap: "wrap", marginBottom: "2rem" }}>
          <div>
            <p style={{ margin: 0, letterSpacing: "0.16em", fontSize: "0.72rem", fontWeight: 800, color: "#7a6653", textTransform: "uppercase" }}>
              Centro de Spa · Operación Go-Live
            </p>
            <h1 style={{ margin: "0.35rem 0 0.4rem", fontSize: "clamp(2rem, 5vw, 3.1rem)", lineHeight: 1.05, letterSpacing: "-0.04em" }}>
              Reservas del centro
            </h1>
            <p style={{ margin: 0, color: "#6d6258", maxWidth: 620 }}>
              Agenda de servicios, clientes y terapeutas. Los datos son sintéticos y viven en la tabla <strong>reservas</strong>.
            </p>
          </div>
          <div style={{ ...tarjeta, padding: "0.7rem 1rem", fontSize: "0.8rem", color: "#7a6653" }}>
            Versión <strong style={{ color: "#2f2923" }}>{version}</strong>
          </div>
        </header>

        <section aria-label="Resumen de la agenda" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0.8rem", marginBottom: "1.5rem" }}>
          {estadisticas.map((item) => (
            <div key={item.etiqueta} style={{ ...tarjeta, padding: "1rem 1.1rem" }}>
              <p style={{ margin: 0, fontSize: "0.72rem", letterSpacing: "0.08em", textTransform: "uppercase", color: "#8a7b6d", fontWeight: 700 }}>{item.etiqueta}</p>
              <p style={{ margin: "0.3rem 0 0", fontSize: "1.9rem", lineHeight: 1, fontWeight: 800, color: item.color }}>{item.valor}</p>
            </div>
          ))}
        </section>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.25rem", alignItems: "start" }}>
          <section style={{ ...tarjeta, overflow: "hidden" }}>
            <div style={{ padding: "1.2rem 1.3rem 0.6rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Agenda de reservas</h2>
              <p style={{ margin: "0.25rem 0 0", color: "#8a7b6d", fontSize: "0.88rem" }}>Ordenadas por fecha y hora.</p>
            </div>

            {cargando ? (
              <p style={{ padding: "1rem 1.3rem", color: "#8a7b6d" }}>Cargando agenda…</p>
            ) : reservas.length === 0 ? (
              <p style={{ padding: "1rem 1.3rem", color: "#8a7b6d" }}>Todavía no hay reservas registradas.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
                  <thead>
                    <tr style={{ textAlign: "left", color: "#8a7b6d", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                      <th style={{ padding: "0.8rem 1.3rem", fontWeight: 700 }}>Fecha</th>
                      <th style={{ padding: "0.8rem 0.5rem", fontWeight: 700 }}>Cliente</th>
                      <th style={{ padding: "0.8rem 0.5rem", fontWeight: 700 }}>Servicio</th>
                      <th style={{ padding: "0.8rem 0.5rem", fontWeight: 700 }}>Terapeuta</th>
                      <th style={{ padding: "0.8rem 1.3rem 0.8rem 0.5rem", fontWeight: 700 }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservas.map((reserva) => {
                      const color = colorEstado[reserva.estado] || colorEstado.pendiente;
                      return (
                        <tr key={reserva.id} style={{ borderTop: "1px solid #f0e9e0" }}>
                          <td style={{ padding: "0.85rem 1.3rem", whiteSpace: "nowrap", color: "#6d6258" }}>
                            <strong style={{ color: "#2f2923" }}>{reserva.fecha}</strong>
                            <br />
                            <span style={{ fontSize: "0.8rem" }}>{reserva.hora.slice(0, 5)}</span>
                          </td>
                          <td style={{ padding: "0.85rem 0.5rem", fontWeight: 650 }}>{reserva.cliente}</td>
                          <td style={{ padding: "0.85rem 0.5rem" }}>{reserva.servicio}</td>
                          <td style={{ padding: "0.85rem 0.5rem", color: "#6d6258" }}>{reserva.terapeuta}</td>
                          <td style={{ padding: "0.85rem 1.3rem 0.85rem 0.5rem" }}>
                            <span style={{ display: "inline-block", padding: "0.25rem 0.6rem", borderRadius: 999, background: color.fondo, color: color.texto, fontSize: "0.75rem", fontWeight: 700 }}>
                              {reserva.estado}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <form onSubmit={guardar} style={{ ...tarjeta, padding: "1.3rem", display: "grid", gap: "0.75rem" }}>
            <div>
              <h2 style={{ margin: 0, fontSize: "1.15rem" }}>Nueva reserva</h2>
              <p style={{ margin: "0.25rem 0 0", color: "#8a7b6d", fontSize: "0.88rem" }}>Registra una cita para el centro.</p>
            </div>

            <label style={{ display: "grid", gap: "0.28rem", fontSize: "0.82rem", color: "#6d6258", fontWeight: 650 }}>
              Cliente
              <input placeholder="Nombre del cliente" {...campo("cliente")} style={{ padding: "0.7rem 0.8rem", border: "1px solid #ddd2c5", borderRadius: 10, font: "inherit", color: "#2f2923" }} />
            </label>

            <label style={{ display: "grid", gap: "0.28rem", fontSize: "0.82rem", color: "#6d6258", fontWeight: 650 }}>
              Servicio
              <input list="servicios" placeholder="Masaje relajante 60 min" {...campo("servicio")} style={{ padding: "0.7rem 0.8rem", border: "1px solid #ddd2c5", borderRadius: 10, font: "inherit", color: "#2f2923" }} />
              <datalist id="servicios">
                <option value="Masaje relajante 60 min" />
                <option value="Facial hidratante" />
                <option value="Masaje descontracturante 90 min" />
                <option value="Manicura y pedicura" />
                <option value="Circuito de sauna y masaje" />
                <option value="Masaje deportivo 45 min" />
              </datalist>
            </label>

            <label style={{ display: "grid", gap: "0.28rem", fontSize: "0.82rem", color: "#6d6258", fontWeight: 650 }}>
              Terapeuta
              <input list="terapeutas" placeholder="Marta Ruiz" {...campo("terapeuta")} style={{ padding: "0.7rem 0.8rem", border: "1px solid #ddd2c5", borderRadius: 10, font: "inherit", color: "#2f2923" }} />
              <datalist id="terapeutas">
                <option value="Marta Ruiz" />
                <option value="Diego Sanz" />
                <option value="Elena García" />
              </datalist>
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
              <label style={{ display: "grid", gap: "0.28rem", fontSize: "0.82rem", color: "#6d6258", fontWeight: 650 }}>
                Fecha
                <input type="date" {...campo("fecha")} style={{ padding: "0.7rem 0.55rem", border: "1px solid #ddd2c5", borderRadius: 10, font: "inherit", color: "#2f2923" }} />
              </label>
              <label style={{ display: "grid", gap: "0.28rem", fontSize: "0.82rem", color: "#6d6258", fontWeight: 650 }}>
                Hora
                <input type="time" {...campo("hora")} style={{ padding: "0.7rem 0.55rem", border: "1px solid #ddd2c5", borderRadius: 10, font: "inherit", color: "#2f2923" }} />
              </label>
            </div>

            <label style={{ display: "grid", gap: "0.28rem", fontSize: "0.82rem", color: "#6d6258", fontWeight: 650 }}>
              Estado
              <select name="estado" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} style={{ padding: "0.7rem 0.8rem", border: "1px solid #ddd2c5", borderRadius: 10, font: "inherit", color: "#2f2923", background: "#fff" }}>
                {estados.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
              </select>
            </label>

            <button type="submit" style={{ marginTop: "0.2rem", padding: "0.8rem 1rem", border: 0, borderRadius: 10, background: "#2f5d46", color: "#fff", font: "inherit", fontWeight: 750, cursor: "pointer" }}>
              Guardar reserva
            </button>

            {error && <p role="alert" style={{ margin: 0, color: "#9b2c2c", fontSize: "0.85rem" }}>{error}</p>}
          </form>
        </div>

        <footer style={{ marginTop: "2rem", color: "#8a7b6d", fontSize: "0.8rem" }}>
          Centro de Spa · datos sintéticos · el informe sellado se valida con <code>./reto sello</code>.
        </footer>
      </main>
    </div>
  );
}
