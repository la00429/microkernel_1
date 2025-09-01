# Cambiar Tema Temporal 🎨

Extensión de VSCode que permite activar un tema de color predefinido temporalmente con funciones avanzadas de gestión.

## ✨ Características

- 🎯 Activa temas oscuros, claros o específicos temporalmente
- ⏰ Vuelve automáticamente al tema original después del tiempo configurado
- 📊 Seguimiento del tiempo transcurrido y restante
- 🔔 Notificaciones configurables con recordatorios
- 📂 Historial de temas temporales utilizados
- 💾 Persistencia del estado entre sesiones de VSCode
- ⚙️ Configuración avanzada y personalizable

## 🚀 Comandos Disponibles

### Comandos Principales
- `Activar Tema Oscuro Temporal`: Cambia al tema oscuro configurado
- `Activar Tema Claro Temporal`: Cambia al tema claro configurado  
- `Volver al Tema Original`: Restaura el tema original inmediatamente

### Comandos de Estado
- `Mostrar Estado del Tema Temporal`: Muestra información detallada del estado actual
- `Extender Tiempo del Tema Temporal`: Añade tiempo adicional al tema actual
- `Mostrar Historial de Temas Temporales`: Muestra el historial de uso

### Temas Específicos
- `Activar Monokai Temporal`: Activa el tema Monokai temporalmente
- `Activar Solarized Dark Temporal`: Activa Solarized Dark temporalmente
- `Activar Quiet Light Temporal`: Activa Quiet Light temporalmente

## ⚙️ Configuración

Puedes configurar los siguientes ajustes en VSCode:

- `cambiarTemaTemporal.temaOscuro`: Tema oscuro a usar (default: "Default Dark+")
- `cambiarTemaTemporal.temaClaro`: Tema claro a usar (default: "Default Light+")
- `cambiarTemaTemporal.duracionMinutos`: Duración en minutos (1-480, default: 30)
- `cambiarTemaTemporal.notificacionesActivas`: Mostrar notificaciones (default: true)
- `cambiarTemaTemporal.restaurarAlCerrar`: Restaurar tema al cerrar VSCode (default: true)
- `cambiarTemaTemporal.recordatorioMinutos`: Recordatorio antes del final (0-60, default: 10)

## 📖 Uso

### Uso Básico
1. Abre la Paleta de Comandos (`Ctrl+Shift+P` / `Cmd+Shift+P`)
2. Busca "Activar Tema Oscuro Temporal" o "Activar Tema Claro Temporal"
3. El tema se activará automáticamente y volverá al original después del tiempo configurado

### Uso Avanzado
- **Ver Estado**: Usa `Mostrar Estado del Tema Temporal` para ver tiempo restante
- **Extender Tiempo**: Usa `Extender Tiempo del Tema Temporal` para añadir más tiempo
- **Historial**: Usa `Mostrar Historial de Temas Temporales` para ver temas utilizados
- **Temas Específicos**: Usa los comandos de temas específicos para cambios rápidos

## 🔧 Desarrollo

### Prerrequisitos
- Node.js 16+
- VSCode 1.74+

### Instalación y Compilación
```bash
npm install
npm run compile
```

### Debug
1. Abre el proyecto en VSCode
2. Presiona `F5` para ejecutar la extensión en una nueva ventana
3. Prueba los comandos en la nueva ventana

### Scripts Disponibles
- `npm run compile`: Compila el TypeScript
- `npm run watch`: Compila automáticamente al cambiar archivos

## 📝 Notas

- El estado se persiste automáticamente entre sesiones
- Los temas se restauran automáticamente al cerrar VSCode (configurable)
- El historial mantiene los últimos 50 temas utilizados 