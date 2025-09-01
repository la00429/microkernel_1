import * as vscode from 'vscode';

interface EstadoTema {
    temaOriginal: string | undefined;
    timerTemaTemp: NodeJS.Timeout | undefined;
    temaTemporalActivo: boolean;
    fechaActivacion: Date | undefined;
}

let estadoTema: EstadoTema = {
    temaOriginal: undefined,
    timerTemaTemp: undefined,
    temaTemporalActivo: false,
    fechaActivacion: undefined
};

export function activate(context: vscode.ExtensionContext) {
    console.log('Extensión "cambiar-tema-temporal" está activa');

    // Guardar el tema actual al activar la extensión
    const config = vscode.workspace.getConfiguration();
    estadoTema.temaOriginal = config.get('workbench.colorTheme') as string;

    // Comando para activar tema oscuro temporal
    const activarTemaOscuro = vscode.commands.registerCommand('cambiarTemaTemporal.activarTemaOscuro', () => {
        activarTemaTemporal('oscuro');
    });

    // Comando para activar tema claro temporal
    const activarTemaClaro = vscode.commands.registerCommand('cambiarTemaTemporal.activarTemaClaro', () => {
        activarTemaTemporal('claro');
    });

    // Comando para volver al tema original
    const volverTemaOriginal = vscode.commands.registerCommand('cambiarTemaTemporal.volverTemaOriginal', () => {
        volverAlTemaOriginal();
    });

    // Comando para mostrar estado actual
    const mostrarEstado = vscode.commands.registerCommand('cambiarTemaTemporal.mostrarEstado', () => {
        mostrarEstadoTema();
    });

    // Comando para extender tiempo
    const extenderTiempo = vscode.commands.registerCommand('cambiarTemaTemporal.extenderTiempo', () => {
        extenderTiempoTemporal();
    });

    // Comandos para temas específicos
    const activarMonokai = vscode.commands.registerCommand('cambiarTemaTemporal.activarMonokai', () => {
        activarTemaEspecifico('Monokai');
    });

    const activarSolarizedDark = vscode.commands.registerCommand('cambiarTemaTemporal.activarSolarizedDark', () => {
        activarTemaEspecifico('Solarized Dark');
    });

    const activarQuietLight = vscode.commands.registerCommand('cambiarTemaTemporal.activarQuietLight', () => {
        activarTemaEspecifico('Quiet Light');
    });

    context.subscriptions.push(
        activarTemaOscuro, 
        activarTemaClaro, 
        volverTemaOriginal, 
        mostrarEstado, 
        extenderTiempo,
        activarMonokai,
        activarSolarizedDark,
        activarQuietLight
    );

    // Mostrar mensaje de bienvenida
    vscode.window.showInformationMessage('¡Extensión Cambiar Tema Temporal activada!');
}

function activarTemaTemporal(tipoTema: 'oscuro' | 'claro') {
    const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
    
    // Obtener el tema a aplicar
    const temaNuevo = tipoTema === 'oscuro' 
        ? extConfig.get('temaOscuro', 'Default Dark+')
        : extConfig.get('temaClaro', 'Default Light+');

    activarTemaEspecifico(temaNuevo as string);
}

function activarTemaEspecifico(nombreTema: string) {
    const config = vscode.workspace.getConfiguration();
    const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
    
    // Guardar tema actual si no está guardado
    if (!estadoTema.temaOriginal) {
        estadoTema.temaOriginal = config.get('workbench.colorTheme') as string;
    }

    // Limpiar timer anterior si existe
    if (estadoTema.timerTemaTemp) {
        clearTimeout(estadoTema.timerTemaTemp);
    }

    // Cambiar al tema temporal
    config.update('workbench.colorTheme', nombreTema, vscode.ConfigurationTarget.Global);
    
    // Actualizar estado
    estadoTema.temaTemporalActivo = true;
    estadoTema.fechaActivacion = new Date();
    
    const duracion = extConfig.get('duracionMinutos', 30);
    const notificacionesActivas = extConfig.get('notificacionesActivas', true);
    const recordatorioMinutos = extConfig.get('recordatorioMinutos', 10);
    
    // Mostrar notificación solo si están activas
    if (notificacionesActivas) {
        const mensaje = `🎨 Tema "${nombreTema}" activado por ${duracion} minutos\n` +
                       `Tema original: ${estadoTema.temaOriginal}`;
        
        vscode.window.showInformationMessage(mensaje, 'Ver Estado', 'Extender Tiempo', 'Cancelar')
            .then(selection => {
                switch (selection) {
                    case 'Ver Estado':
                        mostrarEstadoTema();
                        break;
                    case 'Extender Tiempo':
                        extenderTiempoTemporal();
                        break;
                    case 'Cancelar':
                        volverAlTemaOriginal();
                        break;
                }
            });
    }

    // Configurar recordatorio si está habilitado
    if (recordatorioMinutos > 0 && recordatorioMinutos < duracion) {
        setTimeout(() => {
            if (estadoTema.temaTemporalActivo && notificacionesActivas) {
                vscode.window.showWarningMessage(
                    `⏰ El tema temporal se restaurará en ${recordatorioMinutos} minutos`,
                    'Extender Tiempo',
                    'Volver Ahora'
                ).then(selection => {
                    if (selection === 'Extender Tiempo') {
                        extenderTiempoTemporal();
                    } else if (selection === 'Volver Ahora') {
                        volverAlTemaOriginal();
                    }
                });
            }
        }, (duracion - recordatorioMinutos) * 60 * 1000);
    }

    // Configurar timer para volver al tema original
    estadoTema.timerTemaTemp = setTimeout(() => {
        volverAlTemaOriginal();
    }, duracion * 60 * 1000); // Convertir minutos a milisegundos
}

