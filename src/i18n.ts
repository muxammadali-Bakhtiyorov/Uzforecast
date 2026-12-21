export type Language = 'en' | 'ru' | 'uz';

export const LANGUAGE_STORAGE_KEY = 'uzforecast_lang';

export const LANGUAGE_OPTIONS: { code: Language; label: string; nativeName: string }[] = [
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'ru', label: 'RU', nativeName: 'Русский' },
  { code: 'uz', label: 'UZ', nativeName: 'O‘zbekcha' },
];

export interface Translations {
  appName: string;
  tagline: string;
  footerSource: string;
  liveStatus: string;

  // Navigation tabs
  tabs: {
    dashboard: string;
    dashboardShort: string;
    map: string;
    mapShort: string;
    historical: string;
    historicalShort: string;
  };

  // Controls
  controls: {
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    refresh: string;
    refreshAria: string;
    noLocations: (query: string) => string;
    geocodingFailed: string;
    lightModeAria: string;
    darkModeAria: string;
    tempUnitAria: string;
    languageAria: string;
    observed: string;
    elevationUnit: string;
    exportCsv: string;
    downloadCsv: string;
    retry: string;
    reloadMap: string;
  };

  // City presets
  cities: Record<string, { name: string; region: string; country: string }>;

  // Time ranges
  ranges: {
    '24h': string;
    '72h': string;
    '7d': string;
    '10d': string;
  };

  // Months & Weekdays
  months: string[];
  weekdays: string[];
  today: string;

  // Pressure states
  pressureStates: {
    high: string;
    low: string;
    standard: string;
  };

  // WMO weather codes
  weather: {
    clearSky: string;
    mainlyClear: string;
    partlyCloudy: string;
    overcast: string;
    fog: string;
    drizzle: string;
    freezingDrizzle: string;
    rain: string;
    freezingRain: string;
    snowfall: string;
    snowGrains: string;
    rainShowers: string;
    snowShowers: string;
    thunderstorm: string;
    thunderstormHail: string;
    variable: string;
  };

  // Cardinal wind directions
  cardinals: Record<string, string>;

  // KPI strip
  kpi: {
    temperature: string;
    highShort: string;
    lowShort: string;
    feelsLike: string;
    vsAirTemp: string;
    humidity: string;
    dewPoint: string;
    precipitation: string;
    snowDepth: string;
    wind10m: string;
    pressureMsl: string;
    cloudCover: string;
  };

  // Live Dashboard charts
  dashboard: {
    meteogramTitle: string;
    meteogramSubtitle: string;
    panel1Title: string;
    panel2Title: string;
    panel3Title: string;
    seriesTemp2m: string;
    seriesFeelsLike: string;
    seriesDewPoint: string;
    seriesHumidity: string;
    seriesPrecipProb: string;
    seriesRain: string;
    seriesSnowfall: string;
    seriesSnowDepth: string;
    seriesSnowDepthAxis: string;
    outlookTitle: string;
    outlookSubtitle: string;
    forecastErrorTitle: (city: string) => string;
    forecastErrorDefault: string;
    loadingLabel: string;
    unitRain: string;
    unitSnow: string;
  };

  // Synoptic Map (ECMWF Embed)
  map: {
    title: string;
    subtitle: string;
    domainLabel: string;
    overlays: {
      rain: string;
      temp: string;
      pressure: string;
      wind: string;
      gh: string;
    };
    loadingText: string;
    errorTitle: string;
    errorMessage: string;
    modelNote: string;
    openWindyExternal: string;
  };

  // Historical & Analysis
  historical: {
    title: string;
    subtitleLoaded: (start: string, end: string, count: string) => string;
    subtitleDefault: (city: string) => string;
    loadingText: (year: number, city: string) => string;
    errorTitle: (year: number) => string;
    errorDefault: string;
    compareTempTitle: (month: string, year: number) => string;
    compareHumTitle: (month: string, year: number) => string;
    comparePrecipTitle: (month: string, year: number) => string;
    vsWord: string;
    rainLabel: string;
    snowLabel: string;
    panelThermalTitle: string;
    panelHumidityTitle: string;
    panelHumiditySub: string;
    panelPrecipTitle: string;
    meanTempSeries: string;
    meanHumiditySeries: string;
    rainTotalSeries: string;
    snowTotalSeries: string;
    rainAxisHint: string;
    snowAxisHint: string;
    tableTitle: (year: number) => string;
    tableSubtitle: (city: string) => string;
    tableHeaders: {
      variable: string;
      count: string;
      mean: string;
      median: string;
      min: string;
      max: string;
      stdDev: string;
    };
    vars: {
      temperature_2m: string;
      apparent_temperature: string;
      dew_point_2m: string;
      relative_humidity_2m: string;
      rain: string;
      snowfall: string;
      snow_depth_cm: string;
    };
  };

