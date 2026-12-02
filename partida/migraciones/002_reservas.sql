-- Migración 002 — Reservas del centro de spa.
-- Entidad central: cada reserva relaciona un cliente con un servicio,
-- un terapeuta y una franja horaria concreta.

CREATE TABLE reservas (
    id          SERIAL PRIMARY KEY,
    cliente     VARCHAR(120) NOT NULL,
    servicio    VARCHAR(80)  NOT NULL,
    terapeuta   VARCHAR(80)  NOT NULL,
    fecha       DATE         NOT NULL,
    hora        TIME         NOT NULL,
    estado      VARCHAR(20)  NOT NULL DEFAULT 'pendiente',
    CONSTRAINT reservas_estado_valido
        CHECK (estado IN ('pendiente', 'confirmada', 'atendida', 'cancelada'))
);

INSERT INTO reservas (cliente, servicio, terapeuta, fecha, hora, estado) VALUES
    ('Lucía Ferrer',  'Masaje relajante 60 min',       'Marta Ruiz',   '2026-12-03', '10:00', 'confirmada'),
    ('Andrés Molina', 'Facial hidratante',             'Diego Sanz',   '2026-12-03', '11:30', 'pendiente'),
    ('Carmen Vidal',  'Masaje descontracturante 90 min','Marta Ruiz',   '2026-12-04', '16:00', 'confirmada'),
    ('Pablo Ortega',  'Manicura y pedicura',           'Elena García', '2026-12-04', '17:30', 'pendiente'),
    ('Sofía Navarro', 'Circuito de sauna y masaje',    'Diego Sanz',   '2026-12-05', '09:30', 'atendida'),
    ('Hugo Lozano',   'Masaje deportivo 45 min',        'Elena García', '2026-12-05', '12:00', 'cancelada');
