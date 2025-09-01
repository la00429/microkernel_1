# Cambiar Tema Temporal

Extensión de VSCode que permite activar un tema de color predefinido temporalmente.

## Características

- Activa un tema oscuro o claro temporalmente
- Vuelve automáticamente al tema original después de un tiempo configurado
- Configuración personalizable de temas y duración

## Comandos

- `Activar Tema Oscuro Temporal`: Cambia al tema oscuro configurado
- `Activar Tema Claro Temporal`: Cambia al tema claro configurado  
- `Volver al Tema Original`: Restaura el tema original inmediatamente

## Configuración

Puedes configurar los siguientes ajustes en VSCode:

- `cambiarTemaTemporal.temaOscuro`: Tema oscuro a usar (default: "Default Dark+")
- `cambiarTemaTemporal.temaClaro`: Tema claro a usar (default: "Default Light+")
- `cambiarTemaTemporal.duracionMinutos`: Duración en minutos (default: 30)

## Uso

1. Abre la Paleta de Comandos (Ctrl+Shift+P)
2. Busca "Activar Tema Oscuro Temporal" o "Activar Tema Claro Temporal"
3. El tema se activará automáticamente y volverá al original después del tiempo configurado

## Desarrollo

```bash
npm install
npm run compile
``` 