// Capitalizar fechas en español
export function capitalizeDateString(dateString) {
  if (!dateString) return '';
  
  // Preposiciones y palabras que NO se capitalizan (excepto si son la primera palabra)
  const noCapitalize = ['de', 'del', 'y', 'la', 'el', 'en', 'a', 'por', 'para', 'con', 'sin'];
  const words = dateString.split(/\s+/);
  
  // Capitalizar cada palabra según las reglas
  const capitalized = words.map((word, index) => {
    // Si es la primera palabra, siempre capitalizar
    if (index === 0) {
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }
    
    // Si es una preposición en minúscula, mantenerla en minúscula
    const lowerWord = word.toLowerCase();
    if (noCapitalize.includes(lowerWord)) {
      return lowerWord;
    }
    
    // Para otras palabras, capitalizar solo la primera letra
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
  
  return capitalized.join(' ');
}

// Normalizar fecha (solo año, mes, día, sin horas)
export function normalizeDate(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Devolver fecha como cadena
export function normalizeDateToString(date) {
  const normalizedDate = normalizeDate(date);
  return normalizedDate.toLocaleDateString();
}

// Obtener fecha de hoy normalizada
export function getTodayNormalized() {
  return normalizeDate(new Date());
}

// Devolver fecha en formato ISO (YYYY-MM-DDTHH:MM:SS)
export function formatDateToEvent(dateEvent, timeEvent) {
  const datePart = new Date(dateEvent).toISOString().split('T')[0];
  const timePart = timeEvent ? `${timeEvent}:00` : "00:00:00";

  return `${datePart}T${timePart}`;
}

export function divideDateTime(isoString) {
  if (!isoString) return { date: null, time: null };

  const [date, fullTime] = isoString.split('T');
  const time = fullTime ? fullTime.substring(0, 5) : '';

  return { date, time };
};

// Calcular NextHour (HH:mm)
export function getNextHour(startTime) {
  if (!startTime) return "";

  let [hours, minutes] = startTime.split(':').map(Number);

  // Sumamos una hora
  hours = (hours + 1) % 24;

  // Formateamos (HH:mm)
  const nextHoursStr = hours.toString().padStart(2, '0');
  const minutesStr = minutes.toString().padStart(2, '0');

  return `${nextHoursStr}:${minutesStr}`;
};

// Obtiene todos los lunes de un año dado
export function generateMondays (year) {
  const mondays = [];

  // Empieza el 1 de enero del año seleccionado
  let date = new Date(year, 0, 1);

  // Busca el primer lunes del año
  while (date.getDay() !== 1) {
    date.setDate(date.getDate() + 1);
  }

  while (date.getFullYear() === year) {
    mondays.push(new Date(date));
    date.setDate(date.getDate() + 7);
  }
  return mondays;
};

// Años disponibles para Lunes Bancarios: el actual y el siguiente
export function getBankingYearOptions (baseYear = new Date().getFullYear()) {
  return [baseYear, baseYear + 1];
};

// Valida el año de la URL para Lunes Bancarios (si no es válido usa el año actual)
export function resolveBankingYear (rawYear, baseYear = new Date().getFullYear()) {
  const year = Number.parseInt(rawYear, 10);
  return getBankingYearOptions(baseYear).includes(year) ? year : baseYear;
};

// Retorna "08-01-2026"
export function normalizeDateDDMMYYY(date) {
  if (!date) return '';

  // Cambio para que acepte string
  const dateObj = typeof date === 'string' ? new Date(date + 'T00:00:00') : date;

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  return `${day}-${month}-${year}`;
}

// Devolver hora en formato AM/PM
export function formatTimeTo12H(timeString) {
  if (!timeString) return '';

  // Soporta formatos "HH:mm:ss" o "HH:mm"
  let [hours, minutes] = timeString.split(':').map(Number);
  
  const ampm = hours >= 12 ? 'PM' : 'AM';
  
  hours = hours % 12;
  hours = hours ? hours : 12; // El número 0 debe ser 12
  
  const strMinutes = minutes.toString().padStart(2, '0');
  
  return `${hours}:${strMinutes} ${ampm}`;
}