  // CSV Headers
  csv: {
    timestamp: string;
    temperature: (u: string) => string;
    apparent: (u: string) => string;
    dewPoint: (u: string) => string;
    humidity: string;
    precipProb: string;
    rain: string;
    snowfall: string;
    snowDepth: string;
    pressure: string;
    windSpeed: string;
  };

  // Generic errors
  errors: {
    defaultTitle: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'UzForecast',
    tagline: 'Real-time meteorological telemetry & synoptic forecasting for Uzbekistan and Central Asia',
    footerSource: 'Data: Open-Meteo Forecast & ERA5 Archive · ECMWF via Windy',
    liveStatus: 'Live',
    tabs: {
      dashboard: 'Live Dashboard',
      dashboardShort: 'Live',
      map: 'Synoptic Map',
      mapShort: 'Map',
      historical: 'Historical & Analysis',
      historicalShort: 'History',
    },
    controls: {
      searchPlaceholder: 'Search any city worldwide...',
      searchAria: 'Search city location',
      clearSearchAria: 'Clear search',
      refresh: 'Refresh',
      refreshAria: 'Refresh forecast data',
      noLocations: (q) => `No locations found for “${q}”.`,
      geocodingFailed: 'Geocoding lookup failed',
      lightModeAria: 'Switch to light mode',
      darkModeAria: 'Switch to dark mode',
      tempUnitAria: 'Temperature unit',
      languageAria: 'Language selector',
      observed: 'Observed',
      elevationUnit: 'm ASL',
      exportCsv: 'Export CSV',
      downloadCsv: 'Download CSV',
      retry: 'Retry',
      reloadMap: 'Reload map',
    },
    cities: {
      tashkent: { name: 'Tashkent', region: 'Tashkent Region', country: 'Uzbekistan' },
      samarkand: { name: 'Samarkand', region: 'Samarkand Region', country: 'Uzbekistan' },
      bukhara: { name: 'Bukhara', region: 'Bukhara Region', country: 'Uzbekistan' },
      shahrisabz: { name: 'Shahrisabz', region: 'Qashqadaryo', country: 'Uzbekistan' },
      fergana: { name: 'Fergana', region: 'Fergana Valley', country: 'Uzbekistan' },
      nukus: { name: 'Nukus', region: 'Karakalpakstan', country: 'Uzbekistan' },
    },
    ranges: {
      '24h': '24H',
      '72h': '72H',
      '7d': '7 Days',
      '10d': '10 Days',
    },
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    today: 'Today',
    pressureStates: {
      high: 'High pressure',
      low: 'Low pressure',
      standard: 'Standard MSL',
    },
    weather: {
      clearSky: 'Clear Sky',
      mainlyClear: 'Mainly Clear',
      partlyCloudy: 'Partly Cloudy',
      overcast: 'Overcast',
      fog: 'Fog / Rime',
      drizzle: 'Drizzle',
      freezingDrizzle: 'Freezing Drizzle',
      rain: 'Rain',
      freezingRain: 'Freezing Rain',
      snowfall: 'Snowfall',
      snowGrains: 'Snow Grains',
      rainShowers: 'Rain Showers',
      snowShowers: 'Snow Showers',
      thunderstorm: 'Thunderstorm',
      thunderstormHail: 'Storm with Hail',
      variable: 'Variable',
    },
    cardinals: {
      N: 'N', NNE: 'NNE', NE: 'NE', ENE: 'ENE',
      E: 'E', ESE: 'ESE', SE: 'SE', SSE: 'SSE',
      S: 'S', SSW: 'SSW', SW: 'SW', WSW: 'WSW',
      W: 'W', WNW: 'WNW', NW: 'NW', NNW: 'NNW',
    },
    kpi: {
      temperature: 'Temperature',
      highShort: 'H',
      lowShort: 'L',
      feelsLike: 'Feels Like',
      vsAirTemp: 'vs air temp',
      humidity: 'Humidity',
      dewPoint: 'Dew point',
      precipitation: 'Precipitation',
      snowDepth: 'Snow depth',
      wind10m: 'Wind 10m',
      pressureMsl: 'MSL Pressure',
      cloudCover: 'cloud',
    },
    dashboard: {
      meteogramTitle: 'Synchronized Hourly Meteogram',
      meteogramSubtitle: 'Hover any panel to inspect synchronized values across thermal, moisture, and precipitation layers.',
      panel1Title: 'Temperature, Apparent Temp & Dew Point',
      panel2Title: 'Relative Humidity & Precipitation Probability',
      panel3Title: 'Hourly Rain, Snowfall & Snow Depth',
      seriesTemp2m: 'Temperature 2m',
      seriesFeelsLike: 'Feels Like',
      seriesDewPoint: 'Dew Point 2m',
      seriesHumidity: 'Relative Humidity',
      seriesPrecipProb: 'Precip Probability',
      seriesRain: 'Rain',
      seriesSnowfall: 'Snowfall',
      seriesSnowDepth: 'Snow Depth',
      seriesSnowDepthAxis: 'Snow Depth (cm, right)',
      outlookTitle: '10-Day Daily Outlook',
      outlookSubtitle: 'Daily min/max',
      forecastErrorTitle: (city) => `Failed to load forecast for ${city}`,
      forecastErrorDefault: 'Network error while fetching Open-Meteo forecast.',
      loadingLabel: 'Loading meteorological forecast...',
      unitRain: 'mm',
      unitSnow: 'cm',
    },
    map: {
      title: 'ECMWF Synoptic Map',
      subtitle: 'Live global atmospheric model centered on Uzbekistan & Central Asia.',
      domainLabel: 'Domain: 38°–48°N, 55°–75°E',
      overlays: {
        rain: 'Rain & Thunder',
        temp: 'Temperature',
        pressure: 'Pressure (MSL)',
        wind: 'Wind Stream',
        gh: '500 hPa Height',
      },
      loadingText: 'Initializing ECMWF synoptic viewer...',
      errorTitle: 'Map viewer could not be loaded',
      errorMessage: 'The embedded ECMWF synoptic frame took too long to respond or was blocked by the network.',
      modelNote: 'ECMWF model · Centered on selected city',
      openWindyExternal: 'Open directly',
    },
    historical: {
      title: 'Historical Climatology & Statistical Analysis',
      subtitleLoaded: (start, end, count) => `Open-Meteo ERA5 Archive · ${start} to ${end} (${count} hourly records)`,
      subtitleDefault: (city) => `Open-Meteo ERA5 Reanalysis · ${city}`,
      loadingText: (year, city) => `Loading ${year} hourly archive for ${city}...`,
      errorTitle: (year) => `Unable to load ${year} archive`,
      errorDefault: 'Failed to load historical archive from Open-Meteo.',
      compareTempTitle: (month, year) => `Live Temp vs. ${month} ${year} Mean`,
      compareHumTitle: (month, year) => `Live Humidity vs. ${month} ${year} Mean`,
      comparePrecipTitle: (month, year) => `${month} ${year} Total Precipitation`,
      vsWord: 'vs',
      rainLabel: 'mm rain',
      snowLabel: 'cm snow',
      panelThermalTitle: 'Monthly Mean Thermal Profile',
      panelHumidityTitle: 'Monthly Mean Relative Humidity',
      panelHumiditySub: 'Relative Humidity (%) · 0–100% scale',
      panelPrecipTitle: 'Monthly Rain vs. Snowfall Totals',
      meanTempSeries: 'Mean Temp',
      meanHumiditySeries: 'Mean Humidity',
      rainTotalSeries: 'Rain Total',
      snowTotalSeries: 'Snowfall Total',
      rainAxisHint: 'Rain (mm, left)',
      snowAxisHint: 'Snowfall (cm, right)',
      tableTitle: (year) => `Summary Statistics (${year})`,
      tableSubtitle: (city) => `Hourly distribution metrics · ${city}`,
      tableHeaders: {
        variable: 'Variable',
        count: 'Count',
        mean: 'Mean',
        median: 'Median',
        min: 'Min',
        max: 'Max',
        stdDev: 'Std Dev',
      },
      vars: {
        temperature_2m: 'Temperature 2m',
        apparent_temperature: 'Apparent Temp',
        dew_point_2m: 'Dew Point 2m',
        relative_humidity_2m: 'Relative Humidity',
        rain: 'Hourly Rain',
        snowfall: 'Hourly Snowfall',
        snow_depth_cm: 'Snow Depth',
      },
    },
    csv: {
      timestamp: 'Timestamp',
      temperature: (u) => `Temperature (${u})`,
      apparent: (u) => `Apparent Temperature (${u})`,
      dewPoint: (u) => `Dew Point (${u})`,
      humidity: 'Relative Humidity (%)',
      precipProb: 'Precipitation Probability (%)',
      rain: 'Rain (mm)',
      snowfall: 'Snowfall (cm)',
      snowDepth: 'Snow Depth (cm)',
      pressure: 'MSL Pressure (hPa)',
      windSpeed: 'Wind Speed (km/h)',
    },
    errors: {
      defaultTitle: 'Unable to load meteorological data',
    },
  },

