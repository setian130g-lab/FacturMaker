# Instrucciones de la Plantilla de Factura Inteligente

¡Hola Sebas! He creado esta carpeta con todos los archivos de tu proyecto de facturación.

## Contenido de la Carpeta

1. **[index.html](file:///C:/Users/Usuario/sebas%20projects/index.html)**: El archivo principal. Ábrelo en cualquier navegador web para usar la plantilla.
2. **[styles.css](file:///C:/Users/Usuario/sebas%20projects/styles.css)**: Los estilos de diseño visual (pantalla) y la optimización para que al imprimir o guardar en PDF no se muestren los botones del panel de control ni las opciones de edición.
3. **[script.js](file:///C:/Users/Usuario/sebas%20projects/script.js)**: La lógica en Javascript para calcular subtotales, IVA (10%, 21% o Exento) e importes automáticamente, además de añadir/eliminar líneas y guardar borradores.

---

## Cómo usar el programa actual (Versión Web)

- **Editar datos**: Haz clic en cualquier bloque de texto (datos del emisor, del cliente, número de factura o el cuadro de concepto general de actividad) y escribe directamente.
- **Materiales**: Modifica la descripción, cantidad y precio unitario en la tabla. El total de cada línea se multiplicará solo.
- **IVA**: Alterna entre el **21%** y el **10%** en el Panel de Control lateral para recalcular el IVA y el importe final al instante.
- **Añadir/Eliminar líneas**: Usa el botón **"Añadir Línea / Material"** o el icono de papelera al final de cada fila.
- **Guardar Borrador**: Presiona **"Guardar Borrador"** para almacenar los datos en tu navegador actual. Si cierras la ventana y la vuelves a abrir, tus datos seguirán ahí.
- **Exportar / Guardar en PDF**: Haz clic en **"Imprimir / Guardar PDF"** (o pulsa `Ctrl + P`) en tu teclado. En el menú de impresión, selecciona **"Guardar como PDF"** para generar la factura lista para enviar.

---

## Cómo convertirlo en un Programa de PC (.exe)

En el futuro, cuando quieras convertir esta plantilla web en un programa instalable nativo de Windows (un `.exe` de escritorio que no requiera abrir el navegador), tienes las siguientes opciones principales:

### Opción A: Usar Tauri (Recomendado)
Es la opción moderna y súper ligera. Produce ejecutables pequeños que consumen muy poca RAM.
1. Instala Node.js y Rust en tu ordenador.
2. En esta misma carpeta, inicializa Tauri ejecutando en la terminal:
   ```bash
   npm create tauri-app@latest
   ```
3. Indica que use tus archivos existentes (`index.html`, `styles.css`, `script.js`).
4. Compila ejecutando:
   ```bash
   npm run tauri build
   ```
   Esto generará un archivo `.exe` en la carpeta del proyecto.

### Opción B: Usar Electron (El estándar clásico)
Es el que usan programas como VS Code o Discord.
1. Instala Node.js en tu PC.
2. En la terminal dentro de esta carpeta ejecuta:
   ```bash
   npm init -y
   npm install electron --save-dev
   ```
3. Crea un archivo de entrada de JavaScript (por ejemplo, `main.js`):
   ```javascript
   const { app, BrowserWindow } = require('electron');
   app.whenReady().then(() => {
     const win = new BrowserWindow({ width: 1200, height: 800 });
     win.loadFile('index.html');
   });
   ```
4. Agrega `"main": "main.js"` y `"start": "electron ."` en tu archivo `package.json`.
5. Ejecuta `npm start` para probar el programa de escritorio. Para crear el instalador final, se utiliza la herramienta `electron-builder`.
