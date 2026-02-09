


/**
 * Sistema de Consulta de Notas Escolares
 * @author Tu Nombre
 * @version 2.0.0
 */

const CONFIG = {
  ID_SHEET: "1yTkOjPIojz8ArexX5OMgIfUoqZiehRDhhBRws5gOTfM",
  CACHE_DURATION: 21600, // 6 horas en segundos
  SHEETS: {
    ESTUDIANTES: "ESTUDIANTES",
    CURSOS: "CURSOS",
    NOTAS_PRIMARIA: "NOTASP",
    NOTAS_SECUNDARIA: "NOTASS"
  }
};

/**
 * Punto de entrada de la aplicación web
 * @return {HtmlOutput} Página HTML renderizada
 */
/**
 * Punto de entrada de la aplicación web
 */
function doGet() {
try {
    return HtmlService.createTemplateFromFile('frontend/Index')
      .evaluate()
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .setTitle('Consulta de Notas - Atenas');
  } catch (error) {
    console.error('Error en doGet:', error);
    return HtmlService.createHtmlOutput(`
      <h1>Error</h1>
      <p>No se pudo cargar la aplicación: ${error.message}</p>
    `);
  }
}


/**
 * Incluye archivos HTML/CSS/JS en el template
 * @param {string} filename - Nombre del archivo a incluir
 * @return {string} Contenido del archivo
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Controlador principal de consulta de notas
 * @param {string} dni - DNI del estudiante a consultar
 * @return {Object} Resultado con datos del estudiante o error
 */
function consultarNotas(dni) {
  try {
    // Validar DNI antes de buscar
    if (!dni || dni.toString().trim().length !== 8) {
      return { error: "DNI inválido. Debe tener 8 dígitos." };
    }
    
    const ss = SpreadsheetApp.openById(CONFIG.ID_SHEET);
    
    // 1. Buscar estudiante
    const estudiante = buscarEstudiante(ss, dni);
    if (estudiante.error) return estudiante;
    
    // 2. Validar datos mínimos del estudiante
    if (!estudiante.id || !estudiante.nivel) {
      return { error: "Datos del estudiante incompletos en la base de datos." };
    }
    
    // 3. Validar estado de pagos
    if (String(estudiante.cancelado) !== "1") {
      return { error: "El Estudiante no está al día en sus pagos." };
    }
    
    // 4. Obtener catálogo de cursos (con cache)
    const cursosMap = obtenerCursos(ss);
    
    // 5. Obtener notas del estudiante
    const reporte = obtenerNotas(ss, estudiante, cursosMap);
    if (reporte.error) return reporte;
    
    return { 
      estudiante: estudiante, 
      reporte: reporte.data, 
      nivel: estudiante.nivel 
    };
    
  } catch (e) {
    Logger.log(`Error en consultarNotas: ${e.message}\n${e.stack}`);
    return { error: `Error técnico: ${e.message}` };
  }
}
