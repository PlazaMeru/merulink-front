import { EVENT_CAT } from "../eventConfig";

//*** Mapeo Banking array
// El año viaja en el body para que el backend reemplace solo las fechas de ese año
export const mapBankingEventToBackend = (eventsArray, year) => {
  return {
    year: Number(year),
    category_key: EVENT_CAT.B_MONDAYS.key,

    events: eventsArray.map((event) => ({
      title: event.title,
      start: event.start + 'T00:00:00',
      end: null, 
      all_day: true,

      extended_props: {
        status: 'Creado',
        description: `Feriado Bancario - Año ${year}`,
      },
    })),
  };
}