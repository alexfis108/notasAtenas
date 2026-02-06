/**
 * Módulo de gestión de estudiantes
 */

/**
 * Busca un estudiante por DNI en la hoja ESTUDIANTES
 * @param {Spreadsheet} ss - Objeto Spreadsheet
 * @param {string} dni - DNI a buscar
 * @return {Object} Datos del estudiante o error
 */
function buscarEstudiante(ss, dni) {
  try {
    const sheet = ss.getSheetByName(CONFIG.SHEETS.ESTUDIANTES);
    if (!sheet) {
      return { error: "No se encontró la hoja de estudiantes" };
    }
    
    const data = sheet.getDataRange().getValues();
    const dniBusqueda = dni.toString().trim();
    
    // Extraer columna DNI (índice 4) y buscar
    const dnis = data.slice(1).map(row => 
      row[4] ? row[4].toString().trim() : ""
    );
    
    const filaIdx = dnis.findIndex(dniFila => dniFila === dniBusqueda);
    
    if (filaIdx === -1) {
      return { error: "El DNI consultado no existe en la base de datos." };
    }
    
    const fila = data[filaIdx + 1]; // +1 por header
    
    return {
      id: fila[0].toString().trim(),
      nombreCompleto: `${fila[3]} ${fila[1]} ${fila[2]}`.trim(),
      dni: dniBusqueda,
      grado: fila[5],
      nivel: fila[6].toString().toUpperCase().trim(),
      cancelado: fila[11]
    };
    
  } catch (e) {
    Logger.log(`Error en buscarEstudiante: ${e.message}`);
    return { error: "Error al buscar estudiante" };
  }
}

/**
 * Valida formato de DNI peruano
 * @param {string} dni - DNI a validar
 * @return {boolean} True si es válido
 */
function validarDNI(dni) {
  const dniStr = dni.toString().trim();
  return /^\d{8}$/.test(dniStr);
}