  ru: {
    appName: 'UzForecast',
    tagline: 'Метеорологическая телеметрия и синоптический прогноз в реальном времени для Узбекистана и Центральной Азии',
    footerSource: 'Данные: Open-Meteo Forecast и архив ERA5 · ECMWF (Windy)',
    liveStatus: 'Онлайн',
    tabs: {
      dashboard: 'Обзор погоды',
      dashboardShort: 'Обзор',
      map: 'Синоптическая карта',
      mapShort: 'Карта',
      historical: 'Архив и анализ',
      historicalShort: 'Архив',
    },
    controls: {
      searchPlaceholder: 'Поиск любого города мира...',
      searchAria: 'Поиск города',
      clearSearchAria: 'Очистить поиск',
      refresh: 'Обновить',
      refreshAria: 'Обновить данные прогноза',
      noLocations: (q) => `По запросу «${q}» ничего не найдено.`,
      geocodingFailed: 'Ошибка поиска города',
      lightModeAria: 'Включить светлую тему',
      darkModeAria: 'Включить тёмную тему',
      tempUnitAria: 'Единицы температуры',
      languageAria: 'Выбор языка',
      observed: 'Наблюдение',
      elevationUnit: 'м н.у.м.',
      exportCsv: 'Экспорт CSV',
      downloadCsv: 'Скачать CSV',
      retry: 'Повторить',
      reloadMap: 'Перезагрузить карту',
    },
    cities: {
      tashkent: { name: 'Ташкент', region: 'Ташкентская обл.', country: 'Узбекистан' },
      samarkand: { name: 'Самарканд', region: 'Самаркандская обл.', country: 'Узбекистан' },
      bukhara: { name: 'Бухара', region: 'Бухарская обл.', country: 'Узбекистан' },
      shahrisabz: { name: 'Шахрисабз', region: 'Кашкадарья', country: 'Узбекистан' },
      fergana: { name: 'Фергана', region: 'Ферганская долина', country: 'Узбекистан' },
      nukus: { name: 'Нукус', region: 'Каракалпакстан', country: 'Узбекистан' },
    },
    ranges: {
      '24h': '24 ч',
      '72h': '72 ч',
      '7d': '7 дней',
      '10d': '10 дней',
    },
    months: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    weekdays: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    today: 'Сегодня',
    pressureStates: {
      high: 'Высокое давление',
      low: 'Низкое давление',
      standard: 'Норма (ур. моря)',
    },
    weather: {
      clearSky: 'Ясно',
      mainlyClear: 'Преим. ясно',
      partlyCloudy: 'Переменная облачность',
      overcast: 'Пасмурно',
      fog: 'Туман / изморозь',
      drizzle: 'Морось',
      freezingDrizzle: 'Ледяная морось',
      rain: 'Дождь',
      freezingRain: 'Ледяной дождь',
      snowfall: 'Снегопад',
      snowGrains: 'Снежные зёрна',
      rainShowers: 'Ливень',
      snowShowers: 'Снежные ливни',
      thunderstorm: 'Гроза',
      thunderstormHail: 'Гроза с градом',
      variable: 'Переменная погода',
    },
    cardinals: {
      N: 'С', NNE: 'ССВ', NE: 'СВ', ENE: 'ВСВ',
      E: 'В', ESE: 'ВЮВ', SE: 'ЮВ', SSE: 'ЮЮВ',
      S: 'Ю', SSW: 'ЮЮЗ', SW: 'ЮЗ', WSW: 'ЗЮЗ',
      W: 'З', WNW: 'ЗСЗ', NW: 'СЗ', NNW: 'ССЗ',
    },
    kpi: {
      temperature: 'Температура',
      highShort: 'М',
      lowShort: 'Н',
      feelsLike: 'Ощущается как',
      vsAirTemp: 'к темп. воздуха',
      humidity: 'Влажность',
      dewPoint: 'Точка росы',
      precipitation: 'Осадки',
      snowDepth: 'Покров снега',
      wind10m: 'Ветер 10м',
      pressureMsl: 'Давление',
      cloudCover: 'облачность',
    },
    dashboard: {
      meteogramTitle: 'Синхронизированная почасовая метеограмма',
      meteogramSubtitle: 'Наведите курсор на любой график для синхронного сравнения температуры, влажности и осадков.',
      panel1Title: 'Температура, ощущаемая и точка росы',
      panel2Title: 'Относительная влажность и вероятность осадков',
      panel3Title: 'Дождь, снегопад и высота снежного покрова',
      seriesTemp2m: 'Температура 2м',
      seriesFeelsLike: 'Ощущается как',
      seriesDewPoint: 'Точка росы 2м',
      seriesHumidity: 'Влажность',
      seriesPrecipProb: 'Вероятность осадков',
      seriesRain: 'Дождь',
      seriesSnowfall: 'Снегопад',
      seriesSnowDepth: 'Снежный покров',
      seriesSnowDepthAxis: 'Снежный покров (см, справа)',
      outlookTitle: 'Прогноз на 10 дней',
      outlookSubtitle: 'Мин/макс за сутки',
      forecastErrorTitle: (city) => `Не удалось загрузить прогноз для ${city}`,
      forecastErrorDefault: 'Ошибка сети при запросе данных Open-Meteo.',
      loadingLabel: 'Загрузка метеорологического прогноза...',
      unitRain: 'мм',
      unitSnow: 'см',
    },
    map: {
      title: 'Синоптическая карта ECMWF',
      subtitle: 'Интерактивная глобальная модель атмосферы над Узбекистаном и Центральной Азией.',
      domainLabel: 'Охват: 38°–48° с.ш., 55°–75° в.д.',
      overlays: {
        rain: 'Осадки и грозы',
        temp: 'Температура',
        pressure: 'Давление (ур. моря)',
        wind: 'Ветер',
        gh: 'Геопотенциал 500 гПа',
      },
      loadingText: 'Загрузка синоптической карты ECMWF...',
      errorTitle: 'Не удалось загрузить карту',
      errorMessage: 'Встроенная карта ECMWF не ответила вовремя или была заблокирована сетью.',
      modelNote: 'Модель ECMWF · Центр по выбранному городу',
      openWindyExternal: 'Открыть отдельно',
    },
    historical: {
      title: 'Климатология и статистический анализ',
      subtitleLoaded: (start, end, count) => `Архив Open-Meteo ERA5 · с ${start} по ${end} (${count} почасовых записей)`,
      subtitleDefault: (city) => `Реанализ Open-Meteo ERA5 · ${city}`,
      loadingText: (year, city) => `Загрузка почасового архива за ${year} г. (${city})...`,
      errorTitle: (year) => `Не удалось загрузить архив за ${year} год`,
      errorDefault: 'Ошибка при загрузке архивных данных Open-Meteo.',
      compareTempTitle: (month, year) => `Температура к среднему за ${month} ${year}`,
      compareHumTitle: (month, year) => `Влажность к среднему за ${month} ${year}`,
      comparePrecipTitle: (month, year) => `Осадки всего за ${month} ${year}`,
      vsWord: 'прот.',
      rainLabel: 'мм дождя',
      snowLabel: 'см снега',
      panelThermalTitle: 'Среднемесячный температурный профиль',
      panelHumidityTitle: 'Среднемесячная влажность воздуха',
      panelHumiditySub: 'Относительная влажность (%) · шкала 0–100%',
      panelPrecipTitle: 'Сумма дождя и снегопада по месяцам',
      meanTempSeries: 'Средн. темп.',
      meanHumiditySeries: 'Средн. влажность',
      rainTotalSeries: 'Дождь (сумма)',
      snowTotalSeries: 'Снегопад (сумма)',
      rainAxisHint: 'Дождь (мм, слева)',
      snowAxisHint: 'Снегопад (см, справа)',
      tableTitle: (year) => `Сводная статистика (${year})`,
      tableSubtitle: (city) => `Показатели почасового распределения · ${city}`,
      tableHeaders: {
        variable: 'Показатель',
        count: 'Кол-во',
        mean: 'Среднее',
        median: 'Медиана',
        min: 'Мин',
        max: 'Макс',
        stdDev: 'Ст. откл.',
      },
      vars: {
        temperature_2m: 'Температура 2м',
        apparent_temperature: 'Ощущается как',
        dew_point_2m: 'Точка росы 2м',
        relative_humidity_2m: 'Влажность',
        rain: 'Дождь (в час)',
        snowfall: 'Снегопад (в час)',
        snow_depth_cm: 'Снежный покров',
      },
    },
    csv: {
      timestamp: 'Дата и время',
      temperature: (u) => `Температура (${u})`,
      apparent: (u) => `Ощущается как (${u})`,
      dewPoint: (u) => `Точка росы (${u})`,
      humidity: 'Влажность (%)',
      precipProb: 'Вероятность осадков (%)',
      rain: 'Дождь (мм)',
      snowfall: 'Снегопад (см)',
      snowDepth: 'Снежный покров (см)',
      pressure: 'Давление (гПа)',
      windSpeed: 'Скорость ветра (км/ч)',
    },
    errors: {
      defaultTitle: 'Не удалось загрузить метеоданные',
    },
  },

