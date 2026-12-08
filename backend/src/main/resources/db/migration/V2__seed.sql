-- ============================================================
-- SkillLink — V2: datos maestros (referencia)
-- Región Metropolitana + comunas del Gran Santiago + categorías.
-- No se usan IDs explícitos: las secuencias avanzan solas.
-- ============================================================

INSERT INTO regiones (nombre) VALUES ('Metropolitana');

-- Comunas del Gran Santiago (32 comunas)
INSERT INTO comunas (nombre, region_id)
SELECT v.nombre, r.id
FROM regiones r
CROSS JOIN (
    VALUES
        ('Santiago'),
        ('Cerrillos'),
        ('Cerro Navia'),
        ('Conchalí'),
        ('El Bosque'),
        ('Estación Central'),
        ('Huechuraba'),
        ('Independencia'),
        ('La Cisterna'),
        ('La Florida'),
        ('La Granja'),
        ('La Pintana'),
        ('La Reina'),
        ('Las Condes'),
        ('Lo Barnechea'),
        ('Lo Espejo'),
        ('Lo Prado'),
        ('Macul'),
        ('Maipú'),
        ('Ñuñoa'),
        ('Pedro Aguirre Cerda'),
        ('Peñalolén'),
        ('Providencia'),
        ('Pudahuel'),
        ('Quilicura'),
        ('Quinta Normal'),
        ('Recoleta'),
        ('Renca'),
        ('San Joaquín'),
        ('San Miguel'),
        ('San Ramón'),
        ('Vitacura')
) AS v (nombre)
WHERE r.nombre = 'Metropolitana';

-- Categorías de servicio (el slug mapea al icono en el frontend)
INSERT INTO categorias (nombre, slug, descripcion) VALUES
    ('Fitness',            'fitness',            'Entrenadores personales, nutricionistas y coaches deportivos'),
    ('Programación',       'programacion',       'Desarrolladores web, móvil y de software'),
    ('Gasfitería',         'gasfiteria',         'Instalación y reparación de sistemas de agua'),
    ('Electricidad',       'electricidad',       'Instalaciones eléctricas y mantenimiento'),
    ('Fotografía',         'fotografia',         'Fotógrafos profesionales para eventos y productos'),
    ('Carpintería',        'carpinteria',        'Muebles a medida y reparaciones en madera'),
    ('Marketing Digital',  'marketing-digital',  'Especialistas en redes sociales y publicidad online'),
    ('Diseño Gráfico',     'diseno-grafico',     'Diseñadores de logos, branding y contenido visual'),
    ('Clases Particulares','clases-particulares','Profesores de matemáticas, idiomas y más'),
    ('Belleza',            'belleza',            'Peluqueros, maquilladores y estilistas'),
    ('Limpieza',           'limpieza',           'Servicios de limpieza para hogar y oficina'),
    ('Gaming',             'gaming',             'Coaches de videojuegos y streamers');
