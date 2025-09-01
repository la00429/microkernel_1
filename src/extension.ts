import * as vscode from 'vscode';

let temaOriginal: string | undefined;
let timerTemaTemp: NodeJS.Timeout | undefined;

export function activate(context: vscode.ExtensionContext) {
    console.log('Extensión "cambiar-tema-temporal" está activa');

    // Guardar el tema actual al activar la extensión
    const config = vscode.workspace.getConfiguration();
    temaOriginal = config.get('workbench.colorTheme') as string;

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

    context.subscriptions.push(activarTemaOscuro, activarTemaClaro, volverTemaOriginal);
}

function activarTemaTemporal(tipoTema: 'oscuro' | 'claro') {
    const config = vscode.workspace.getConfiguration();
    const extConfig = vscode.workspace.getConfiguration('cambiarTemaTemporal');
    
    // Guardar tema actual si no está guardado
    if (!temaOriginal) {
        temaOriginal = config.get('workbench.colorTheme') as string;
    }

    // Limpiar timer anterior si existe
    if (timerTemaTemp) {
        clearTimeout(timerTemaTemp);
    }

    // Obtener el tema a aplicar
    const temaNuevo = tipoTema === 'oscuro' 
        ? extConfig.get('temaOscuro', 'Default Dark+')
        : extConfig.get('temaClaro', 'Default Light+');

    // Cambiar al tema temporal
    config.update('workbench.colorTheme', temaNuevo, vscode.ConfigurationTarget.Global);
    
    const duracion = extConfig.get('duracionMinutos', 30);
    vscode.window.showInformationMessage(`Tema ${tipoTema} activado por ${duracion} minutos`);

    // Configurar timer para volver al tema original
    timerTemaTemp = setTimeout(() => {
        volverAlTemaOriginal();
    }, duracion * 60 * 1000); // Convertir minutos a milisegundos
}

function volverAlTemaOriginal() {
    if (temaOriginal) {
        const config = vscode.workspace.getConfiguration();
        config.update('workbench.colorTheme', temaOriginal, vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage('Tema original restaurado');
    }

    // Limpiar timer
    if (timerTemaTemp) {
        clearTimeout(timerTemaTemp);
        timerTemaTemp = undefined;
    }
}

export function deactivate() {
    // Limpiar timer al desactivar
    if (timerTemaTemp) {
        clearTimeout(timerTemaTemp);
    }
} 