  uz: {
    appName: 'UzForecast',
    tagline: 'O‘zbekiston va Markaziy Osiyo uchun real vaqtdagi ob-havo telemetriyasi va sinoptik prognoz',
    footerSource: 'Ma’lumotlar: Open-Meteo Forecast va ERA5 arxivi · ECMWF (Windy)',
    liveStatus: 'Jonli',
    tabs: {
      dashboard: 'Jonli panel',
      dashboardShort: 'Jonli',
      map: 'Sinoptik xarita',
      mapShort: 'Xarita',
      historical: 'Tarix va tahlil',
      historicalShort: 'Tarix',
    },
    controls: {
      searchPlaceholder: 'Dunyodagi istalgan shaharni qidiring...',
      searchAria: 'Shaharni qidirish',
      clearSearchAria: 'Qidiruvni tozalash',
      refresh: 'Yangilash',
      refreshAria: 'Prognoz ma’lumotlarini yangilash',
      noLocations: (q) => `«${q}» bo‘yicha joy topilmadi.`,
      geocodingFailed: 'Shahar qidiruvida xatolik',
      lightModeAria: 'Yorug‘ rejimga o‘tish',
      darkModeAria: 'Qorong‘i rejimga o‘tish',
      tempUnitAria: 'Harorat birligi',
      languageAria: 'Tilni tanlash',
      observed: 'Kuzatildi',
      elevationUnit: 'm (dengiz s.)',
      exportCsv: 'CSV eksport',
      downloadCsv: 'CSV yuklab olish',
      retry: 'Qayta urinish',
      reloadMap: 'Xaritani qayta yuklash',
    },
    cities: {
      tashkent: { name: 'Toshkent', region: 'Toshkent viloyati', country: 'O‘zbekiston' },
      samarkand: { name: 'Samarqand', region: 'Samarqand viloyati', country: 'O‘zbekiston' },
      bukhara: { name: 'Buxoro', region: 'Buxoro viloyati', country: 'O‘zbekiston' },
      shahrisabz: { name: 'Shahrisabz', region: 'Qashqadaryo', country: 'O‘zbekiston' },
      fergana: { name: 'Farg‘ona', region: 'Farg‘ona vodiysi', country: 'O‘zbekiston' },
      nukus: { name: 'Nukus', region: 'Qoraqalpog‘iston', country: 'O‘zbekiston' },
    },
    ranges: {
      '24h': '24 soat',
      '72h': '72 soat',
      '7d': '7 kun',
      '10d': '10 kun',
    },
    months: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
    weekdays: ['Yak', 'Dsh', 'Ssh', 'Chr', 'Pay', 'Jum', 'Shn'],
    today: 'Bugun',
    pressureStates: {
      high: 'Yuqori bosim',
      low: 'Past bosim',
      standard: 'Me’yoriy bosim',
    },
    weather: {
      clearSky: 'Ochiq osmon',
      mainlyClear: 'Asosan ochiq',
      partlyCloudy: 'Qisman bulutli',
      overcast: 'Bulutli',
      fog: 'Tuman / qirov',
      drizzle: 'Mayda yomg‘ir',
      freezingDrizzle: 'Muzlovchi mayda yomg‘ir',
      rain: 'Yomg‘ir',
      freezingRain: 'Muzlovchi yomg‘ir',
      snowfall: 'Qor',
      snowGrains: 'Qor donachalari',
      rainShowers: 'Jala yomg‘ir',
      snowShowers: 'Qorli bo‘ron',
      thunderstorm: 'Momaqaldiroq',
      thunderstormHail: 'Do‘lli momaqaldiroq',
      variable: 'O‘zgaruvchan',
    },
    cardinals: {
      N: 'Sh', NNE: 'ShShq', NE: 'Shq', ENE: 'ShqSh',
      E: 'Shq', ESE: 'ShqJ', SE: 'JShq', SSE: 'JJShq',
      S: 'J', SSW: 'JJG‘', SW: 'JG‘', WSW: 'G‘J',
      W: 'G‘', WNW: 'G‘Sh', NW: 'ShG‘', NNW: 'ShShG‘',
    },
    kpi: {
      temperature: 'Harorat',
      highShort: 'Yuq',
      lowShort: 'Past',
      feelsLike: 'His qilinishi',
      vsAirTemp: 'havo haroratiga nisb.',
      humidity: 'Namlik',
      dewPoint: 'Shudring nuqtasi',
      precipitation: 'Yog‘ingarchilik',
      snowDepth: 'Qor qalinligi',
      wind10m: 'Shamol 10m',
      pressureMsl: 'Bosim',
      cloudCover: 'bulutlilik',
    },
    dashboard: {
      meteogramTitle: 'Sinxron soatlik meteogramma',
      meteogramSubtitle: 'Harorat, namlik va yog‘ingarchilik qatlamlarini sinxron ko‘rish uchun grafik ustiga olib boring.',
      panel1Title: 'Harorat, his qilinishi va shudring nuqtasi',
      panel2Title: 'Nisbiy namlik va yog‘ingarchilik ehtimoli',
      panel3Title: 'Soatlik yomg‘ir, qor va qor qalinligi',
      seriesTemp2m: 'Harorat 2m',
      seriesFeelsLike: 'His qilinishi',
      seriesDewPoint: 'Shudring nuqtasi 2m',
      seriesHumidity: 'Namlik',
      seriesPrecipProb: 'Yog‘ingarchilik ehtimoli',
      seriesRain: 'Yomg‘ir',
      seriesSnowfall: 'Qor',
      seriesSnowDepth: 'Qor qalinligi',
      seriesSnowDepthAxis: 'Qor qalinligi (sm, o‘ngda)',
      outlookTitle: '10 kunlik prognoz',
      outlookSubtitle: 'Kunlik min/maks',
      forecastErrorTitle: (city) => `${city} uchun prognoz yuklanmadi`,
      forecastErrorDefault: 'Open-Meteo prognozini yuklashda tarmoq xatoligi.',
      loadingLabel: 'Ob-havo prognozi yuklanmoqda...',
      unitRain: 'mm',
      unitSnow: 'sm',
    },
    map: {
      title: 'ECMWF sinoptik xaritasi',
      subtitle: 'O‘zbekiston va Markaziy Osiyo bo‘yicha jonli global atmosfera modeli.',
      domainLabel: 'Hudud: 38°–48° Sh.k., 55°–75° Shq.u.',
      overlays: {
        rain: 'Yomg‘ir va momaqaldiroq',
        temp: 'Harorat',
        pressure: 'Bosim (dengiz s.)',
        wind: 'Shamol oqimi',
        gh: '500 hPa balandlik',
      },
      loadingText: 'ECMWF sinoptik xaritasi yuklanmoqda...',
      errorTitle: 'Xarita yuklanmadi',
      errorMessage: 'ECMWF sinoptik xaritasi javob bermadi yoki tarmoq tomonidan cheklandi.',
      modelNote: 'ECMWF modeli · Tanlangan shahar markazda',
      openWindyExternal: 'Alohida ochish',
    },
    historical: {
      title: 'Tarixiy iqlimshunoslik va statistik tahlil',
      subtitleLoaded: (start, end, count) => `Open-Meteo ERA5 arxivi · ${start} — ${end} (${count} soatlik yozuv)`,
      subtitleDefault: (city) => `Open-Meteo ERA5 tahlili · ${city}`,
      loadingText: (year, city) => `${city} uchun ${year}-yil soatlik arxivi yuklanmoqda...`,
      errorTitle: (year) => `${year}-yil arxivi yuklanmadi`,
      errorDefault: 'Open-Meteo tarixiy arxivini yuklashda xatolik yuz berdi.',
      compareTempTitle: (month, year) => `Jonli harorat vs ${month} ${year} o‘rtachasi`,
      compareHumTitle: (month, year) => `Jonli namlik vs ${month} ${year} o‘rtachasi`,
      comparePrecipTitle: (month, year) => `${month} ${year} jami yog‘ingarchilik`,
      vsWord: 'vs',
      rainLabel: 'mm yomg‘ir',
      snowLabel: 'sm qor',
      panelThermalTitle: 'Oylik o‘rtacha harorat profili',
      panelHumidityTitle: 'Oylik o‘rtacha nisbiy namlik',
      panelHumiditySub: 'Nisbiy namlik (%) · 0–100% shkalasi',
      panelPrecipTitle: 'Oylik yomg‘ir va qor miqdori',
      meanTempSeries: 'O‘rt. harorat',
      meanHumiditySeries: 'O‘rt. namlik',
      rainTotalSeries: 'Yomg‘ir (jami)',
      snowTotalSeries: 'Qor (jami)',
      rainAxisHint: 'Yomg‘ir (mm, chap)',
      snowAxisHint: 'Qor (sm, o‘ng)',
      tableTitle: (year) => `Umumiy statistika (${year})`,
      tableSubtitle: (city) => `Soatlik taqsimot ko‘rsatkichlari · ${city}`,
      tableHeaders: {
        variable: 'Ko‘rsatkich',
        count: 'Soni',
        mean: 'O‘rtacha',
        median: 'Mediana',
        min: 'Min',
        max: 'Maks',
        stdDev: 'Std chetl.',
      },
      vars: {
        temperature_2m: 'Harorat 2m',
        apparent_temperature: 'His qilinishi',
        dew_point_2m: 'Shudring nuqtasi 2m',
        relative_humidity_2m: 'Namlik',
        rain: 'Soatlik yomg‘ir',
        snowfall: 'Soatlik qor',
        snow_depth_cm: 'Qor qalinligi',
      },
    },
    csv: {
      timestamp: 'Vaqt',
      temperature: (u) => `Harorat (${u})`,
      apparent: (u) => `His qilinishi (${u})`,
      dewPoint: (u) => `Shudring nuqtasi (${u})`,
      humidity: 'Nisbiy namlik (%)',
      precipProb: 'Yog‘ingarchilik ehtimoli (%)',
      rain: 'Yomg‘ir (mm)',
      snowfall: 'Qor (sm)',
      snowDepth: 'Qor qalinligi (sm)',
      pressure: 'Bosim (hPa)',
      windSpeed: 'Shamol tezligi (km/soat)',
    },
    errors: {
      defaultTitle: 'Meteorologik ma’lumotlar yuklanmadi',
    },
  },
};