function volverAlTemaOriginal() {
    if (estadoTema.temaOriginal && estadoTema.temaTemporalActivo) {
        const config = vscode.workspace.getConfiguration();
        const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
        const notificacionesActivas = extConfig.get('notificacionesActivas', true);
        
        config.update('workbench.colorTheme', estadoTema.temaOriginal, vscode.ConfigurationTarget.Global);
        
        if (notificacionesActivas) {
            const tiempoUsado = estadoTema.fechaActivacion 
                ? Math.round((Date.now() - estadoTema.fechaActivacion.getTime()) / 60000)
                : 0;
                
            vscode.window.showInformationMessage(
                `✅ Tema original restaurado\n` +
                `Tema temporal estuvo activo por ${tiempoUsado} minutos`
            );
        }
    }

    // Limpiar estado
    if (estadoTema.timerTemaTemp) {
        clearTimeout(estadoTema.timerTemaTemp);
    }
    
    estadoTema.timerTemaTemp = undefined;
    estadoTema.temaTemporalActivo = false;
    estadoTema.fechaActivacion = undefined;
}

function mostrarEstadoTema() {
    if (!estadoTema.temaTemporalActivo) {
        vscode.window.showInformationMessage('ℹ️ No hay tema temporal activo');
        return;
    }

    const config = vscode.workspace.getConfiguration();
    const temaActual = config.get('workbench.colorTheme') as string;
    const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
    const duracion = extConfig.get('duracionMinutos', 30);
    
    const tiempoTranscurrido = estadoTema.fechaActivacion 
        ? Math.round((Date.now() - estadoTema.fechaActivacion.getTime()) / 60000)
        : 0;
    
    const tiempoRestante = Math.max(0, duracion - tiempoTranscurrido);
    
    const mensaje = `📊 Estado del Tema Temporal:\n` +
                   `• Tema actual: ${temaActual}\n` +
                   `• Tema original: ${estadoTema.temaOriginal}\n` +
                   `• Tiempo transcurrido: ${tiempoTranscurrido} min\n` +
                   `• Tiempo restante: ${tiempoRestante} min`;
    
    vscode.window.showInformationMessage(mensaje, 'Extender Tiempo', 'Volver al Original');
}

function extenderTiempoTemporal() {
    if (!estadoTema.temaTemporalActivo) {
        vscode.window.showWarningMessage('⚠️ No hay tema temporal activo para extender');
        return;
    }

    const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
    const duracionAdicional = extConfig.get('duracionMinutos', 30);
    
    // Limpiar timer actual
    if (estadoTema.timerTemaTemp) {
        clearTimeout(estadoTema.timerTemaTemp);
    }
    
    // Crear nuevo timer con tiempo adicional
    estadoTema.timerTemaTemp = setTimeout(() => {
        volverAlTemaOriginal();
    }, duracionAdicional * 60 * 1000);
    
    vscode.window.showInformationMessage(
        `⏰ Tiempo extendido por ${duracionAdicional} minutos adicionales`
    );
}

export function deactivate() {
    // Limpiar timer al desactivar
    if (estadoTema.timerTemaTemp) {
        clearTimeout(estadoTema.timerTemaTemp);
    }
    
    // Restaurar tema original al desactivar si está configurado
    const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
    const restaurarAlCerrar = extConfig.get('restaurarAlCerrar', true);
    
    if (restaurarAlCerrar && estadoTema.temaTemporalActivo && estadoTema.temaOriginal) {
        const config = vscode.workspace.getConfiguration();
        config.update('workbench.colorTheme', estadoTema.temaOriginal, vscode.ConfigurationTarget.Global);
        console.log('Tema original restaurado al desactivar extensión');
    }
} 