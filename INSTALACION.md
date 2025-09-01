# 📦 Instalación de la Extensión Cambiar Tema Temporal

## Opción 1: Instalación para Desarrollo

### Paso 1: Preparar el entorno
```bash
# Instalar dependencias
npm install

# Compilar el código
npm run compile
```

### Paso 2: Probar en modo desarrollo
1. Abre VSCode en la carpeta del proyecto
2. Presiona `F5` para abrir una nueva ventana de VSCode con la extensión cargada
3. En la nueva ventana, abre la Paleta de Comandos (`Ctrl+Shift+P`)
4. Busca los comandos que empiezan con "Activar Tema"

## Opción 2: Instalación como Extensión Empaquetada

### Paso 1: Instalar VSCE (si no lo tienes)
```bash
npm install -g vsce
```

### Paso 2: Empaquetar la extensión
```bash
npm run package
```

### Paso 3: Instalar la extensión
```bash
npm run install-local
```

## 🔧 Comandos Disponibles

Una vez instalada, puedes usar estos comandos desde la Paleta de Comandos:

- **Activar Tema Oscuro Temporal** - Cambia al tema oscuro configurado
- **Activar Tema Claro Temporal** - Cambia al tema claro configurado
- **Activar Monokai Temporal** - Cambia directamente a Monokai
- **Activar Solarized Dark Temporal** - Cambia directamente a Solarized Dark
- **Activar Quiet Light Temporal** - Cambia directamente a Quiet Light
- **Mostrar Estado del Tema Temporal** - Ver tiempo restante y estado
- **Extender Tiempo del Tema Temporal** - Añadir más tiempo
- **Mostrar Historial de Temas Temporales** - Ver historial de uso
- **Volver al Tema Original** - Restaurar tema inmediatamente

## ⚙️ Configuración Rápida

Abre la configuración de VSCode (`Ctrl+,`) y busca "Cambiar Tema Temporal" para personalizar:

- **Duración predeterminada**: 30 minutos (ajustable 1-480 min)
- **Temas favoritos**: Elige tus temas oscuro y claro preferidos
- **Notificaciones**: Activa/desactiva notificaciones automáticas
- **Recordatorios**: Configura avisos antes de que expire el tema
- **Restauración automática**: Controla si restaurar al cerrar VSCode

## 🎯 Casos de Uso

- **Modo concentración nocturno**: Activa tema oscuro por tiempo limitado
- **Lectura extendida**: Cambia a tema claro para documentos largos
- **Presentaciones**: Usa temas específicos para demos o reuniones
- **Descanso visual**: Alterna entre temas para reducir fatiga ocular
- **Trabajo por bloques**: Asocia temas específicos con tipos de tareas

## 🐛 Solución de Problemas

### El tema no cambia
- Verifica que VSCode tenga permisos para cambiar configuración
- Asegúrate de que el nombre del tema sea correcto

### El tema no se restaura automáticamente
- Verifica que la configuración `restaurarAlCerrar` esté activa
- El estado se guarda automáticamente cada minuto

### Perdí mi tema original
- La extensión siempre guarda el tema original al activarse
- Usa el comando "Volver al Tema Original" para restaurar 