/**
 * Módulo de gestión de cache
 */

/**
 * Obtiene el catálogo de cursos (con cache)
 * @param {Spreadsheet} ss - Objeto Spreadsheet
 * @return {Object} Diccionario de cursos {id: nombre}
 */
function obtenerCursos(ss) {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'cursosMap';
  
  // Intentar obtener del cache
  const cached = cache.get(cacheKey);
  if (cached !== null) {
    try {
      return JSON.parse(cached);
    } catch (e) {
      Logger.log(`Error al parsear cache: ${e.message}`);
    }
  }
  
  // Si no está en cache, cargar desde hoja
  const cursosMap = cargarCursosDesdeHoja(ss);
  
  // Guardar en cache (6 horas)
  try {
    cache.put(cacheKey, JSON.stringify(cursosMap), CONFIG.CACHE_DURATION);
  } catch (e) {
    Logger.log(`Error al guardar cache: ${e.message}`);
  }
  
  return cursosMap;
}

/**
 * Carga cursos desde la hoja de cálculo
 * @param {Spreadsheet} ss - Objeto Spreadsheet
 * @return {Object} Diccionario de cursos
 */
function cargarCursosDesdeHoja(ss) {
  const sheet = ss.getSheetByName(CONFIG.SHEETS.CURSOS);
  if (!sheet) {
    Logger.log("Advertencia: No se encontró hoja CURSOS");
    return {};
  }
  
  const data = sheet.getDataRange().getValues();
  const cursosMap = {};
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0]) {
      const idCurso = data[i][0].toString().trim();
      const nombreCurso = data[i][1];
      cursosMap[idCurso] = nombreCurso;
    }
  }
  
  return cursosMap;
}

/**
 * Limpia toda la cache del script
 */
function limpiarCache() {
  CacheService.getScriptCache().removeAll();
  Logger.log("Cache limpiada exitosamente");
}
