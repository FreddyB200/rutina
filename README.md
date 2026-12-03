# Rutina

App personal de rutina y productividad que corre como **artefacto de Claude**: en la web, en el celular y como app de Mac. Planeas el día con Claude, registras hábitos y pomodoros, y un coach aprende de tus cierres.

## Qué hace

- **Ahora**: la pantalla de entrada. Muestra el bloque actual, lo que sigue con su hora, el pomodoro, el agua y una captura rápida.
- **Hoy**: la rutina del día con notas por paso, tareas, el cierre y la reflexión. Si te despiertas tarde, el **modo rescate** reacomoda el día.
- **Agenda**: tu plan puesto en horas, alrededor de tu rutina y de tus bloques fijos (reuniones, clases).
- **Bandeja**: captura rápida. Claude separa lo que es tarea de lo que es para acordarse y solo agenda lo que vale la pena. Puede leer tu Gmail para proponerte pendientes (solo lectura) y marcar lo que un agente podría hacer por ti.
- **Plan**: el plan del día con "la rana" primero (Pareto, Eisenhower, timeboxing con pomodoros). Incluye **Día especial**: Claude arma una rutina provisional para un día fuera de lo normal.
- **Entreno**: programa de calistenia con sobrecarga progresiva automática y semanas de descarga.
- **Análisis**: patrones, por qué postergas, sueño, coach y exportación a Markdown/Obsidian.
- **Ajustes**: tu nombre, tus reglas para Claude, tu rutina por día de la semana, los ejercicios, los avisos y la apariencia.

## Hacer tu propia versión

1. Clona el repo y corre `python3 build.py`. Eso genera `dist/index.html`.
2. En Claude, pídele que publique `dist/index.html` como un artefacto tuyo y que declare estas capacidades: `db`, `user`, `sample`, `desktop` y, si quieres el correo, `mcp` con `{"server": "Gmail", "tools": ["search_threads"]}`.
3. Abre el artefacto y ve a **Ajustes**: escribe tu nombre y tus reglas para Claude (por ejemplo, "estoy subiendo de peso: no me hagas saltar comidas"), edita **Tu rutina** día por día, y elige la fecha de inicio del entreno.
4. Opcional, en la app de Mac: conecta tu vault de Obsidian. La app lee `Rutina/Contexto/*.md` para conocerte y escribe una nota por día en `Diario/Rutina/`.
5. Opcional: [ScreenInk](https://github.com/FreddyB200/screenink) como pomodoro único en el Mac (ver abajo).

Tus datos viven en tu cuenta de Claude, no en el código: el repositorio solo trae una rutina y un programa de entreno **de ejemplo**.

## Estructura

```
src/index.html        HTML; enlaza los estilos y los módulos en orden
src/css/app.css       estilos
src/js/01-base.js     utilidades, rutina de ejemplo, programa de entreno, guardado, modelo del día
src/js/02-vistas.js   rutas y render
src/js/03-ahora.js    pantalla Ahora + rescate, notas, agentes, día especial
src/js/04-hoy.js      gestión del día
src/js/05-coach.js    coach que aprende de cada cierre
src/js/06-entreno.js  entreno con sobrecarga progresiva
src/js/07-plan.js     plan del día con Claude
src/js/08-historial.js historial y notas de Obsidian
src/js/09-analisis.js análisis
src/js/10-ajustes.js  ajustes y editores (perfil, rutina, ejercicios)
src/js/11-pomodoro.js pomodoro de la app
src/js/12-bandeja.js  bandeja y correo
src/js/13-agenda.js   agenda por horas y bloques fijos
src/js/14-screenink.js puente con ScreenInk
src/js/15-mac.js      avisos, barra de menú, apariencia
src/js/16-eventos.js  clics y cambios
src/js/17-arranque.js arranque
build.py              une todo en dist/index.html (lo que se publica)
tests/                pruebas de navegador con datos simulados
```

Los módulos comparten el ámbito global y se cargan en orden; `build.py` los mete en un solo bloque `{ }`.

## Desarrollo

```
pip install playwright && playwright install chromium
tests/run_all.sh          # construye dist/ y corre las pruebas
TARGET=$PWD/src python3 tests/t4.py   # prueba la versión por módulos
```

Las pruebas simulan la cuenta, Claude, Gmail y ScreenInk; no usan datos reales.

## Datos

Cada cuenta guarda sus documentos en la base del artefacto (`data/users/<uid>/<doc>`): `day-YYYY-MM-DD` (hábitos, plan, pomodoros, sueño, notas, día especial), `profile`, `routine`, `program`, `prog`, `settings`, `inbox`, `locks`, `coach`, `context`, `week-*`, `timer` y `relay`.

## Puente con ScreenInk

Archivos en `~/Library/Application Support/ScreenInk/`: `command.json` (órdenes `start`, `tag`, `pause`, `resume`, `stop` y `skip`), `status.json` (estado) y `history.json` (sesiones). El campo `task` es `day-YYYY-MM-DD|lista|id`. ScreenInk lo borra al terminar un foco; si el siguiente foco arranca solo con el mismo tema, la app le devuelve la tarea con una orden `tag`, siempre que la tarea siga abierta.

## Licencia

MIT
