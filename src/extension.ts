import * as vscode from 'vscode';

interface EstadoTema {
    temaOriginal: string | undefined;
    timerTemaTemp: NodeJS.Timeout | undefined;
    temaTemporalActivo: boolean;
    fechaActivacion: Date | undefined;
    historialTemas: Array<{tema: string, fechaUso: Date, duracion: number}>;
}

interface EstadoPersistido {
    temaOriginal: string | undefined;
    temaTemporalActivo: boolean;
    fechaActivacion: string | undefined;
    temaTemporalNombre: string | undefined;
    duracionRestante: number;
}

let estadoTema: EstadoTema = {
    temaOriginal: undefined,
    timerTemaTemp: undefined,
    temaTemporalActivo: false,
    fechaActivacion: undefined,
    historialTemas: []
};

export function activate(context: vscode.ExtensionContext) {
    console.log('Extensión "cambiar-tema-temporal" está activa');

    // Recuperar estado persistido si existe
    recuperarEstadoPersistido(context);

    // Guardar el tema actual al activar la extensión si no hay estado previo
    if (!estadoTema.temaOriginal) {
        const config = vscode.workspace.getConfiguration();
        estadoTema.temaOriginal = config.get('workbench.colorTheme') as string;
    }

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

    // Comando para mostrar historial
    const mostrarHistorial = vscode.commands.registerCommand('cambiarTemaTemporal.mostrarHistorial', () => {
        mostrarHistorialTemas();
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
        mostrarHistorial,
        activarMonokai,
        activarSolarizedDark,
        activarQuietLight
    );

    // Guardar estado periódicamente
    const intervaloPersistencia = setInterval(() => {
        guardarEstadoPersistido(context);
    }, 60000); // Cada minuto

    context.subscriptions.push({
        dispose: () => clearInterval(intervaloPersistencia)
    });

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
    
    // Añadir al historial
    const duracion = extConfig.get('duracionMinutos', 30);
    estadoTema.historialTemas.push({
        tema: nombreTema,
        fechaUso: new Date(),
        duracion: duracion
    });

    // Mantener solo los últimos 50 temas en el historial
    if (estadoTema.historialTemas.length > 50) {
        estadoTema.historialTemas = estadoTema.historialTemas.slice(-50);
    }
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

function mostrarHistorialTemas() {
    if (estadoTema.historialTemas.length === 0) {
        vscode.window.showInformationMessage('📂 No hay historial de temas temporales');
        return;
    }

    const historial = estadoTema.historialTemas
        .slice(-10) // Mostrar últimos 10
        .map(item => `• ${item.tema} - ${item.fechaUso.toLocaleString()} (${item.duracion} min)`)
        .join('\n');

    vscode.window.showInformationMessage(
        `📂 Historial de Temas Temporales:\n${historial}`,
        'Limpiar Historial'
    ).then(selection => {
        if (selection === 'Limpiar Historial') {
            estadoTema.historialTemas = [];
            vscode.window.showInformationMessage('🗑️ Historial limpiado');
        }
    });
}

function guardarEstadoPersistido(context: vscode.ExtensionContext) {
    const estadoPersistido: EstadoPersistido = {
        temaOriginal: estadoTema.temaOriginal,
        temaTemporalActivo: estadoTema.temaTemporalActivo,
        fechaActivacion: estadoTema.fechaActivacion?.toISOString(),
        temaTemporalNombre: estadoTema.temaTemporalActivo 
            ? vscode.workspace.getConfiguration().get('workbench.colorTheme') as string
            : undefined,
        duracionRestante: estadoTema.fechaActivacion && estadoTema.timerTemaTemp
            ? Math.max(0, vscode.workspace.getConfiguration('cambiarTemaTemporal').get('duracionMinutos', 30) - 
                Math.round((Date.now() - estadoTema.fechaActivacion.getTime()) / 60000))
            : 0
    };

    context.globalState.update('cambiarTemaTemporal.estado', estadoPersistido);
}

function recuperarEstadoPersistido(context: vscode.ExtensionContext) {
    const estadoPersistido = context.globalState.get<EstadoPersistido>('cambiarTemaTemporal.estado');
    
    if (estadoPersistido && estadoPersistido.temaTemporalActivo) {
        estadoTema.temaOriginal = estadoPersistido.temaOriginal;
        estadoTema.temaTemporalActivo = estadoPersistido.temaTemporalActivo;
        estadoTema.fechaActivacion = estadoPersistido.fechaActivacion 
            ? new Date(estadoPersistido.fechaActivacion)
            : undefined;

        // Si queda tiempo, reactivar el timer
        if (estadoPersistido.duracionRestante > 0) {
            vscode.window.showInformationMessage(
                `🔄 Tema temporal recuperado: ${estadoPersistido.temaTemporalNombre}\n` +
                `Tiempo restante: ${estadoPersistido.duracionRestante} minutos`
            );

            estadoTema.timerTemaTemp = setTimeout(() => {
                volverAlTemaOriginal();
            }, estadoPersistido.duracionRestante * 60 * 1000);
        } else {
            // El tiempo ya expiró, restaurar inmediatamente
            volverAlTemaOriginal();
        }
    }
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

    // Nota: No podemos acceder al context aquí para guardar estado
    // El estado se guarda periódicamente durante la activación
} 