/**
 * Módulo de gestión de notas académicas
 */

/**
 * Obtiene el reporte de notas de un estudiante
 * @param {Spreadsheet} ss - Objeto Spreadsheet
 * @param {Object} estudiante - Datos del estudiante
 * @param {Object} cursosMap - Diccionario de cursos
 * @return {Object} Reporte de notas o error
 */
function obtenerNotas(ss, estudiante, cursosMap) {
  try {
    const nombreHoja = (estudiante.nivel === 'S') 
      ? CONFIG.SHEETS.NOTAS_SECUNDARIA 
      : CONFIG.SHEETS.NOTAS_PRIMARIA;
    
    const sheet = ss.getSheetByName(nombreHoja);
    if (!sheet) {
      return { error: `No se encontró la hoja: ${nombreHoja}` };
    }
    
    const data = sheet.getDataRange().getValues();
    const reporte = {};
    let conteoNotas = 0;
    
    // Extraer IDs de estudiantes y filtrar
    const idsEstudiantes = data.slice(1).map(row => 
      row[1] ? row[1].toString().trim() : ""
    );
    
    const indices = idsEstudiantes
      .map((id, idx) => id === estudiante.id ? idx + 1 : -1)
      .filter(idx => idx !== -1);
    
    // Procesar cada fila de notas
    indices.forEach(idx => {
      const fila = data[idx];
      const idCurso = fila[3] ? fila[3].toString().trim() : "";
      const nombreCurso = cursosMap[idCurso] || `Curso ID: ${idCurso}`;
      const bimestre = fila[6] ? fila[6].toString().trim() : "Sin Bimestre";
      
      if (!reporte[bimestre]) {
        reporte[bimestre] = [];
      }
      
      const limite = (estudiante.nivel === 'S') ? 21 : 16;
      const notasArray = fila.slice(7, limite).map(n => n === "" ? "-" : n);
      
      reporte[bimestre].push({
        curso: nombreCurso,
        notas: notasArray
      });
      
      conteoNotas++;
    });
    
    if (conteoNotas === 0) {
      return { error: "Estudiante encontrado, pero no tiene notas registradas." };
    }
    
    return { data: reporte };
    
  } catch (e) {
    Logger.log(`Error en obtenerNotas: ${e.message}`);
    return { error: "Error al obtener notas" };
  }
}