export function getCityDisplayName(
  city: { id: string; name: string; country?: string },
  lang: Language
): { name: string; country?: string } {
  const translated = TRANSLATIONS[lang].cities[city.id];
  if (translated) {
    return { name: translated.name, country: translated.country };
  }
  return { name: city.name, country: city.country };
}

export function getLocalizedWmoLabel(code: number, lang: Language): string {
  const w = TRANSLATIONS[lang].weather;
  if (code === 0) return w.clearSky;
  if (code === 1) return w.mainlyClear;
  if (code === 2) return w.partlyCloudy;
  if (code === 3) return w.overcast;
  if (code === 45 || code === 48) return w.fog;
  if (code >= 51 && code <= 55) return w.drizzle;
  if (code === 56 || code === 57) return w.freezingDrizzle;
  if (code >= 61 && code <= 65) return w.rain;
  if (code === 66 || code === 67) return w.freezingRain;
  if (code >= 71 && code <= 75) return w.snowfall;
  if (code === 77) return w.snowGrains;
  if (code >= 80 && code <= 82) return w.rainShowers;
  if (code === 85 || code === 86) return w.snowShowers;
  if (code === 95) return w.thunderstorm;
  if (code === 96 || code === 99) return w.thunderstormHail;
  return w.variable;
}

export function getLocalizedWindUnit(unit: 'C' | 'F', lang: Language): string {
  if (unit === 'F') return 'mph';
  if (lang === 'ru') return 'км/ч';
  if (lang === 'uz') return 'km/soat';
  return 'km/h';
}

export function getLocalizedPressureUnit(lang: Language): string {
  return lang === 'ru' ? 'гПа' : 'hPa';
}

export function formatLocalizedTimestamp(isoLocal: string, lang: Language): string {
  const [datePart, timePart] = isoLocal.split('T');
  if (!datePart || !timePart) return isoLocal;
  const [, m, d] = datePart.split('-');
  const monthIdx = Math.max(0, Math.min(11, parseInt(m, 10) - 1));
  const day = parseInt(d, 10);
  return `${TRANSLATIONS[lang].months[monthIdx]} ${day}, ${timePart.slice(0, 5)}`;
}

export function formatLocalizedHourTick(isoLocal: string, lang: Language, isShortRange: boolean): string {
  const [datePart, timePart] = isoLocal.split('T');
  if (!datePart || !timePart) return isoLocal;
  const hhmm = timePart.slice(0, 5);
  if (isShortRange) return hhmm;
  if (hhmm === '00:00') {
    const [, m, d] = datePart.split('-');
    const monthIdx = Math.max(0, Math.min(11, parseInt(m, 10) - 1));
    return `${TRANSLATIONS[lang].months[monthIdx]} ${parseInt(d, 10)}`;
  }
  return hhmm;
}

export function formatLocalizedHourTooltip(isoLocal: string, lang: Language): string {
  const [datePart, timePart] = isoLocal.split('T');
  if (!datePart || !timePart) return isoLocal;
  const [, m, d] = datePart.split('-');
  const monthIdx = Math.max(0, Math.min(11, parseInt(m, 10) - 1));
  return `${TRANSLATIONS[lang].months[monthIdx]} ${parseInt(d, 10)} · ${timePart.slice(0, 5)}`;
}

export function formatLocalizedDay(dateStr: string, lang: Language): { dayLabel: string; shortDate: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayLabel = TRANSLATIONS[lang].weekdays[dt.getUTCDay()];
  const shortDate = `${TRANSLATIONS[lang].months[Math.max(0, Math.min(11, (m || 1) - 1))]} ${d}`;
  return { dayLabel, shortDate };
}
