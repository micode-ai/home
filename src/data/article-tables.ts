// Tabular content embedded in blog articles.
// Referenced from a post body via the `[[table:<id>]]` marker (see ArticlePage.svelte).
// Keyed by a stable id, then by language — same convention as article-diagrams.ts.
//
// Every figure here is a MODEL evaluated on declared assumptions, never measured production
// spend. `cost-assumptions` row labels deliberately mirror the `costCalc.*` field labels in
// src/data/{pl,en,ru}.json, and `cost-before-after` mirrors `costCalc.comp.*`, so the article
// and the calculator widget below it name the same things.
//
// `cost-before-after` is `computeAgentCost` from src/services/agentCost.ts evaluated on the
// `cost-assumptions` configuration at 8 steps and 1500 tasks/month for gpt-5.4-mini without
// the EU residency uplift, at cachedShare 0 and 0.9. Component cells are rounded to the cent,
// so they sum to 74.37 while the exact total is 74.376 — the total row carries 74.38, which is
// what the calculator renders. Keep the two in sync if the assumptions ever change.

type Lang = 'ru' | 'en' | 'pl';

export type ArticleTable = {
  headers: string[];
  rows: string[][];
  // 'code': two columns, a code line and its explanation. Rendered as a list (code on its own
  // monospace line, explanation under it), since a code column squeezed into a table cell
  // breaks mid-identifier and becomes unreadable.
  variant?: 'code';
};

export const articleTables: Record<string, Record<Lang, ArticleTable>> = {
  'cost-assumptions': {
    ru: {
      headers: ['Допущение', 'Значение'],
      rows: [
        ['Инструментов у агента', '80'],
        ['Токенов на схему инструмента', '180'],
        ['Токенов в системном промпте', '1200'],
        ['Токенов истории в запросе', '2000'],
        ['Токенов найденного контекста (RAG)', '1500'],
        ['Токенов ответа на шаг', '300'],
        ['Шагов на задачу', '8 (в калькуляторе вилка 4–12)'],
        ['Задач в день', '50'],
        ['Дней в месяце', '30'],
        ['Модель', 'gpt-5.4-mini'],
      ],
    },
    en: {
      headers: ['Assumption', 'Value'],
      rows: [
        ['Tools the agent has', '80'],
        ['Tokens per tool schema', '180'],
        ['Tokens in the system prompt', '1200'],
        ['History tokens per request', '2000'],
        ['Retrieved context tokens (RAG)', '1500'],
        ['Output tokens per step', '300'],
        ['Steps per task', '8 (4–12 range in the calculator)'],
        ['Tasks per day', '50'],
        ['Days per month', '30'],
        ['Model', 'gpt-5.4-mini'],
      ],
    },
    pl: {
      headers: ['Założenie', 'Wartość'],
      rows: [
        ['Liczba narzędzi agenta', '80'],
        ['Tokenów na schemat narzędzia', '180'],
        ['Tokenów w prompcie systemowym', '1200'],
        ['Tokenów historii w zapytaniu', '2000'],
        ['Tokenów znalezionego kontekstu (RAG)', '1500'],
        ['Tokenów odpowiedzi na krok', '300'],
        ['Kroków na zadanie', '8 (w kalkulatorze widełki 4–12)'],
        ['Zadań dziennie', '50'],
        ['Dni w miesiącu', '30'],
        ['Model', 'gpt-5.4-mini'],
      ],
    },
  },

  'cost-before-after': {
    ru: {
      headers: ['Составляющая', 'Без рычагов, USD/мес', 'С кэшем 90%, USD/мес'],
      rows: [
        ['Схемы инструментов', '129.60', '24.62'],
        ['Системный промпт', '10.80', '2.05'],
        ['История диалога', '18.00', '18.00'],
        ['Найденный контекст (RAG)', '13.50', '13.50'],
        ['Ответ модели', '16.20', '16.20'],
        ['Итого', '188.10', '74.38'],
      ],
    },
    en: {
      headers: ['Component', 'No levers, USD/mo', 'With 90% cache, USD/mo'],
      rows: [
        ['Tool schemas', '129.60', '24.62'],
        ['System prompt', '10.80', '2.05'],
        ['Conversation history', '18.00', '18.00'],
        ['Retrieved context (RAG)', '13.50', '13.50'],
        ['Model output', '16.20', '16.20'],
        ['Total', '188.10', '74.38'],
      ],
    },
    pl: {
      headers: ['Składnik', 'Bez dźwigni, USD/mies.', 'Z cache 90%, USD/mies.'],
      rows: [
        ['Schematy narzędzi', '129.60', '24.62'],
        ['Prompt systemowy', '10.80', '2.05'],
        ['Historia rozmowy', '18.00', '18.00'],
        ['Znaleziony kontekst (RAG)', '13.50', '13.50'],
        ['Odpowiedź modelu', '16.20', '16.20'],
        ['Razem', '188.10', '74.38'],
      ],
    },
  },

  // AI Act compliance calendar as it stands after Regulation (EU) 2026/1744 (Digital Omnibus
  // on AI, in force 27 July 2026) and Poland's act on AI systems (core provisions in force
  // 11 August 2026). The two December 2026 / December 2027 rows are the deferred dates, not
  // the original ones — if the calendar shifts again, this table and the article body that
  // states the same dates in prose have to move together.
  'ai-act-dates': {
    ru: {
      headers: ['Дата', 'Что вступает в силу', 'Кого касается'],
      rows: [
        ['2 февраля 2025', 'Запрещённые практики (ст. 5) и ИИ-грамотность (ст. 4)', 'Всех — поставщиков и внедряющих'],
        ['2 августа 2025', 'Обязанности поставщиков моделей общего назначения (GPAI)', 'Поставщиков моделей'],
        ['2 августа 2026', 'Прозрачность по ст. 50; штрафные полномочия Комиссии по GPAI', 'Чат-боты, генераторы контента, дипфейки, распознавание эмоций'],
        ['11 августа 2026', 'Польский закон о системах ИИ: надзор, нотифицированные органы, песочницы', 'Польский рынок'],
        ['28 октября 2026', 'KRiBSI может налагать административные штрафы', 'Польский рынок'],
        ['2 декабря 2026', 'Конец отсрочки на машиночитаемую маркировку контента', 'Поставщиков генераторов контента'],
        ['2 декабря 2027', 'Системы высокого риска, Приложение III (после переноса)', 'Найм, образование, кредиты, госуслуги'],
        ['2 августа 2028', 'Системы высокого риска, Приложение I (после переноса)', 'ИИ, встроенный в регулируемые продукты'],
      ],
    },
    en: {
      headers: ['Date', 'What starts applying', 'Who it affects'],
      rows: [
        ['2 February 2025', 'Prohibited practices (Art. 5) and AI literacy (Art. 4)', 'Everyone — providers and deployers'],
        ['2 August 2025', 'Obligations for providers of general-purpose AI models (GPAI)', 'Model providers'],
        ['2 August 2026', 'Article 50 transparency; Commission fining powers over GPAI', 'Chatbots, content generators, deepfakes, emotion recognition'],
        ['11 August 2026', 'Poland’s AI systems act: supervision, notified bodies, sandboxes', 'The Polish market'],
        ['28 October 2026', 'KRiBSI can impose administrative fines', 'The Polish market'],
        ['2 December 2026', 'End of the grace period for machine-readable content marking', 'Providers of content generators'],
        ['2 December 2027', 'High-risk systems, Annex III (after the deferral)', 'Hiring, education, credit, public services'],
        ['2 August 2028', 'High-risk systems, Annex I (after the deferral)', 'AI embedded in regulated products'],
      ],
    },
    pl: {
      headers: ['Data', 'Co zaczyna obowiązywać', 'Kogo dotyczy'],
      rows: [
        ['2 lutego 2025', 'Praktyki zakazane (art. 5) i kompetencje AI (art. 4)', 'Wszystkich — dostawców i wdrażających'],
        ['2 sierpnia 2025', 'Obowiązki dostawców modeli ogólnego przeznaczenia (GPAI)', 'Dostawców modeli'],
        ['2 sierpnia 2026', 'Przejrzystość z art. 50; uprawnienia Komisji do kar wobec GPAI', 'Chatboty, generatory treści, deepfake, rozpoznawanie emocji'],
        ['11 sierpnia 2026', 'Polska ustawa o systemach AI: nadzór, jednostki notyfikowane, piaskownice', 'Rynek polski'],
        ['28 października 2026', 'KRiBSI może nakładać kary administracyjne', 'Rynek polski'],
        ['2 grudnia 2026', 'Koniec karencji na maszynowe znakowanie treści', 'Dostawców generatorów treści'],
        ['2 grudnia 2027', 'Systemy wysokiego ryzyka, Załącznik III (po przesunięciu)', 'Rekrutacja, edukacja, kredyty, usługi publiczne'],
        ['2 sierpnia 2028', 'Systemy wysokiego ryzyka, Załącznik I (po przesunięciu)', 'AI wbudowana w produkty regulowane'],
      ],
    },
  },

  // Obligatory KSeF calendar. Every date here traces to podatki.gov.pl / biznes.gov.pl:
  // 200 mln zł is measured on 2024 sales including VAT; the 10 000 zł relief and the
  // cash-register carve-out both expire 31 XII 2026; art. 106ni penalties and the KSeF
  // number in payments both start 1 I 2027. The prose in the article repeats these, so
  // the two have to move together.
  'ksef-dates': {
    ru: {
      headers: ['Дата', 'Что вступает в силу', 'Кого касается'],
      rows: [
        ['1 февраля 2026', 'Выставление счетов через KSeF', 'Продажи с налогом свыше 200 млн злотых за 2024 год'],
        ['1 февраля 2026', 'Приём счетов через KSeF', 'Всех налогоплательщиков, без исключений'],
        ['1 апреля 2026', 'Выставление счетов через KSeF', 'Остальных предпринимателей, включая освобождённых от НДС'],
        ['до 31 декабря 2026', 'Счета вне KSeF при продажах до 10 000 злотых в месяц', 'Самых мелких выставителей'],
        ['до 31 декабря 2026', 'Счета с кассовых аппаратов и чеки с ИНН как упрощённые счета', 'Розничную торговлю'],
        ['до 31 декабря 2026', 'Период без денежных штрафов по ст. 106ni закона об НДС', 'Всех'],
        ['1 января 2027', 'Денежные штрафы за нарушение обязанностей KSeF', 'Всех'],
        ['1 января 2027', 'Номер KSeF в сообщении перевода и при раздельном платеже', 'Платежи B2B между действующими плательщиками НДС'],
      ],
    },
    en: {
      headers: ['Date', 'What starts applying', 'Who it affects'],
      rows: [
        ['1 February 2026', 'Issuing invoices through KSeF', 'Sales including VAT above PLN 200 m in 2024'],
        ['1 February 2026', 'Receiving invoices through KSeF', 'Every taxpayer, no exceptions'],
        ['1 April 2026', 'Issuing invoices through KSeF', 'All remaining businesses, including those exempt from VAT'],
        ['through 31 December 2026', 'Invoices outside KSeF at sales up to PLN 10 000 a month', 'The smallest issuers'],
        ['through 31 December 2026', 'Cash-register invoices and tax-ID receipts as simplified invoices', 'Retail'],
        ['through 31 December 2026', 'Period without the monetary penalties of Art. 106ni of the VAT Act', 'Everyone'],
        ['1 January 2027', 'Monetary penalties for breaching KSeF duties', 'Everyone'],
        ['1 January 2027', 'KSeF number in the transfer message and under split payment', 'B2B payments between active VAT payers'],
      ],
    },
    pl: {
      headers: ['Data', 'Co zaczyna obowiązywać', 'Kogo dotyczy'],
      rows: [
        ['1 lutego 2026', 'Wystawianie faktur w KSeF', 'Sprzedaż z podatkiem powyżej 200 mln zł w 2024 r.'],
        ['1 lutego 2026', 'Odbieranie faktur z KSeF', 'Wszystkich podatników, bez wyjątku'],
        ['1 kwietnia 2026', 'Wystawianie faktur w KSeF', 'Pozostałych przedsiębiorców, także zwolnionych z VAT'],
        ['do 31 grudnia 2026', 'Faktury poza KSeF przy sprzedaży do 10 000 zł miesięcznie', 'Najmniejszych wystawców'],
        ['do 31 grudnia 2026', 'Faktury z kas rejestrujących i paragony z NIP jako faktury uproszczone', 'Handel detaliczny'],
        ['do 31 grudnia 2026', 'Okres bez kar pieniężnych z art. 106ni ustawy o VAT', 'Wszystkich'],
        ['1 stycznia 2027', 'Kary pieniężne za naruszenie obowiązków KSeF', 'Wszystkich'],
        ['1 stycznia 2027', 'Numer KSeF w komunikacie przelewu i przy podzielonej płatności', 'Płatności B2B między czynnymi podatnikami VAT'],
      ],
    },
  },

  // Status of Polish public funding instruments an SME could use for an AI/automation project,
  // as of 16 August 2026. Sources: the official FENG call schedule (XIX aktualizacja, valid from
  // 31.07.2026, nowoczesnagospodarka.gov.pl), funduszeunijne.gov.pl call pages, digit.arp.pl and
  // gov.pl/web/ncbr. Every "status" cell is a point-in-time claim — if a call opens or closes,
  // this table and the prose in the article that repeats the same dates have to move together.
  'ai-funding-2026': {
    ru: {
      headers: ['Инструмент', 'Для кого', 'Масштаб поддержки', 'Статус на 16.08.2026'],
      rows: [
        ['KPO — инвестиции для предприятий', 'МСП и крупные компании', '—', 'Закрыт: приём завершён, 31.08.2026 — срок достижения показателей'],
        ['FENG 1.1 Ścieżka SMART — консорциумы (NCBR)', 'Консорциумы фирм, в том числе с научными организациями или НКО', 'Аллокация 350 млн зл., минимум 3 млн зл. затрат, до 140 млн зл. на проект', 'Открыт: 7.08–16.10.2026'],
        ['FENG 1.1 Ścieżka SMART — НИОКР (PARP)', 'Отдельные МСП', 'Аллокация 500 млн зл.', 'Объявлен: анонс 29.09.2026, приём 29.10–29.12.2026'],
        ['FENG 1.1 Ścieżka SMART — внедрение результатов НИОКР (PARP)', 'Отдельные МСП', 'В приёме 2026 года: 700 млн зл., до 50 млн зл. на проект, минимум 3 млн зл. затрат', 'Завершён 11.06.2026; следующий: анонс 17.12.2026, приём 21.01–16.03.2027'],
        ['FENG 2.12 Granty na eurogranty (PARP)', 'МСП и научные организации', 'Аллокация 20 млн зл.; паушальная сумма на подготовку заявки на европейский грант', 'Открыт до 3.09.2026; следующий X.2026–II.2027'],
        ['FENG 2.32 Технологический кредит (BGK)', 'МСП', 'Технологическая премия, гасящая часть кредита', 'Приёма нет — аллокация исчерпана после конкурса 2023 года'],
        ['Dig.IT Цифровая трансформация (ARP)', 'МСП из обрабатывающей промышленности и производственных услуг', '150–850 тыс. зл., до 50% затрат, помощь de minimis', 'Открытого приёма нет; пилот закрыт 28.11.2025'],
        ['FEPW 1.2 Автоматизация и роботизация в МСП (PARP)', 'МСП Восточной Польши', 'До 3 млн зл., интенсивность до 85% в зависимости от категории затрат', 'Завершён — последний приём 1.08–26.09.2024'],
        ['16 региональных программ', 'МСП в своём воеводстве', 'Зависит от региона', 'Собственные графики — смотрите программу своего воеводства'],
        ['EDIH — европейские хабы цифровых инноваций', 'МСП', 'Услуги, а не деньги; помощь de minimis', 'Работают — но это не грант на внедрение'],
      ],
    },
    en: {
      headers: ['Instrument', 'Who it is for', 'Scale of support', 'Status on 16.08.2026'],
      rows: [
        ['KPO — investments for enterprises', 'SMEs and large companies', '—', 'Closed: calls settled, 31.08.2026 is the deadline for hitting the targets'],
        ['FENG 1.1 Ścieżka SMART — consortia (NCBR)', 'Consortia of firms, also with research organisations or NGOs', 'PLN 350 m allocation, min. PLN 3 m eligible costs, up to PLN 140 m per project', 'Open: 7.08–16.10.2026'],
        ['FENG 1.1 Ścieżka SMART — R&D (PARP)', 'Individual SMEs', 'PLN 500 m allocation', 'Announced: launch 29.09.2026, call 29.10–29.12.2026'],
        ['FENG 1.1 Ścieżka SMART — deployment of R&D results (PARP)', 'Individual SMEs', 'In the 2026 call: PLN 700 m, up to PLN 50 m per project, min. PLN 3 m of costs', 'Closed 11.06.2026; next: launch 17.12.2026, call 21.01–16.03.2027'],
        ['FENG 2.12 Granty na eurogranty (PARP)', 'SMEs and research organisations', 'PLN 20 m allocation; a lump sum to prepare a European grant application', 'Open until 3.09.2026; next Oct 2026–Feb 2027'],
        ['FENG 2.32 Technology loan (BGK)', 'SMEs', 'A technology bonus repaying part of the loan', 'No call — the allocation was exhausted after the 2023 competition'],
        ['Dig.IT Digital Transformation (ARP)', 'SMEs in manufacturing and production services', 'PLN 150,000–850,000, up to 50% of costs, de minimis aid', 'No open call; the pilot closed 28.11.2025'],
        ['FEPW 1.2 Automation and robotisation in SMEs (PARP)', 'SMEs in Eastern Poland', 'Up to PLN 3 m, intensity up to 85% depending on the cost category', 'Closed — the last call ran 1.08–26.09.2024'],
        ['16 regional programmes', 'SMEs in a given voivodeship', 'Depends on the region', 'Own schedules — check your voivodeship’s programme'],
        ['EDIH — European Digital Innovation Hubs', 'SMEs', 'Services, not cash; de minimis aid', 'Operating — but this is not a deployment grant'],
      ],
    },
    pl: {
      headers: ['Instrument', 'Dla kogo', 'Skala wsparcia', 'Status na 16.08.2026'],
      rows: [
        ['KPO — inwestycje dla przedsiębiorstw', 'MŚP i duże firmy', '—', 'Zamknięty: nabory rozstrzygnięte, 31.08.2026 to termin osiągnięcia wskaźników'],
        ['FENG 1.1 Ścieżka SMART — konsorcja (NCBR)', 'Konsorcja firm, także z organizacjami badawczymi lub NGO', 'Alokacja 350 mln zł, min. 3 mln zł kosztów kwalifikowalnych, do 140 mln zł na projekt', 'Otwarty: 7.08–16.10.2026'],
        ['FENG 1.1 Ścieżka SMART — B+R (PARP)', 'Pojedyncze MŚP', 'Alokacja 500 mln zł', 'Zapowiedziany: ogłoszenie 29.09.2026, nabór 29.10–29.12.2026'],
        ['FENG 1.1 Ścieżka SMART — wdrożenie wyników B+R (PARP)', 'Pojedyncze MŚP', 'W naborze z 2026 r.: 700 mln zł, do 50 mln zł na projekt, min. 3 mln zł kosztów', 'Zakończony 11.06.2026; kolejny: ogłoszenie 17.12.2026, nabór 21.01–16.03.2027'],
        ['FENG 2.12 Granty na eurogranty (PARP)', 'MŚP i organizacje badawcze', 'Alokacja 20 mln zł; ryczałt na przygotowanie wniosku o grant europejski', 'Otwarty do 3.09.2026; kolejny X.2026–II.2027'],
        ['FENG 2.32 Kredyt technologiczny (BGK)', 'MŚP', 'Premia technologiczna spłacająca część kredytu', 'Brak naboru — alokacja wyczerpana po konkursie z 2023 r.'],
        ['Dig.IT Transformacja Cyfrowa (ARP)', 'MŚP z przetwórstwa przemysłowego i usług produkcyjnych', '150–850 tys. zł, do 50% kosztów, pomoc de minimis', 'Brak otwartego naboru; pilotaż zamknięty 28.11.2025'],
        ['FEPW 1.2 Automatyzacja i robotyzacja w MŚP (PARP)', 'MŚP z Polski Wschodniej', 'Do 3 mln zł, intensywność do 85% zależnie od kategorii kosztów', 'Zakończony — ostatni nabór 1.08–26.09.2024'],
        ['16 programów regionalnych', 'MŚP w danym województwie', 'Zależnie od regionu', 'Własne harmonogramy — sprawdź program swojego województwa'],
        ['EDIH — Europejskie Huby Innowacji Cyfrowych', 'MŚP', 'Usługi, nie gotówka; pomoc de minimis', 'Działają — ale to nie jest dotacja na wdrożenie'],
      ],
    },
  },

  // The four Polish income-tax reliefs an AI/automation project can realistically touch, with the
  // statutory anchors quoted in the article prose. Rates are from podatki.gov.pl; the robotisation
  // sunset ("tax year that began in 2026") is the statutory wording, not a projection.
  'ai-tax-reliefs-2026': {
    ru: {
      headers: ['Льгота', 'Кто может воспользоваться', 'Что даёт', 'Статус на 16.08.2026'],
      rows: [
        ['Льгота B+R (ст. 18d–18e CIT, ст. 26e PIT)', 'Плательщики CIT и PIT по шкале или линейной ставке, ведущие деятельность B+R', '100% квалифицированных затрат, 200% зарплат сотрудников и исполнителей по договорам', 'Бессрочная, без конкурса'],
        ['Льгота на инновационных сотрудников (ст. 18db CIT)', 'Фирмы с убытком или слишком малым доходом, чтобы вычесть льготу B+R целиком', 'Уменьшение авансов по PIT сотрудников, занятых в B+R не менее 50% рабочего времени', 'Бессрочная, без конкурса'],
        ['IP Box (ст. 24d CIT, ст. 30ca PIT)', 'Доход от квалифицированного права ИС, в том числе от авторского права на программу', '5% налога на доход от квалифицированного права ИС', 'Бессрочная; с 2022 года совмещается с льготой B+R'],
        ['Льгота на роботизацию (ст. 38eb CIT, ст. 52jb PIT)', 'Плательщики CIT и PIT, покупающие промышленных роботов', 'Дополнительные 50% затрат на роботизацию', 'До конца налогового года, начавшегося в 2026 году'],
      ],
    },
    en: {
      headers: ['Relief', 'Who can use it', 'What it gives', 'Status on 16.08.2026'],
      rows: [
        ['R&D relief (Art. 18d–18e CIT, Art. 26e PIT)', 'CIT payers and PIT payers on the scale or flat rate who run R&D activity', '100% of qualified costs, 200% of salaries of employees and contractors', 'Open-ended, no competition'],
        ['Innovative employees relief (Art. 18db CIT)', 'Firms with a loss, or too little income to deduct the whole R&D relief', 'Reduces PIT advances of staff spending at least 50% of their time on R&D', 'Open-ended, no competition'],
        ['IP Box (Art. 24d CIT, Art. 30ca PIT)', 'Income from a qualified IP right, including copyright in a computer program', '5% tax on income from the qualified IP right', 'Open-ended; combinable with the R&D relief since 2022'],
        ['Robotisation relief (Art. 38eb CIT, Art. 52jb PIT)', 'CIT and PIT payers buying industrial robots', 'An extra 50% of robotisation costs', 'Through the end of the tax year that began in 2026'],
      ],
    },
    pl: {
      headers: ['Ulga', 'Kto może skorzystać', 'Ile daje', 'Status na 16.08.2026'],
      rows: [
        ['Ulga B+R (art. 18d–18e CIT, art. 26e PIT)', 'Podatnicy CIT oraz PIT na skali lub liniowym, prowadzący działalność B+R', '100% kosztów kwalifikowanych, 200% wynagrodzeń pracowników i zleceniobiorców', 'Bezterminowa, bez naboru'],
        ['Ulga na innowacyjnych pracowników (art. 18db CIT)', 'Firmy ze stratą albo ze zbyt niskim dochodem, żeby odliczyć całą ulgę B+R', 'Pomniejsza zaliczki PIT osób poświęcających B+R co najmniej 50% czasu pracy', 'Bezterminowa, bez naboru'],
        ['IP Box (art. 24d CIT, art. 30ca PIT)', 'Dochód z kwalifikowanego prawa IP, w tym z autorskiego prawa do programu komputerowego', '5% podatku od dochodu z kwalifikowanego prawa IP', 'Bezterminowa; od 2022 łączy się z ulgą B+R'],
        ['Ulga na robotyzację (art. 38eb CIT, art. 52jb PIT)', 'Podatnicy CIT i PIT kupujący roboty przemysłowe', 'Dodatkowe 50% kosztów robotyzacji', 'Do końca roku podatkowego, który rozpoczął się w 2026 r.'],
      ],
    },
  },

  'ai-visibility-quota': {
    ru: {
      headers: ['Ограничение свободного тарифа', 'Значение'],
      rows: [
        ['Вызовов модели в день (на проект, на модель)', '20'],
        ['Реально используемый дневной бюджет', '18 (запас под лимитом)'],
        ['Вызовов на полный обход', '54 (27 промптов × 2 повтора)'],
        ['Дней на закрытие одного обхода', '3'],
        ['Пауза между вызовами (лимит в минуту)', '6,5 секунды'],
      ],
    },
    en: {
      headers: ['Free-tier constraint', 'Value'],
      rows: [
        ['Model calls allowed per day (per project, per model)', '20'],
        ['Daily budget actually used', '18 (headroom under the cap)'],
        ['Calls for one full sweep', '54 (27 prompts × 2 repeats)'],
        ['Days needed to close one sweep', '3'],
        ['Pacing gap between calls (per-minute limit)', '6.5 seconds'],
      ],
    },
    pl: {
      headers: ['Ograniczenie darmowego tieru', 'Wartość'],
      rows: [
        ['Wywołań modelu dziennie (na projekt, na model)', '20'],
        ['Realnie wykorzystywany dzienny budżet', '18 (margines pod limitem)'],
        ['Wywołań na pełny przegląd', '54 (27 promptów × 2 powtórzenia)'],
        ['Dni potrzebnych na zamknięcie przeglądu', '3'],
        ['Odstęp między wywołaniami (limit na minutę)', '6,5 sekundy'],
      ],
    },
  },

  // Six defects from wiring cross-channel analytics into an LLM digest. Left column is what the
  // digest actually carried; right column is the recommendation the model produced (or would have
  // produced) from it. Every row is a case that happened, not an illustration.
  'llm-metric-traps': {
    ru: {
      headers: ['Что попало в дайджест', 'Что отвечает модель'],
      rows: [
        ['Кумулятивные снимки, сложенные как дневные значения', 'Рост в разы больше реального'],
        ['Позиция в выдаче как есть', 'С 20-й на 4-ю читается как ухудшение'],
        ['opens: 0 там, где трекинга открытий нет', '«Перепишите темы писем» под несуществующую проблему'],
        ['Уровень, найденный только внутри окна', '«У приложения нет пользователей» — у живого приложения'],
        ['Клики поиска против визитов сайта за одни даты', '«Обвал поискового трафика» вместо задержки отчётности'],
        ['0 вместо null', 'Выводы из данных, которых никто не собирал'],
      ],
    },
    en: {
      headers: ['What the digest carried', 'What the model answers'],
      rows: [
        ['Cumulative snapshots summed as daily values', 'Growth several times larger than the real one'],
        ['Search rank passed through as is', '20th to 4th reads as a decline'],
        ['opens: 0 where open tracking does not exist', '"Rewrite your subject lines" for a problem nobody has'],
        ['A level looked up inside the window only', '"The app has no users" — about a live app'],
        ['Search clicks against site visitors for the same dates', '"Search traffic collapsed" instead of a reporting lag'],
        ['0 instead of null', 'Conclusions drawn from data nobody collected'],
      ],
    },
    pl: {
      headers: ['Co trafiło do digestu', 'Co odpowiada model'],
      rows: [
        ['Skumulowane migawki zsumowane jak wartości dzienne', 'Wzrost kilkukrotnie większy niż rzeczywisty'],
        ['Pozycja w wynikach przekazana bez zmian', 'Z 20. na 4. czyta się jako pogorszenie'],
        ['opens: 0 tam, gdzie nie ma śledzenia otwarć', '„Przepiszcie tematy maili” pod nieistniejący problem'],
        ['Poziom szukany wyłącznie wewnątrz okna', '„Aplikacja nie ma użytkowników” — o żywej aplikacji'],
        ['Kliknięcia z wyszukiwarki wobec wizyt za te same daty', '„Załamanie ruchu z wyszukiwarki” zamiast opóźnienia raportowania'],
        ['0 zamiast null', 'Wnioski z danych, których nikt nie zbierał'],
      ],
    },
  },

  // The two Google Play rows that sat inside the 30-day window for one project after the export
  // had stopped a month earlier. averageRating resolved correctly to 5 by walking back through the
  // filler zeros; activeDeviceInstalls resolved to 0 because its only non-zero readings (up to 15)
  // lay just before the window boundary.
  'llm-metric-play-window': {
    ru: {
      headers: ['Дата', 'installs', 'activeDeviceInstalls', 'averageRating'],
      rows: [
        ['2026-07-29', '0', '0', '0'],
        ['2026-07-28', '0', '0', '5'],
      ],
    },
    en: {
      headers: ['Date', 'installs', 'activeDeviceInstalls', 'averageRating'],
      rows: [
        ['2026-07-29', '0', '0', '0'],
        ['2026-07-28', '0', '0', '5'],
      ],
    },
    pl: {
      headers: ['Data', 'installs', 'activeDeviceInstalls', 'averageRating'],
      rows: [
        ['2026-07-29', '0', '0', '0'],
        ['2026-07-28', '0', '0', '5'],
      ],
    },
  },

  // The fix for each of the six traps in 'llm-metric-traps', in the same order.
  // Every one of them changes which number reaches the JSON — none of them is a better prompt
  // or a better model, which is the point the article makes with this table.
  'llm-metric-fixes': {
    ru: {
      headers: ['Ловушка', 'Как закрыли'],
      rows: [
        ['Пожизненные счётчики TikTok', 'Последний снимок минус первый, а не сумма строк'],
        ['Позиция в выдаче', 'В дайджест едут набранные позиции: +16 вместо пары чисел'],
        ['Открытия писем, которых не измеряют', 'Вместо числа флаг openTracking: false'],
        ['Уровень, прочитанный внутри окна', 'Поиск последнего значения снят с окна и идёт по всей истории'],
        ['Задержка отчётности Search Console', 'Поле lagDays плюс запрет в промпте сравнивать ряды по датам'],
        ['0 вместо null', 'Неизмеренное едет как null, и в промпте сказано, что null не ноль'],
      ],
    },
    en: {
      headers: ['Trap', 'How it was closed'],
      rows: [
        ['TikTok lifetime counters', 'Last snapshot minus the first, not the sum of the rows'],
        ['Search rank', 'The digest carries positions gained: +16 instead of two numbers'],
        ['Email opens nobody measures', 'A flag, openTracking: false, instead of a number'],
        ['A level read inside the window', 'The last-value lookup is off the window and runs over the whole history'],
        ['Search Console reporting lag', 'A lagDays field, plus a prompt rule against comparing the series by date'],
        ['0 instead of null', 'Unmeasured travels as null, and the prompt says null is not zero'],
      ],
    },
    pl: {
      headers: ['Pułapka', 'Jak ją zamknęliśmy'],
      rows: [
        ['Liczniki dożywotnie TikToka', 'Ostatnia migawka minus pierwsza, a nie suma wierszy'],
        ['Pozycja w wynikach', 'Do digestu jadą zdobyte pozycje: +16 zamiast pary liczb'],
        ['Otwarcia maili, których nikt nie mierzy', 'Zamiast liczby flaga openTracking: false'],
        ['Poziom odczytany wewnątrz okna', 'Szukanie ostatniej wartości zdjęte z okna, idzie po całej historii'],
        ['Opóźnienie raportowania Search Console', 'Pole lagDays plus zakaz w prompcie porównywania szeregów po datach'],
        ['0 zamiast null', 'Niezmierzone jedzie jako null, a prompt mówi, że null to nie zero'],
      ],
    },
  },
  'jev-audit-nodes': {
    pl: {
      headers: ["Produkt","Węzeł decyzyjny","Warianty odpowiedzi","Werdykt"],
      rows: [
        ["accounting-ai", "Czy wywołać narzędzie (co krok pętli agenta)", "2 — tak / nie", "Kandydat — najwyższa częstotliwość, bo co krok, nie co wiadomość"],
        ["budget-assistant", "Typ akcji", "3 — odpowiedź / odczyt / zapis", "Kandydat"],
        ["budget-assistant", "Potwierdzenie użytkownika", "2 — tak / nie", "Nie dotyczy — to wejście od człowieka, nie decyzja modelu"],
        ["emarketing-ai", "Który z 7 specjalistów przejmuje zadanie", "8 — odpowiedź wprost + 7 agentów", "Silny kandydat — najczęstsze wywołanie na wiadomość w całym stosie"],
        ["testing-ai", "Który z 5 agentów testowych uruchomić", "5", "Niepewne — diagram nie mówi, czy to LLM, czy routing po triggerze"],
        ["testing-ai", "Czy wygenerowany test jest poprawny", "2 — dopracuj / gotowe", "Zostaje przy LLM — ocena wygenerowanego kodu"],
        ["testing-ai", "Czy wygenerowana checklista jest poprawna", "2 — dopracuj / gotowe", "Zostaje przy LLM — ocena wygenerowanej treści"],
        ["legalka-kb", "Typ wiadomości", "3 — pytanie / /suggest / recenzja KB", "Kandydat, prawdopodobnie dziś rozpoznawany bez LLM"],
        ["legalka-kb", "Czy baza wiedzy pokrywa pytanie", "2 — odpowiedz / wstrzymaj się", "Silny kandydat — dziś próg podobieństwa kosinusowego, nie model"],
        ["legalka-kb", "Intencja: pytanie czy edycja", "2", "Kandydat"],
        ["legalka-kb", "Czy poprawiona treść prawna jest poprawna", "3 — błąd / ok / przerwij", "Zostaje przy LLM — ocena merytoryczna tekstu"],
        ["legalka-kb", "Filtr danych osobowych (fail-closed)", "2", "Nie ruszamy — bramka bezpieczeństwa musi być deterministyczna"],
      ],
    },
    en: {
      headers: ["Product","Decision node","Answer options","Verdict"],
      rows: [
        ["accounting-ai", "Call a tool (every loop step)", "2 — yes / no", "Candidate — highest frequency, since it fires every step, not every message"],
        ["budget-assistant", "Action type", "3 — answer / read / write", "Candidate"],
        ["budget-assistant", "User confirmation", "2 — yes / no", "Not applicable — this is human input, not a model decision"],
        ["emarketing-ai", "Which of 7 specialists takes the task", "8 — direct answer + 7 agents", "Strong candidate — the highest per-message call volume in the whole stack"],
        ["testing-ai", "Which of 5 test agents to run", "5", "Unclear — the diagram does not say if this is an LLM call or trigger-based routing"],
        ["testing-ai", "Is the generated test valid", "2 — refine / done", "Stays with the LLM — judging generated code"],
        ["testing-ai", "Is the generated checklist valid", "2 — refine / done", "Stays with the LLM — judging generated content"],
        ["legalka-kb", "Message type", "3 — question / /suggest / KB review", "Candidate, though today probably resolved without an LLM"],
        ["legalka-kb", "Does the knowledge base cover the question", "2 — answer / abstain", "Strong candidate — today a cosine-similarity threshold, not a model"],
        ["legalka-kb", "Intent: question or edit", "2", "Candidate"],
        ["legalka-kb", "Is the revised legal text correct", "3 — invalid / ok / abort", "Stays with the LLM — substantive judgment of text"],
        ["legalka-kb", "Personal-data filter (fail-closed)", "2", "Not moving — a safety gate has to be deterministic"],
      ],
    },
    ru: {
      headers: ["Продукт","Узел решения","Варианты ответа","Вердикт"],
      rows: [
        ["accounting-ai", "Вызвать инструмент (на каждом шаге цикла)", "2 — да / нет", "Кандидат — самая высокая частота: срабатывает на каждом шаге, а не на каждом сообщении"],
        ["budget-assistant", "Тип действия", "3 — ответ / чтение / запись", "Кандидат"],
        ["budget-assistant", "Подтверждение пользователя", "2 — да / нет", "Не применимо — это ввод от человека, а не решение модели"],
        ["emarketing-ai", "Какой из 7 специалистов берёт задачу", "8 — прямой ответ + 7 агентов", "Сильный кандидат — самый высокий объём вызовов на сообщение во всём стеке"],
        ["testing-ai", "Какой из 5 тестовых агентов запустить", "5", "Неясно — диаграмма не говорит, LLM это или маршрутизация по триггеру"],
        ["testing-ai", "Корректен ли сгенерированный тест", "2 — доработать / готово", "Остаётся за LLM — оценка сгенерированного кода"],
        ["testing-ai", "Корректен ли сгенерированный чек-лист", "2 — доработать / готово", "Остаётся за LLM — оценка сгенерированного контента"],
        ["legalka-kb", "Тип сообщения", "3 — вопрос / /suggest / ревью базы", "Кандидат, хотя сегодня, вероятно, определяется без LLM"],
        ["legalka-kb", "Покрывает ли база знаний вопрос", "2 — ответить / воздержаться", "Сильный кандидат — сегодня это порог косинусного сходства, не модель"],
        ["legalka-kb", "Намерение: вопрос или правка", "2", "Кандидат"],
        ["legalka-kb", "Корректен ли исправленный правовой текст", "3 — ошибка / ок / прервать", "Остаётся за LLM — содержательная оценка текста"],
        ["legalka-kb", "Фильтр персональных данных (fail-closed)", "2", "Не переносим — предохранительный барьер обязан быть детерминированным"],
      ],
    },
  },
  // Three tables for the LLM-wiki article. The figures are what the repository itself reports
  // on 2026-09-22 (word counts from wc -w, commit counts from git log); an article is a dated
  // artifact, which is why it may state counts the wiki pages themselves are forbidden to.
  'llm-wiki-layers': {
    pl: {
      headers: ['Warstwa', 'U Karpathy’ego', 'U nas'],
      rows: [
        ['Surowe źródła', 'Niezmienna kolekcja artykułów, PDF-ów i obrazów', 'Nie ma takiej warstwy — źródłem prawdy jest sam kod, a wiki go streszcza'],
        ['Wiki', 'Katalog plików markdown, którego właścicielem jest model', 'Koncentratory domen w katalogu głównym, strony funkcjonalności w podkatalogu'],
        ['Schemat', 'Plik konwencji i przepływów, na przykład CLAUDE.md albo AGENTS.md', 'CLAUDE.md: reguły repozytorium i wskaźnik do indeksu, bez opisów funkcjonalności'],
        ['Indeks', 'Katalog wszystkich stron z jednozdaniowym opisem', 'Koncentrator na domenę, strona na funkcjonalność, plus jedna reguła czytania'],
        ['Dziennik', 'Zapis chronologiczny: ingesty, zapytania, przebiegi lintu', 'Te same trzy sekcje, jeden wiersz na wpis — dziennik ma być celem wyszukiwania, nie drugą wiki'],
      ],
    },
    en: {
      headers: ['Layer', 'In the gist', 'On our side'],
      rows: [
        ['Raw sources', 'An immutable collection of articles, PDFs and images', 'No such layer — the code itself is the source of truth and the wiki summarizes it'],
        ['The wiki', 'A directory of markdown files the model owns', 'Domain hubs at the root, feature pages in a subfolder'],
        ['The schema', 'A conventions-and-workflows file, e.g. CLAUDE.md or AGENTS.md', 'CLAUDE.md: repo-wide rules and the pointer to the index, no feature descriptions'],
        ['The index', 'A catalog of every page with a one-line summary', 'A hub per domain, a page per feature, plus one rule on how to read a page'],
        ['The log', 'A chronological record: ingests, queries, lint passes', 'The same three sections, one line per entry — the log is a search target, not a second wiki'],
      ],
    },
    ru: {
      headers: ['Слой', 'У Карпатого', 'У нас'],
      rows: [
        ['Сырые источники', 'Неизменяемая коллекция статей, PDF и изображений', 'Такого слоя нет — источник истины сам код, а вики его конспектирует'],
        ['Вики', 'Каталог markdown-файлов, которым владеет модель', 'Хабы доменов в корне, страницы фич во вложенной папке'],
        ['Схема', 'Файл конвенций и процессов, например CLAUDE.md или AGENTS.md', 'CLAUDE.md: правила репозитория и указатель на индекс, без описаний фич'],
        ['Индекс', 'Каталог всех страниц с однострочным описанием', 'Хаб на домен, страница на фичу и одно правило о том, как читать страницу'],
        ['Журнал', 'Хронологическая запись: ингесты, запросы, проходы линта', 'Те же три секции, одна строка на запись — журнал это цель поиска, а не вторая вики'],
      ],
    },
  },
  'llm-wiki-operations': {
    pl: {
      headers: ['Operacja', 'Rytuał u nas', 'Co po nim zostaje'],
      rows: [
        ['Ingest', 'Zamknięcie zadania: zgłoszenie, strona funkcjonalności, wiersz w dzienniku', 'Zaktualizowana strona i jeden wiersz w sekcji ingestów'],
        ['Query', 'Najpierw wiki, potem kod; odpowiedź z podaną ścieżką strony', 'Znalezisko dopisane do strony i wiersz w sekcji zapytań — także gdy kod się nie zmienił'],
        ['Lint maszynowy', 'Dwa skrypty Pythona co tydzień w CI, bez wywołania modelu', 'Komentarz do jednego długowiecznego zgłoszenia: martwe linki, sieroty, strony wyprzedzone przez kod'],
        ['Lint czytający', 'Audyt w sesji: dwie, trzy strony porządnie zamiast przeglądu wszystkich', 'Poprawione twierdzenia i wiersz w sekcji przebiegów lintu'],
      ],
    },
    en: {
      headers: ['Operation', 'Our ritual', 'What it leaves behind'],
      rows: [
        ['Ingest', 'Closing a task: the issue, the feature page, one line in the log', 'An updated page and one line in the ingests section'],
        ['Query', 'Wiki before code; answer with the page path cited', 'A finding added to a page and a line in the queries section — even when no code changed'],
        ['Machine lint', 'Two Python scripts weekly in CI, with no model call', 'A comment on one long-lived issue: dead links, orphans, pages the code has moved past'],
        ['Reading lint', 'An in-session audit: two or three pages properly, not a skim of all', 'Corrected claims and a line in the lint-passes section'],
      ],
    },
    ru: {
      headers: ['Операция', 'Наш ритуал', 'Что после него остаётся'],
      rows: [
        ['Ingest', 'Закрытие задачи: issue, страница фичи, строка в журнале', 'Обновлённая страница и одна строка в секции ингестов'],
        ['Query', 'Сначала вики, потом код; ответ со ссылкой на путь страницы', 'Находка, дописанная на страницу, и строка в секции запросов — даже если код не менялся'],
        ['Машинный линт', 'Два python-скрипта еженедельно в CI, без вызова модели', 'Комментарий к одному долгоживущему issue: мёртвые ссылки, сироты, отставшие страницы'],
        ['Читающий линт', 'Аудит в сессии: две-три страницы как следует, а не беглый просмотр всех', 'Исправленные утверждения и строка в секции проходов линта'],
      ],
    },
  },
  'llm-wiki-gaps': {
    pl: {
      headers: ['Luka', 'Dlaczego to ważne', 'Co z tym zrobimy'],
      rows: [
        ['Sekcja zapytań w dzienniku pusta', 'Wiki kumuluje się wyłącznie ze zmian, nigdy z pytań', 'Wbudować zapis odpowiedzi w rytuał, zamiast zostawiać go jako decyzję'],
        ['52 484 słowa wciąż w CLAUDE.md', 'Reguła „przenosi ten, kto dotyka” nigdy nie ruszy funkcjonalności, których nikt nie dotyka', 'Nazwać resztę tym, co żyje w schemacie, albo domknąć migrację świadomie'],
        ['Lint sprawdza tylko ścieżki od korzenia repozytorium', 'Ścieżki cytowane względem aplikacji nie są sprawdzane wcale', 'Rozszerzyć dopiero wtedy, gdy da się to zrobić bez zgadywania katalogu bazowego'],
        ['Raport o dezaktualizacji liczy commity, nie treść', 'Trzy commity kosmetyczne wyglądają jak trzy łamiące opisany mechanizm', 'Traktować jako kolejność priorytetów dla człowieka, nie jako werdykt'],
        ['Koncentratory nieprzeczytane od maja', 'Najwyższy poziom nawigacji to ten sam artefakt, który raz już skłamał', 'Następny cel jest wskazany w dzienniku: strona API, 46 commitów schematu bazy'],
        ['Plik trendów zdrowia ma jeden punkt z 14 maja', 'Bez trendu nie widać, czy wiki żyje, czy umiera', 'Odkładać cotygodniowy wynik do pliku, nie tylko w komentarz do zgłoszenia'],
        ['Brak pomiaru oszczędności', 'Każda podana dziś liczba oszczędności byłaby zmyślona', 'Zmierzyć średnią objętość czytania na sesję, przed i po, na porównywalnych zadaniach'],
      ],
    },
    en: {
      headers: ['Gap', 'Why it matters', 'What we will do'],
      rows: [
        ['The log’s queries section is empty', 'The wiki accumulates only from changes, never from questions', 'Build filing an answer into a ritual instead of leaving it as a decision'],
        ['52,484 words still in CLAUDE.md', 'The rule "whoever touches it moves it" never moves a feature nobody touches', 'Either name the remainder what lives in the schema, or close the migration deliberately'],
        ['The lint only checks repo-root paths', 'Paths cited relative to an app are not checked at all', 'Extend it only once it can be done without guessing a base directory'],
        ['The staleness report counts commits, not substance', 'Three cosmetic commits look like three that broke the mechanism', 'Treat it as a priority order for a human, never as a verdict'],
        ['The hubs have not been re-read since May', 'The top level of navigation is the artifact that already lied once', 'The next target is named in the log: the API page, 46 commits of schema behind'],
        ['The health-trends file holds one datapoint from 14 May', 'Without a trend you cannot see whether the wiki is alive or dying', 'Append the weekly result to a file, not only to an issue comment'],
        ['No measurement of the saving', 'Any savings figure quoted today would be invented', 'Measure the average volume read per session, before and after, on comparable tasks'],
      ],
    },
    ru: {
      headers: ['Пробел', 'Почему это важно', 'Что будем делать'],
      rows: [
        ['Секция запросов в журнале пуста', 'Вики накапливается только из изменений и никогда из вопросов', 'Встроить фиксацию ответа в ритуал, а не оставлять её решением'],
        ['52 484 слова всё ещё в CLAUDE.md', 'Правило «переносит тот, кто трогает» не перенесёт фичу, которую никто не трогает', 'Либо честно назвать остаток тем, что живёт в схеме, либо закрыть миграцию осознанно'],
        ['Линт проверяет только пути от корня репозитория', 'Пути, процитированные относительно приложения, не проверяются вообще', 'Расширять только тогда, когда это можно сделать без угадывания базового каталога'],
        ['Отчёт о протухании считает коммиты, а не суть', 'Три косметических коммита выглядят как три, сломавших механизм', 'Считать его порядком приоритета для человека, а не вердиктом'],
        ['Хабы не перечитаны с мая', 'Верхний уровень навигации — тот самый артефакт, который однажды соврал', 'Следующая цель названа в журнале: страница API, 46 коммитов схемы позади'],
        ['В файле трендов одна точка от 14 мая', 'Без тренда не видно, живёт вики или умирает', 'Складывать еженедельный результат в файл, а не только в комментарий к issue'],
        ['Экономия не измерена', 'Любая названная сегодня цифра экономии была бы выдуманной', 'Замерить средний объём прочитанного за сессию до и после на сопоставимых задачах'],
      ],
    },
  },
  'promo-video-pipelines': {
    pl: {
      headers: ['', 'A: zrzuty ekranu', 'B: prezentacja funkcji', 'C: film proceduralny'],
      rows: [
        ['Wejście', 'Prawdziwe zrzuty z telefonu lub przeglądarki plus listy PHASES i PILLS', 'Surowe nagranie animowanej prezentacji funkcji w samej aplikacji', 'Brief, wiki produktu, plik motywu aplikacji'],
        ['Narzędzia', 'Python, Pillow 12, imageio, numpy, imageio-ffmpeg', 'Python, numpy, ffmpeg przez potok', 'JavaScript (Canvas 2D), Web Audio, Playwright z Chromium bez okna, ffmpeg, agenci Claude Code'],
        ['Wynik', 'MP4 9:16 lub 4:5 w 30 fps i GIF o szerokości 600 px, bez dźwięku', 'MP4 9:16 o długości 19 s z cichą ścieżką stereo AAC', '30 s, 1080×1920, 24 fps, syntetyzowana muzyka, wersje PL i EN'],
        ['Kiedy go używamy', 'Kampania jednej funkcji, która ma pokazać prawdziwe ekrany; ok. 77 skryptów na ok. 37 kampanii', 'Jedna rolka, która przechodzi przez kilka funkcji w prawdziwym interfejsie', 'Reklama-opowieść z jedną puentą, w której ruch i muzyka niosą przekaz'],
      ],
    },
    en: {
      headers: ['', 'A: screenshots', 'B: feature tour', 'C: procedural film'],
      rows: [
        ['Input', 'Real phone or browser screenshots plus the PHASES and PILLS lists', 'A raw recording of the app\'s own animated feature tour', 'A brief, the product wiki, the app theme file'],
        ['Tools', 'Python, Pillow 12, imageio, numpy, imageio-ffmpeg', 'Python, numpy, ffmpeg over a pipe', 'JavaScript (Canvas 2D), Web Audio, Playwright with headless Chromium, ffmpeg, Claude Code agents'],
        ['Output', '9:16 or 4:5 MP4 at 30 fps and a 600 px-wide GIF, no audio', 'A 19 s 9:16 MP4 with a silent stereo AAC track', '30 s, 1080×1920, 24 fps, synthesized score, PL and EN versions'],
        ['When we use it', 'A single-feature campaign that should show the real screens; about 77 scripts for about 37 campaigns', 'One reel that walks through several features in the real UI', 'A story ad with one premise, where motion and music carry the message'],
      ],
    },
    ru: {
      headers: ['', 'A: скриншоты', 'B: тур по функциям', 'C: процедурный фильм'],
      rows: [
        ['Вход', 'Настоящие скриншоты телефона или браузера плюс списки PHASES и PILLS', 'Сырая запись анимированного тура по функциям внутри самого приложения', 'Бриф, вики продукта, файл темы приложения'],
        ['Инструменты', 'Python, Pillow 12, imageio, numpy, imageio-ffmpeg', 'Python, numpy, ffmpeg через пайп', 'JavaScript (Canvas 2D), Web Audio, Playwright с headless Chromium, ffmpeg, агенты Claude Code'],
        ['Результат', 'MP4 9:16 или 4:5 в 30 fps и GIF шириной 600 px, без звука', 'MP4 9:16 длиной 19 с с тихой стереодорожкой AAC', '30 с, 1080×1920, 24 fps, синтезированная музыка, версии PL и EN'],
        ['Когда используем', 'Кампания одной фичи, где нужно показать настоящие экраны; около 77 скриптов на около 37 кампаний', 'Один ролик, который проходит по нескольким функциям в настоящем интерфейсе', 'Реклама-история с одной идеей, где сообщение несут движение и музыка'],
      ],
    },
  },
  'promo-reel-frame': {
    pl: {
      variant: 'code',
      headers: ['Fragment kodu (Python, potok A)', 'Co robi'],
      rows: [
        ['def ease(t): return t*t*(3 - 2*t)', 'Smoothstep: zerowa prędkość na początku i końcu przejazdu, bez szarpnięcia ruchu liniowego'],
        ['content = Image.new("RGBA", (VW, VH), (22, 22, 27, 255))', 'Ciemny „ekran” o rozmiarze wyświetlacza telefonu'],
        ['content.alpha_composite(shots[scene], (0, int(-e*VH)))', 'Bieżący zrzut wyjeżdża w górę o ułamek e wysokości ekranu'],
        ['if off > 0: content.alpha_composite(shots[nxt], (0, int((1-e)*VH)))', 'W trakcie przejścia następny zrzut wjeżdża od dołu'],
        ['content.putalpha(mask)', 'Maska prostokąta z zaokrąglonymi rogami przycina oba zrzuty do kształtu ekranu'],
        ['frame.alpha_composite(content, (VX, VY))', 'Złożenie na tło policzone raz przed pętlą'],
        ['paste_alpha(frame, tops[pc], max(0.0, 1 - 2*e))', 'Stary nagłówek gaśnie w pierwszej połowie przejścia'],
        ['paste_alpha(frame, tops[pn], max(0.0, 2*e - 1))', 'Nowy nagłówek pojawia się w drugiej połowie, więc teksty nigdy się nie nakładają'],
      ],
    },
    en: {
      variant: 'code',
      headers: ['Code fragment (Python, pipeline A)', 'What it does'],
      rows: [
        ['def ease(t): return t*t*(3 - 2*t)', 'Smoothstep: zero velocity at both ends of the slide, none of the jolt of linear motion'],
        ['content = Image.new("RGBA", (VW, VH), (22, 22, 27, 255))', 'A dark "screen" the size of the phone display'],
        ['content.alpha_composite(shots[scene], (0, int(-e*VH)))', 'The current screenshot slides up by a fraction e of the screen height'],
        ['if off > 0: content.alpha_composite(shots[nxt], (0, int((1-e)*VH)))', 'During a transition the next screenshot comes in from below'],
        ['content.putalpha(mask)', 'A rounded-rect mask clips both screenshots to the screen shape'],
        ['frame.alpha_composite(content, (VX, VY))', 'Composite onto the background computed once before the loop'],
        ['paste_alpha(frame, tops[pc], max(0.0, 1 - 2*e))', 'The old headline fades out in the first half of the transition'],
        ['paste_alpha(frame, tops[pn], max(0.0, 2*e - 1))', 'The new headline fades in during the second half, so the two never overlap'],
      ],
    },
    ru: {
      variant: 'code',
      headers: ['Фрагмент кода (Python, конвейер A)', 'Что делает'],
      rows: [
        ['def ease(t): return t*t*(3 - 2*t)', 'Smoothstep: нулевая скорость в начале и в конце сдвига, без рывка линейного движения'],
        ['content = Image.new("RGBA", (VW, VH), (22, 22, 27, 255))', 'Тёмный «экран» размером с дисплей телефона'],
        ['content.alpha_composite(shots[scene], (0, int(-e*VH)))', 'Текущий скриншот уезжает вверх на долю e высоты экрана'],
        ['if off > 0: content.alpha_composite(shots[nxt], (0, int((1-e)*VH)))', 'Во время перехода следующий скриншот въезжает снизу'],
        ['content.putalpha(mask)', 'Маска скруглённого прямоугольника обрезает оба скриншота по форме экрана'],
        ['frame.alpha_composite(content, (VX, VY))', 'Наложение на фон, посчитанный один раз до цикла'],
        ['paste_alpha(frame, tops[pc], max(0.0, 1 - 2*e))', 'Старый заголовок гаснет в первой половине перехода'],
        ['paste_alpha(frame, tops[pn], max(0.0, 2*e - 1))', 'Новый заголовок проявляется во второй половине, поэтому тексты никогда не накладываются'],
      ],
    },
  },
  'promo-film-contract': {
    pl: {
      variant: 'code',
      headers: ['Fragment kodu (JavaScript, potok C)', 'Znaczenie'],
      rows: [
        ["FILM.TIMELINE = { title: 'Paragon, który liczy się sam', bpm: 120, duration: 30, fps: 24, width: 1080, height: 1920, shots: […], cues: […] }", 'Cały film jako dane: tempo, długość, format, lista ujęć i lista zdarzeń dźwiękowych'],
        ["{ id: 'today-coin', file: '11-today-coin.js', start: 20, end: 23, mode: 'illustrated', title: 'Safe to spend today', brief: '…' }", 'Jedno ujęcie: zaczyna się i kończy na beacie, ma tryb (ilustracja lub schemat) i brief dla autora sceny'],
        ["{ t: 20.5, kind: 'hit', note: 'The coin: bright FM bell, tock and noise burst ka-ching, sub hit' }", 'Jedno z 46 zdarzeń dźwiękowych w receipt-journey; muzyka i obraz czytają ten sam czas'],
        ["FILM.scene({ id: 'egg-blueprint', draw(ctx, t, info) { … } })", 'Kontrakt sceny; id musi odpowiadać ujęciu z FILM.TIMELINE.shots'],
        ['t, info: { dur, p, T, frame, W, H, lib, shot }', 't to sekundy od początku ujęcia (0 … info.dur); info niesie długość, czas globalny, numer klatki, wymiary i bibliotekę pomocniczą'],
        ['const B_LAND = 0.5; // T 20.5 beat 2: the coin lands, yellow ring bursts', 'Beaty jako nazwane stałe: komentarz podaje czas globalny i numer beatu'],
        ['const GLINTS = [1.0, 1.5, 2.0, 2.5]; // a glint every beat', 'Przy 120 bpm beat trwa 0,5 s, więc błysk co beat to co pół sekundy'],
        ['const tw = L.onTwos(t);', 'Czas skwantowany do 1/12 s — animacja „na dwójkach”'],
        ['const LAT = 0.006;', 'Kompensacja 6 ms opóźnienia kompresora w ścieżce dźwiękowej'],
      ],
    },
    en: {
      variant: 'code',
      headers: ['Code fragment (JavaScript, pipeline C)', 'Meaning'],
      rows: [
        ["FILM.TIMELINE = { title: 'Paragon, który liczy się sam', bpm: 120, duration: 30, fps: 24, width: 1080, height: 1920, shots: […], cues: […] }", 'The whole film as data: tempo, length, format, the shot list and the audio cue list'],
        ["{ id: 'today-coin', file: '11-today-coin.js', start: 20, end: 23, mode: 'illustrated', title: 'Safe to spend today', brief: '…' }", 'One shot: starts and ends on a beat, has a mode (illustrated or schematic) and a brief for the scene author'],
        ["{ t: 20.5, kind: 'hit', note: 'The coin: bright FM bell, tock and noise burst ka-ching, sub hit' }", 'One of the 46 audio cues in receipt-journey; music and picture read the same clock'],
        ["FILM.scene({ id: 'egg-blueprint', draw(ctx, t, info) { … } })", 'The scene contract; the id must match a shot in FILM.TIMELINE.shots'],
        ['t, info: { dur, p, T, frame, W, H, lib, shot }', 't is seconds since the shot started (0 … info.dur); info carries the duration, global time, frame number, dimensions and the helper library'],
        ['const B_LAND = 0.5; // T 20.5 beat 2: the coin lands, yellow ring bursts', 'Beats as named constants: the comment gives the global time and the beat number'],
        ['const GLINTS = [1.0, 1.5, 2.0, 2.5]; // a glint every beat', 'At 120 bpm a beat lasts 0.5 s, so a glint every beat is one every half second'],
        ['const tw = L.onTwos(t);', 'Time quantized to 1/12 s — animation "on twos"'],
        ['const LAT = 0.006;', 'Compensation for the compressor\'s 6 ms delay in the audio chain'],
      ],
    },
    ru: {
      variant: 'code',
      headers: ['Фрагмент кода (JavaScript, конвейер C)', 'Смысл'],
      rows: [
        ["FILM.TIMELINE = { title: 'Paragon, który liczy się sam', bpm: 120, duration: 30, fps: 24, width: 1080, height: 1920, shots: […], cues: […] }", 'Весь фильм как данные: темп, длина, формат, список планов и список звуковых событий'],
        ["{ id: 'today-coin', file: '11-today-coin.js', start: 20, end: 23, mode: 'illustrated', title: 'Safe to spend today', brief: '…' }", 'Один план: начинается и заканчивается на бите, имеет режим (иллюстрация или схема) и бриф для автора сцены'],
        ["{ t: 20.5, kind: 'hit', note: 'The coin: bright FM bell, tock and noise burst ka-ching, sub hit' }", 'Одно из 46 звуковых событий в receipt-journey; музыка и картинка читают одни и те же часы'],
        ["FILM.scene({ id: 'egg-blueprint', draw(ctx, t, info) { … } })", 'Контракт сцены; id обязан совпадать с планом из FILM.TIMELINE.shots'],
        ['t, info: { dur, p, T, frame, W, H, lib, shot }', 't — секунды от начала плана (0 … info.dur); в info длительность, глобальное время, номер кадра, размеры и вспомогательная библиотека'],
        ['const B_LAND = 0.5; // T 20.5 beat 2: the coin lands, yellow ring bursts', 'Биты как именованные константы: в комментарии глобальное время и номер бита'],
        ['const GLINTS = [1.0, 1.5, 2.0, 2.5]; // a glint every beat', 'При 120 bpm бит длится 0,5 с, так что блик на каждый бит — это раз в полсекунды'],
        ['const tw = L.onTwos(t);', 'Время, квантованное до 1/12 с, — анимация «на двойках»'],
        ['const LAT = 0.006;', 'Компенсация 6 мс задержки компрессора в звуковой цепочке'],
      ],
    },
  },
  'promo-video-delivery': {
    pl: {
      headers: ['Wersja', 'Format', 'Obraz', 'Dźwięk'],
      rows: [
        ['A — rolka 9:16', '1080×1920, 30 fps', 'H.264 Main@4.0, yuv420p, CRF 18, faststart', 'Brak — muzykę wybiera się w aplikacji Instagram lub TikTok'],
        ['A — rolka 4:5', '1080×1344, 30 fps', 'Jak wyżej', 'Brak'],
        ['A — GIF', 'Szerokość 600 px', 'GIF', '—'],
        ['B — rolka z prezentacji', '1080×1920, fps z nagrania', 'H.264 Main@4.0, yuv420p, CRF 18, preset slow, faststart', 'Cicha ścieżka stereo AAC (anullsrc, 44,1 kHz)'],
        ['C — master filmu', '1080×1920, 24 fps', 'H.264, CRF 16, yuv420p, BT.709; 34–43 Mb/s, 120–155 MB na 30 s', 'AAC 192 kb/s, 48 kHz, stereo; surowa ścieżka ok. −16,2 LUFS'],
        ['C — wersja na telefon', '720×1280, 24 fps', 'H.264, CRF 23', 'AAC'],
        ['C — wersja do social mediów', '1080×1920, 24 fps', 'H.264, ok. 19 Mb/s', 'AAC po loudnorm I=−14, TP=−1,5, LRA=11; od −13,1 do −14 LUFS'],
      ],
    },
    en: {
      headers: ['Version', 'Format', 'Video', 'Audio'],
      rows: [
        ['A — 9:16 reel', '1080×1920, 30 fps', 'H.264 Main@4.0, yuv420p, CRF 18, faststart', 'None — music is picked in the Instagram or TikTok app'],
        ['A — 4:5 reel', '1080×1344, 30 fps', 'As above', 'None'],
        ['A — GIF', '600 px wide', 'GIF', '—'],
        ['B — feature-tour reel', '1080×1920, fps from the recording', 'H.264 Main@4.0, yuv420p, CRF 18, preset slow, faststart', 'Silent stereo AAC (anullsrc, 44.1 kHz)'],
        ['C — film master', '1080×1920, 24 fps', 'H.264, CRF 16, yuv420p, BT.709; 34–43 Mb/s, 120–155 MB per 30 s', 'AAC 192 kbps, 48 kHz, stereo; raw score about −16.2 LUFS'],
        ['C — phone transcode', '720×1280, 24 fps', 'H.264, CRF 23', 'AAC'],
        ['C — social transcode', '1080×1920, 24 fps', 'H.264, about 19 Mb/s', 'AAC after loudnorm I=−14, TP=−1.5, LRA=11; −13.1 to −14 LUFS'],
      ],
    },
    ru: {
      headers: ['Версия', 'Формат', 'Видео', 'Звук'],
      rows: [
        ['A — ролик 9:16', '1080×1920, 30 fps', 'H.264 Main@4.0, yuv420p, CRF 18, faststart', 'Нет — музыку выбирают в приложении Instagram или TikTok'],
        ['A — ролик 4:5', '1080×1344, 30 fps', 'Как выше', 'Нет'],
        ['A — GIF', 'Ширина 600 px', 'GIF', '—'],
        ['B — ролик из тура по функциям', '1080×1920, fps как в записи', 'H.264 Main@4.0, yuv420p, CRF 18, preset slow, faststart', 'Тихая стереодорожка AAC (anullsrc, 44,1 кГц)'],
        ['C — мастер фильма', '1080×1920, 24 fps', 'H.264, CRF 16, yuv420p, BT.709; 34–43 Мбит/с, 120–155 МБ на 30 с', 'AAC 192 кбит/с, 48 кГц, стерео; сырая дорожка около −16,2 LUFS'],
        ['C — версия для телефона', '720×1280, 24 fps', 'H.264, CRF 23', 'AAC'],
        ['C — версия для соцсетей', '1080×1920, 24 fps', 'H.264, около 19 Мбит/с', 'AAC после loudnorm I=−14, TP=−1,5, LRA=11; от −13,1 до −14 LUFS'],
      ],
    },
  },
  // Part 2 of the promo-video article: the "Мультики кодом на Opus 5.5" guide's practices
  // against what the ad-film skill already did, and what ABA-632 added.
  'pencil-films-methodology': {
    pl: {
      headers: ['Praktyka z poradnika', 'U nas wcześniej', 'Co zrobiliśmy'],
      rows: [
        ['Rysunek jako kod (JavaScript, canvas)', 'Było', '—'],
        ['Rysunki „na dwójkach”: 12/s przy 24 fps', 'Było', '—'],
        ['„Gotujące się” linie z generatora z ziarnem', 'Było', '—'],
        ['Szrafowanie i linie konstrukcyjne', 'Było', 'Rozbudowane w zestaw ołówkowy'],
        ['Syntetyzowany dźwięk, zdarzenia widoczne w kadrze', 'Było', '—'],
        ['Scenorys → sceny → klatki → dźwięk → render', 'Było', '—'],
        ['Agenci-krytycy oglądają klatki; styl w skillu', 'Było', '—'],
        ['Narastająca lista pułapek', 'Brak', 'PITFALLS.md, ok. 35 wierszy'],
        ['Jawne reguły opowieści', 'Brak', 'Cztery reguły w skillu'],
        ['Wygląd ołówka, palety jako role', 'Brak', 'pencil-film, sześć motywów'],
        ['Renderer HyperFrames', 'Brak', 'Wypróbowany: dobre narzędzia, nie szybszy'],
      ],
    },
    en: {
      headers: ['Practice from the guide', 'Before', 'What we did'],
      rows: [
        ['Drawing as code (JavaScript, canvas)', 'Had it', '—'],
        ['Drawings on twos: 12/s at 24 fps', 'Had it', '—'],
        ['Boiling lines from a seeded generator', 'Had it', '—'],
        ['Hatching and construction lines', 'Had it', 'Grown into a pencil kit'],
        ['Synthesized sound, cues visible in the frame', 'Had it', '—'],
        ['Storyboard → scenes → frames → sound → render', 'Had it', '—'],
        ['Critic agents review frames; style in a skill', 'Had it', '—'],
        ['A cumulative pitfalls list', 'Missing', 'PITFALLS.md, ~35 rows'],
        ['Explicit story rules', 'Missing', 'Four rules in the skill'],
        ['A pencil look, palettes as roles', 'Missing', 'pencil-film, six themes'],
        ['The HyperFrames renderer', 'Missing', 'Tried: good tooling, not faster'],
      ],
    },
    ru: {
      headers: ['Практика из методички', 'У нас до этого', 'Что сделали'],
      rows: [
        ['Рисунок как код (JavaScript, canvas)', 'Было', '—'],
        ['Рисунки «на двойках»: 12/с при 24 fps', 'Было', '—'],
        ['«Кипящие» линии от генератора с сидом', 'Было', '—'],
        ['Штриховка и строительные линии', 'Было', 'Выросли в карандашный набор'],
        ['Синтезированный звук, события видны в кадре', 'Было', '—'],
        ['Раскадровка → сцены → кадры → звук → рендер', 'Было', '—'],
        ['Агенты-критики смотрят кадры; стиль в скилле', 'Было', '—'],
        ['Накопительный список граблей', 'Не было', 'PITFALLS.md, ~35 строк'],
        ['Явные правила истории', 'Не было', 'Четыре правила в скилле'],
        ['Карандашный вид, палитры как роли', 'Не было', 'pencil-film, шесть тем'],
        ['Рендерер HyperFrames', 'Не было', 'Попробовали: хорошие инструменты, не быстрее'],
      ],
    },
  },
  // ngx-open-web-ui-chat-tutorial. Code lines follow the package README
  // (micode-ai/ngx-open-web-ui-chat, v1.1.x): standalone OpenwebuiChatComponent, zoneless Angular 20.
  'ngx-chat-install': {
    pl: {
      variant: 'code',
      headers: ['Polecenie', 'Po co'],
      rows: [
        ['npm install ngx-open-web-ui-chat', 'Sam komponent'],
        ['npm install ngx-markdown marked socket.io-client', 'Zależności peer, jeśli aplikacja jeszcze ich nie ma'],
      ],
    },
    en: {
      variant: 'code',
      headers: ['Command', 'Why'],
      rows: [
        ['npm install ngx-open-web-ui-chat', 'The component itself'],
        ['npm install ngx-markdown marked socket.io-client', 'Peer dependencies, if the app does not have them yet'],
      ],
    },
    ru: {
      variant: 'code',
      headers: ['Команда', 'Зачем'],
      rows: [
        ['npm install ngx-open-web-ui-chat', 'Сам компонент'],
        ['npm install ngx-markdown marked socket.io-client', 'Peer-зависимости, если их ещё нет в приложении'],
      ],
    },
  },
  'ngx-chat-providers': {
    pl: {
      variant: 'code',
      headers: ['Kod (main.ts, angular.json)', 'Co robi'],
      rows: [
        ['bootstrapApplication(AppComponent, { providers: [ ... ] })', 'Providery z kolejnych wierszy trafiają do tej tablicy w main.ts'],
        ['provideZonelessChangeDetection()', 'Detekcja zmian bez zone.js — tak działa komponent'],
        ['provideHttpClient(withInterceptorsFromDi())', 'Wywołania API Open WebUI'],
        ['provideMarkdown()', 'Renderowanie odpowiedzi modelu jako markdown'],
        ['"polyfills": []', 'W angular.json: usuń zone.js z polyfills'],
      ],
    },
    en: {
      variant: 'code',
      headers: ['Code (main.ts, angular.json)', 'What it does'],
      rows: [
        ['bootstrapApplication(AppComponent, { providers: [ ... ] })', 'The providers in the next rows go into this array in main.ts'],
        ['provideZonelessChangeDetection()', 'Change detection without zone.js, which is how the component runs'],
        ['provideHttpClient(withInterceptorsFromDi())', 'Calls to the Open WebUI API'],
        ['provideMarkdown()', "Renders the model's answers as markdown"],
        ['"polyfills": []', 'In angular.json: remove zone.js from polyfills'],
      ],
    },
    ru: {
      variant: 'code',
      headers: ['Код (main.ts, angular.json)', 'Что делает'],
      rows: [
        ['bootstrapApplication(AppComponent, { providers: [ ... ] })', 'Провайдеры из следующих строк добавляются в этот массив в main.ts'],
        ['provideZonelessChangeDetection()', 'Обнаружение изменений без zone.js — так работает компонент'],
        ['provideHttpClient(withInterceptorsFromDi())', 'Вызовы API Open WebUI'],
        ['provideMarkdown()', 'Отображение ответов модели как markdown'],
        ['"polyfills": []', 'В angular.json: уберите zone.js из polyfills'],
      ],
    },
  },
  'ngx-chat-component': {
    pl: {
      variant: 'code',
      headers: ['Kod komponentu', 'Co robi'],
      rows: [
        ["import { OpenwebuiChatComponent } from 'ngx-open-web-ui-chat';", 'Komponent standalone — bez NgModule'],
        ['imports: [OpenwebuiChatComponent],', 'Dodaj go do imports swojego komponentu'],
        ['<openwebui-chat', 'Znacznik czatu w szablonie'],
        ['[endpoint]="\'https://ai.example.com\'"', 'Adres Twojej instancji Open WebUI'],
        ['[modelId]="\'llama3\'"', 'Identyfikator modelu, tak jak pokazuje go Open WebUI'],
        ['[apiKey]="apiKey"></openwebui-chat>', 'Klucz API Open WebUI'],
      ],
    },
    en: {
      variant: 'code',
      headers: ['Component code', 'What it does'],
      rows: [
        ["import { OpenwebuiChatComponent } from 'ngx-open-web-ui-chat';", 'A standalone component, no NgModule'],
        ['imports: [OpenwebuiChatComponent],', "Add it to your component's imports"],
        ['<openwebui-chat', 'The chat tag in your template'],
        ['[endpoint]="\'https://ai.example.com\'"', 'Address of your Open WebUI instance'],
        ['[modelId]="\'llama3\'"', 'Model id as Open WebUI lists it'],
        ['[apiKey]="apiKey"></openwebui-chat>', 'Open WebUI API key'],
      ],
    },
    ru: {
      variant: 'code',
      headers: ['Код компонента', 'Что делает'],
      rows: [
        ["import { OpenwebuiChatComponent } from 'ngx-open-web-ui-chat';", 'Standalone-компонент, без NgModule'],
        ['imports: [OpenwebuiChatComponent],', 'Добавьте его в imports своего компонента'],
        ['<openwebui-chat', 'Тег чата в шаблоне'],
        ['[endpoint]="\'https://ai.example.com\'"', 'Адрес вашего экземпляра Open WebUI'],
        ['[modelId]="\'llama3\'"', 'Идентификатор модели, как его показывает Open WebUI'],
        ['[apiKey]="apiKey"></openwebui-chat>', 'API-ключ Open WebUI'],
      ],
    },
  },
  // Claude Code mods article (2026-10-19). "Expected effect" cells are expectations at
  // publication, not measured results: the article says so and promises a follow-up.
  'claude-code-mods': {
    pl: {
      headers: ['Mod', 'Problem', 'Co robi', 'Oczekiwany efekt'],
      rows: [
        ['prod-radar', 'Stan produkcji widać dopiero, gdy ktoś sprawdzi', 'Health każdego projektu w linii statusu co 90 s, pasek i powiadomienie przy awarii, dysk VPS, śledzenie deployu po git push', 'Awaria zauważona w ciągu 90 s pracy w sesji, deploy bez ręcznego pilnowania'],
        ['vps-guard', 'Zasady wspólnego serwera i gita żyją tylko w pamięci', 'Odmawia niszczących komend Dockera, force-pusha na gałęzie chronione, pusha bez pull i commitów łamiących konwencję', 'Klasa „usunąłem cudzą bazę” niemożliwa domyślnie'],
        ['prod-query', 'Agent nie może czytać produkcji, więc człowiek kopiuje komendy', 'Narzędzie dla modelu: jedno zapytanie SELECT w transakcji READ ONLY, każde potwierdzane przez człowieka, maskowanie danych osobowych', 'Analiza danych w jednym potwierdzonym kroku zamiast ping-ponga'],
        ['finish-task', 'Wiedza o projekcie gnije, gdy pominie się rytuał', 'Po commicie z kodem bez strony wiki, wpisu w logu lub klucza zadania pokazuje przypomnienie', 'Dokumentacja aktualizowana w momencie commita, nie tygodnie później'],
      ],
    },
    en: {
      headers: ['Mod', 'Problem', 'What it does', 'Expected effect'],
      rows: [
        ['prod-radar', 'Production state is visible only when someone checks', 'Health of every project in the status line every 90 s, a band and a notification on failure, VPS disk, a deploy watcher after git push', 'An outage noticed within 90 s of working in a session; deploys without manual watching'],
        ['vps-guard', 'Rules for the shared server and for git live only in memory', 'Refuses destructive Docker commands, force pushes to protected branches, pushes without a pull, and commits that break the conventions', 'The "deleted another project\'s database" class becomes impossible by default'],
        ['prod-query', 'The agent cannot read production, so a person copies commands', 'A tool for the model: one SELECT in a READ ONLY transaction, each call confirmed by a person, personal data masked', 'Data analysis in one confirmed step instead of copy-paste ping-pong'],
        ['finish-task', 'Project knowledge rots when the ritual is skipped', 'After a commit with code but no wiki page, log line or issue key, shows a reminder', 'Docs updated at commit time, not weeks later'],
      ],
    },
    ru: {
      headers: ['Мод', 'Проблема', 'Что делает', 'Ожидаемый эффект'],
      rows: [
        ['prod-radar', 'Состояние прода видно, только когда кто-то проверит', 'Health каждого проекта в строке статуса раз в 90 с, полоса и уведомление при падении, диск VPS, слежение за деплоем после git push', 'Падение замечено за 90 с работы в сессии, деплой без ручного наблюдения'],
        ['vps-guard', 'Правила общего сервера и git живут только в памяти', 'Отклоняет разрушительные команды Docker, force-push в защищённые ветки, push без pull и коммиты, нарушающие соглашения', 'Класс «удалил чужую базу» невозможен по умолчанию'],
        ['prod-query', 'Агент не может читать прод, и человек копирует команды', 'Инструмент для модели: один SELECT в транзакции READ ONLY, каждый вызов подтверждает человек, персональные данные маскируются', 'Анализ данных за один подтверждённый шаг вместо пинг-понга'],
        ['finish-task', 'Знания о проекте гниют, когда ритуал пропущен', 'После коммита с кодом без страницы вики, строки в логе или ключа задачи показывает напоминание', 'Документация обновляется в момент коммита, а не через недели'],
      ],
    },
  },
  'vps-guard-rules': {
    pl: {
      variant: 'code',
      headers: ['Komenda, której agent nie wykona', 'Powód, który czyta model'],
      rows: [
        ['docker volume prune -f', 'Demon Dockera jest wspólny dla kilku projektów, a wolumeny to ich bazy danych. Usuń konkretny wolumen po nazwie i tylko po potwierdzeniu człowieka.'],
        ['docker image prune -a -f', 'Nieużywane, ale otagowane obrazy to cele rollbacku innych projektów. Użyj image prune -f (tylko wiszące).'],
        ['docker compose down -v', 'Usuwa wolumeny stosu razem z bazą. Użyj down bez -v.'],
        ['git push --force origin development', 'Przepisuje wspólną historię. Zrób pull --rebase i zwykły push.'],
        ['git push   (na remote są nowe commity)', 'Upstream ma N commitów, których ta gałąź nie ma. Najpierw git pull --rebase.'],
        ['git commit -m "ABA-12: ..."', 'Bez dwukropka po kluczu zadania: "ABA-12 Zrób coś".'],
      ],
    },
    en: {
      variant: 'code',
      headers: ['Command the agent will not run', 'Reason the model reads'],
      rows: [
        ['docker volume prune -f', 'The Docker daemon is shared by several projects and its volumes are their databases. Remove one volume by name, and only after the person confirms.'],
        ['docker image prune -a -f', 'Unused-but-tagged images are other projects\' rollback targets. Use image prune -f (dangling only).'],
        ['docker compose down -v', 'Deletes the stack\'s volumes, database included. Use down without -v.'],
        ['git push --force origin development', 'Rewrites shared history. Pull --rebase and push normally.'],
        ['git push   (the remote has new commits)', 'The upstream has N commits this branch lacks. Run git pull --rebase first.'],
        ['git commit -m "ABA-12: ..."', 'No colon after the issue key: "ABA-12 Do the thing".'],
      ],
    },
    ru: {
      variant: 'code',
      headers: ['Команда, которую агент не выполнит', 'Причина, которую читает модель'],
      rows: [
        ['docker volume prune -f', 'Демон Docker общий для нескольких проектов, а его тома — их базы данных. Удаляйте конкретный том по имени и только после подтверждения человека.'],
        ['docker image prune -a -f', 'Неиспользуемые, но помеченные образы — цели отката других проектов. Используйте image prune -f (только висячие).'],
        ['docker compose down -v', 'Удаляет тома стека вместе с базой. Используйте down без -v.'],
        ['git push --force origin development', 'Переписывает общую историю. Сделайте pull --rebase и обычный push.'],
        ['git push   (на remote новые коммиты)', 'В upstream N коммитов, которых нет в этой ветке. Сначала git pull --rebase.'],
        ['git commit -m "ABA-12: ..."', 'Без двоеточия после ключа задачи: «ABA-12 Сделать что-то».'],
      ],
    },
  },
  // langgraph-agent-80-tools-structure: counts from createAllTools() in the Accounting AI
  // Agent repo (packages/api/src/services/ai-chat/tools/index.ts) and docs/AI_AGENTS.md.
  // Budget sizes were measured statically on 2026-10-23: getSystemPrompt() output for
  // pl/en/ru, and the description strings / .describe() strings in the tool files.
  'langgraph-agent-80-tools-structure-catalogue': {
    pl: {
      headers: ['Dziedzina', 'Narzędzi', 'Przykłady', 'Kiedy na liście'],
      rows: [
        ['Firma', '4', 'get_company_info, lookup_company_by_nip', 'zawsze'],
        ['Finanse', '1', 'get_financial_summary', 'zawsze'],
        ['Kontrahenci', '4', 'get_contractors, create_contractor', 'zawsze'],
        ['Faktury', '10', 'get_invoices, send_invoice, download_invoice', 'zawsze'],
        ['Użytkownicy wFirma', '3', 'get_users, get_user_companies', 'zawsze'],
        ['Płatności', '5', 'get_payments, add_payment', 'zawsze'],
        ['Wydatki', '3', 'get_expenses, create_expense_from_receipt', 'zawsze'],
        ['Pojazdy', '5', 'get_vehicles, add_vehicle', 'zawsze'],
        ['Terminy i grupy terminów', '10', 'get_terms, get_term_groups', 'zawsze'],
        ['Deklaracje i KPiR', '3', 'get_jpk_vat_declaration, get_pit_declaration, get_tax_registers', 'zawsze'],
        ['Kalendarz podatkowy i Biała Lista', '2', 'get_tax_deadlines, verify_bank_account_white_list', 'zawsze, bez wFirma'],
        ['Dokumenty', '4', 'get_documents, download_document', 'zawsze'],
        ['Księga: lata obrotowe i schematy', '4', 'get_fiscal_years, get_accounting_schemas', 'zawsze'],
        ['Kadry i płace', '15', 'get_employees, calculate_payroll, save_payroll_record', 'gdy podłączony jest serwis HR'],
        ['KSeF', '9', 'send_invoice_to_ksef, create_and_send_to_ksef, get_incoming_ksef_invoices', 'gdy podłączony jest serwis KSeF'],
        ['Razem', '82', '58 bazowych + 15 + 9', '—'],
      ],
    },
    en: {
      headers: ['Domain', 'Tools', 'Examples', 'When it is on the list'],
      rows: [
        ['Company', '4', 'get_company_info, lookup_company_by_nip', 'always'],
        ['Financial', '1', 'get_financial_summary', 'always'],
        ['Contractors', '4', 'get_contractors, create_contractor', 'always'],
        ['Invoices', '10', 'get_invoices, send_invoice, download_invoice', 'always'],
        ['wFirma users', '3', 'get_users, get_user_companies', 'always'],
        ['Payments', '5', 'get_payments, add_payment', 'always'],
        ['Expenses', '3', 'get_expenses, create_expense_from_receipt', 'always'],
        ['Vehicles', '5', 'get_vehicles, add_vehicle', 'always'],
        ['Terms and term groups', '10', 'get_terms, get_term_groups', 'always'],
        ['Declarations and KPiR', '3', 'get_jpk_vat_declaration, get_pit_declaration, get_tax_registers', 'always'],
        ['Tax calendar and White List', '2', 'get_tax_deadlines, verify_bank_account_white_list', 'always, no wFirma needed'],
        ['Documents', '4', 'get_documents, download_document', 'always'],
        ['Ledger: fiscal years and schemas', '4', 'get_fiscal_years, get_accounting_schemas', 'always'],
        ['HR and payroll', '15', 'get_employees, calculate_payroll, save_payroll_record', 'when the HR service is wired'],
        ['KSeF', '9', 'send_invoice_to_ksef, create_and_send_to_ksef, get_incoming_ksef_invoices', 'when the KSeF service is wired'],
        ['Total', '82', '58 base + 15 + 9', '—'],
      ],
    },
    ru: {
      headers: ['Домен', 'Инструментов', 'Примеры', 'Когда в списке'],
      rows: [
        ['Компания', '4', 'get_company_info, lookup_company_by_nip', 'всегда'],
        ['Финансы', '1', 'get_financial_summary', 'всегда'],
        ['Контрагенты', '4', 'get_contractors, create_contractor', 'всегда'],
        ['Счета-фактуры', '10', 'get_invoices, send_invoice, download_invoice', 'всегда'],
        ['Пользователи wFirma', '3', 'get_users, get_user_companies', 'всегда'],
        ['Платежи', '5', 'get_payments, add_payment', 'всегда'],
        ['Расходы', '3', 'get_expenses, create_expense_from_receipt', 'всегда'],
        ['Автомобили', '5', 'get_vehicles, add_vehicle', 'всегда'],
        ['Сроки и группы сроков', '10', 'get_terms, get_term_groups', 'всегда'],
        ['Декларации и KPiR', '3', 'get_jpk_vat_declaration, get_pit_declaration, get_tax_registers', 'всегда'],
        ['Налоговый календарь и Белый список', '2', 'get_tax_deadlines, verify_bank_account_white_list', 'всегда, без wFirma'],
        ['Документы', '4', 'get_documents, download_document', 'всегда'],
        ['Книга: финансовые годы и схемы', '4', 'get_fiscal_years, get_accounting_schemas', 'всегда'],
        ['Кадры и зарплата', '15', 'get_employees, calculate_payroll, save_payroll_record', 'если подключён сервис HR'],
        ['KSeF', '9', 'send_invoice_to_ksef, create_and_send_to_ksef, get_incoming_ksef_invoices', 'если подключён сервис KSeF'],
        ['Итого', '82', '58 базовых + 15 + 9', '—'],
      ],
    },
  },
  'langgraph-agent-80-tools-structure-budget': {
    pl: {
      headers: ['Co trafia do każdego wywołania modelu', 'Rozmiar', 'Skąd liczba'],
      rows: [
        ['Prompt systemowy: rola, język, reguły narzędzi, formatowanie, dane podatkowe 2026', 'ok. 9 500 znaków', 'zmierzony wynik budowania promptu dla pl, en i ru'],
        ['Pamięć długoterminowa', 'do 20 wpisów i 6000 znaków', 'stałe w serwisie pamięci'],
        ['Opisy 82 narzędzi', 'ok. 12 900 znaków; mediana 130, od 33 do 543', 'zmierzone w plikach narzędzi'],
        ['Opisy parametrów', '304 opisy, ok. 10 900 znaków', 'zmierzone w plikach narzędzi'],
        ['Historia rozmowy', 'tylko wiadomości użytkownika i odpowiedzi agenta', 'wyniki narzędzi nie są zapisywane'],
        ['Wyniki narzędzi w bieżącej turze', 'listy do 100 faktur, wydatków lub kontrahentów, 50 dokumentów, 20 rekordów kadrowych', 'limity w kodzie narzędzi'],
        ['Kroki na jedno pytanie', 'maks. 25', 'recursionLimit grafu'],
      ],
    },
    en: {
      headers: ['What goes into every model call', 'Size', 'Where the number comes from'],
      rows: [
        ['System prompt: role, language, tool rules, formatting, 2026 tax data', 'about 9,500 characters', 'measured prompt output for pl, en and ru'],
        ['Long-term memory', 'up to 20 entries and 6,000 characters', 'constants in the memory service'],
        ['Descriptions of the 82 tools', 'about 12,900 characters; median 130, range 33 to 543', 'measured in the tool files'],
        ['Parameter descriptions', '304 descriptions, about 10,900 characters', 'measured in the tool files'],
        ['Conversation history', 'user messages and agent answers only', 'tool results are not stored'],
        ['Tool results in the current turn', 'lists of up to 100 invoices, expenses or contractors, 50 documents, 20 HR records', 'limits in the tool code'],
        ['Steps per question', '25 at most', 'the graph recursionLimit'],
      ],
    },
    ru: {
      headers: ['Что уходит в каждый вызов модели', 'Размер', 'Откуда цифра'],
      rows: [
        ['Системный промпт: роль, язык, правила инструментов, форматирование, налоговые данные 2026', 'около 9 500 символов', 'измеренный результат сборки промпта для pl, en и ru'],
        ['Долговременная память', 'до 20 записей и 6000 символов', 'константы в сервисе памяти'],
        ['Описания 82 инструментов', 'около 12 900 символов; медиана 130, от 33 до 543', 'измерено в файлах инструментов'],
        ['Описания параметров', '304 описания, около 10 900 символов', 'измерено в файлах инструментов'],
        ['История диалога', 'только сообщения пользователя и ответы агента', 'результаты инструментов не сохраняются'],
        ['Результаты инструментов в текущем ходе', 'списки до 100 счетов, расходов или контрагентов, 50 документов, 20 кадровых записей', 'лимиты в коде инструментов'],
        ['Шагов на один вопрос', 'не больше 25', 'recursionLimit графа'],
      ],
    },
  },
  // Third-party rows describe each tool only by what its own public pages state (checked
  // 2026-10-23): evosuite.org, cover-docs.diffblue.com, qodo.ai + docs.qodo.ai, testsprite.com,
  // contextqa.com. Category-level, no rankings. Testing AI row: micode-ai/testing-ai-assistant.
  'ai-test-cases-from-source-code-tools': {
    pl: {
      headers: ['Narzędzie', 'Od czego zaczyna', 'Co powstaje', 'Jak działa'],
      rows: [
        ['EvoSuite', 'Kod w Javie', 'Testy jednostkowe JUnit', 'Generowanie metodą przeszukiwania (search-based)'],
        ['Diffblue Cover', 'Projekty w Javie i Kotlinie', 'Testy jednostkowe', 'Uczenie ze wzmocnieniem; wtyczka IntelliJ, CLI, integracja z CI'],
        ['Qodo', 'Kod w IDE i pull requesty', 'Przeglądy PR; testy generowane we wtyczce IDE', 'Platforma przeglądu kodu AI; VS Code i JetBrains'],
        ['TestSprite', 'Kod, PRD i działająca aplikacja', 'Testy end-to-end', 'Agent uruchamia testy w chmurze; harmonogram, CLI i MCP'],
        ['ContextQA', 'Przepływ w aplikacji: web, mobile, API', 'Zestawy testów: ścieżki poprawne, brzegowe, błędy', 'Agentowa platforma automatyzacji testów; Jenkins i GitHub Actions'],
        ['Testing AI (MiCode)', 'Repozytorium przez API GitHub, GitLab, Bitbucket', 'Pliki testów jako pull request; testy Playwright z list kontrolnych', 'Agenci LangGraph, walidacja tsc i ESLint, pipeline w Temporal'],
      ],
    },
    en: {
      headers: ['Tool', 'Starts from', 'Produces', 'How it works'],
      rows: [
        ['EvoSuite', 'Java code', 'JUnit unit tests', 'Search-based generation'],
        ['Diffblue Cover', 'Java and Kotlin projects', 'Unit tests', 'Reinforcement learning; IntelliJ plugin, CLI, CI integration'],
        ['Qodo', 'Code in the IDE and pull requests', 'PR reviews; tests generated in the IDE plugin', 'AI code review platform; VS Code and JetBrains'],
        ['TestSprite', 'Code, PRD and the running app', 'End-to-end tests', 'Agent runs tests in the cloud; schedules, CLI and MCP'],
        ['ContextQA', 'A flow in the app: web, mobile, API', 'Test suites: happy paths, edge cases, failure states', 'Agentic test automation platform; Jenkins and GitHub Actions'],
        ['Testing AI (MiCode)', 'Repository via the GitHub, GitLab, Bitbucket API', 'Test files as a pull request; Playwright tests from checklists', 'LangGraph agents, tsc and ESLint validation, Temporal pipelines'],
      ],
    },
    ru: {
      headers: ['Инструмент', 'С чего начинает', 'Что получается', 'Как работает'],
      rows: [
        ['EvoSuite', 'Код на Java', 'Юнит-тесты JUnit', 'Генерация поиском (search-based)'],
        ['Diffblue Cover', 'Проекты на Java и Kotlin', 'Юнит-тесты', 'Обучение с подкреплением; плагин IntelliJ, CLI, интеграция с CI'],
        ['Qodo', 'Код в IDE и pull request', 'Ревью PR; тесты, сгенерированные в плагине IDE', 'Платформа AI-ревью кода; VS Code и JetBrains'],
        ['TestSprite', 'Код, PRD и работающее приложение', 'End-to-end тесты', 'Агент запускает тесты в облаке; расписание, CLI и MCP'],
        ['ContextQA', 'Сценарий в приложении: веб, мобильное, API', 'Наборы тестов: основные пути, граничные случаи, ошибки', 'Агентная платформа автоматизации тестов; Jenkins и GitHub Actions'],
        ['Testing AI (MiCode)', 'Репозиторий через API GitHub, GitLab, Bitbucket', 'Тестовые файлы в виде pull request; Playwright-тесты из чек-листов', 'Агенты LangGraph, валидация tsc и ESLint, пайплайны в Temporal'],
      ],
    },
  },

  // Review and security-audit findings of the AI Budget public API + eKsięgowy AI integration
  // (ABA-707/708/709). All fixed before or at launch; the article body details each row.
  'ai-budget-public-api-review-findings': {
    ru: {
      headers: ['Находка', 'Чем грозило', 'Исправление'],
      rows: [
        ['IDOR в /sync AI Budget (существовал раньше)', 'Участник одного счёта мог менять связи и видеть позицию чека в чужом счёте', 'Каждая запись идёт через счёт родителя; чужое — «не найдено»'],
        ['Фишинг согласия: state привязан к тому, кто начал', 'Токены жертвы сохранились бы под чужим аккаунтом', 'Обмен кода только на аутентифицированной странице; state обязан принадлежать вошедшему'],
        ['Markdown-картинки в чате, нет CSP', 'Браузер сам отправил бы личные суммы на чужой сервер', 'Без удалённых картинок; очистка всех строк из AI Budget; вывод инструментов — данные'],
        ['Личные данные в трейсах LangSmith', 'Личные цифры во внешнем хранилище', 'Приватность трейса решается до корневого прогона; входы и выходы затираются'],
        ['Израсходованный токен обновления после сбоя сохранения', 'AI Budget отозвал бы всё подключение', 'Повтор под блокировкой, needs_reconnect, 60-секундный маркер, compare-and-swap'],
        ['Отключение во время синхронизации', 'Устаревшие расходы навсегда в цифрах компании', 'Сначала локальный отзыв; SELECT … FOR UPDATE на каждой записи в зеркало'],
        ['Тихая смена компании', 'Зеркало настоящей компании стёрто', 'Неактивный, но видимый счёт сохраняет метку'],
        ['«Всё сопоставлено» вместо «неизвестно»', 'Ложное «у каждого расхода есть документ»', 'Различимые состояния; зеркало полное только после полного прогона'],
      ],
    },
    en: {
      headers: ['Finding', 'What it risked', 'Fix'],
      rows: [
        ['IDOR in AI Budget /sync (pre-existing)', 'A member of one account could change links and see a line item in another account', 'Every write resolves through the parent account; foreign rows are "not found"'],
        ['Consent phishing: state bound to whoever started', 'A victim\'s tokens stored under someone else\'s account', 'Code exchanged only on an authenticated page; the state must belong to the signed-in user'],
        ['Markdown images in chat, no CSP', 'The browser itself sending private totals to an outside server', 'No remote images; every AI Budget string sanitised; tool output is data'],
        ['Private data in LangSmith traces', 'Private figures in a third-party store', 'Trace privacy decided before the root run; inputs and outputs blanked'],
        ['Spent refresh token after a failed save', 'AI Budget revoking the whole connection', 'Retry under the lock, needs_reconnect, 60-second marker, compare-and-swap'],
        ['Disconnect during a running sync', 'Stale expenses permanently in company figures', 'Revoke locally first; SELECT … FOR UPDATE on every mirror write'],
        ['Silent company switch', 'The real company\'s mirror wiped', 'An inactive but visible account keeps its label'],
        ['"All matched" instead of "unknown"', 'A false "every expense has a document"', 'Discriminated states; a mirror is complete only after a full run'],
      ],
    },
    pl: {
      headers: ['Znalezisko', 'Czym groziło', 'Poprawka'],
      rows: [
        ['IDOR w /sync AI Budget (istniał wcześniej)', 'Członek jednego konta mógł zmieniać powiązania i widzieć pozycję paragonu w cudzym koncie', 'Każdy zapis przez konto rodzica; obce wiersze — «nie znaleziono»'],
        ['Phishing zgody: state powiązany z tym, kto zaczął', 'Tokeny ofiary zapisane pod cudzym kontem', 'Wymiana kodu tylko na uwierzytelnionej stronie; state musi należeć do zalogowanego'],
        ['Obrazki markdown w czacie, brak CSP', 'Przeglądarka sama wysłałaby prywatne sumy na obcy serwer', 'Bez zdalnych obrazków; czyszczenie każdego ciągu z AI Budget; wynik narzędzia to dane'],
        ['Dane prywatne w śladach LangSmith', 'Prywatne liczby w zewnętrznym magazynie', 'Prywatność śladu ustalana przed przebiegiem głównym; wejścia i wyjścia wymazane'],
        ['Zużyty token odświeżania po nieudanym zapisie', 'AI Budget unieważniłby całe połączenie', 'Ponowienie pod blokadą, needs_reconnect, 60-sekundowy znacznik, compare-and-swap'],
        ['Odłączenie w trakcie synchronizacji', 'Nieaktualne wydatki na stałe w liczbach firmy', 'Najpierw lokalne unieważnienie; SELECT … FOR UPDATE przy każdym zapisie lustra'],
        ['Ciche przełączenie firmy', 'Skasowane lustro prawdziwej firmy', 'Konto nieaktywne, ale widoczne, zachowuje etykietę'],
        ['«Wszystko dopasowane» zamiast «nie wiadomo»', 'Fałszywe «każdy wydatek ma dokument»', 'Rozróżnione stany; lustro kompletne dopiero po pełnym przebiegu'],
      ],
    },
  },

  // The three designs considered for ad-hoc chat charts in AI Budget (ABA-882), from the design
  // spec's "Options considered" table. B was built.
  'adhoc-charts-options': {
    ru: {
      headers: ['Вариант', 'Что делает модель', 'Решение'],
      rows: [
        ['A. Добавлять типы в фиксированный каталог', 'Выбирает тип и период', 'Не умеет фильтр по предмету, список бесконечен. Оставлен для особых макетов вроде календаря трат'],
        ['B. Спецификация, которую вычисляет сервер', 'Заполняет перечисления и передаёт слово пользователя как есть', 'Выбран: цифры невозможно выдумать, переиспользуется готовый конвейер графиков'],
        ['C. Модель пишет Vega-Lite, сервер подставляет данные', 'Описывает и график, и агрегацию', 'Отвергнут: правила сплитов, возвратов и валют теряются или дублируются, результат не протестировать'],
      ],
    },
    en: {
      headers: ['Option', 'What the model does', 'Verdict'],
      rows: [
        ['A. Keep adding types to the fixed catalogue', 'Picks a type and a period', 'Cannot filter by subject, and the list never ends. Kept for special layouts such as the spending calendar'],
        ['B. A spec the server evaluates', 'Fills enums and passes the user\'s word as typed', 'Chosen: numbers cannot be made up, and the existing chart pipeline is reused'],
        ['C. The model writes Vega-Lite, the server injects data', 'Describes both the chart and the aggregation', 'Rejected: split, refund and currency rules are lost or duplicated, and the output cannot be tested'],
      ],
    },
    pl: {
      headers: ['Wariant', 'Co robi model', 'Decyzja'],
      rows: [
        ['A. Dokładać typy do stałego katalogu', 'Wybiera typ i okres', 'Nie potrafi filtrować po temacie, a lista nie ma końca. Zostaje dla specjalnych układów, jak kalendarz wydatków'],
        ['B. Specyfikacja liczona przez serwer', 'Wypełnia wyliczenia i przekazuje słowo użytkownika bez zmian', 'Wybrany: liczb nie da się zmyślić, a gotowy potok wykresów działa dalej'],
        ['C. Model pisze Vega-Lite, serwer wstawia dane', 'Opisuje i wykres, i agregację', 'Odrzucony: reguły podziałów, zwrotów i walut giną albo się dublują, a wyniku nie da się przetestować'],
      ],
    },
  },
  'eksiegowy-play-requirements': {
    ru: {
      headers: ["Требование Google Play","Что мы сделали"],
      rows: [
        ["Приложение подтверждено, без адресной строки","Digital Asset Links: /.well-known/assetlinks.json генерируется на лету из переменной окружения"],
        ["Подпись","Ключ приложения хранит Google Play App Signing; наш ключ загрузки — вне репозитория"],
        ["Никаких внешних цен и оплаты в приложении","usePlayApp() прячет все цены и кнопки Pro; флаг лежит в sessionStorage"],
        ["Удаление аккаунта в приложении и на сайте","DELETE /api/users/me, кнопка в профиле и публичная страница /delete-account; сначала отмена в Stripe"],
        ["Продажа мимо Play Billing (только ЕЭЗ)","Альтернативная оплата: нативный процесс Play Billing Library, окно Google, токен внешней транзакции"],
        ["Отчёт о каждой транзакции за 24 ч","Play Developer API externaltransactions, повторы раз в 10 мин, алерт через 12 ч"],
      ],
    },
    en: {
      headers: ["Google Play requirement","What we built"],
      rows: [
        ["App verified, no address bar","Digital Asset Links: /.well-known/assetlinks.json generated at runtime from an environment variable"],
        ["Signing","Google Play App Signing holds the app key; our upload key stays outside the repository"],
        ["No outside prices or checkout in the app","usePlayApp() hides every price and upgrade CTA; the flag lives in sessionStorage"],
        ["Account deletion in the app and on the web","DELETE /api/users/me, a profile button and a public /delete-account page; Stripe is cancelled first"],
        ["Selling outside Play Billing (EEA only)","Alternative billing only: native Play Billing Library flow, Google’s dialog, external transaction token"],
        ["Report every transaction within 24 h","Play Developer API externaltransactions, retry job every 10 min, alert after 12 h"],
      ],
    },
    pl: {
      headers: ["Wymóg Google Play","Co zbudowaliśmy"],
      rows: [
        ["Aplikacja zweryfikowana, bez paska adresu","Digital Asset Links: /.well-known/assetlinks.json generowany w locie ze zmiennej środowiskowej"],
        ["Podpisywanie","Klucz aplikacji trzyma Google Play App Signing; nasz klucz przesyłania jest poza repozytorium"],
        ["Żadnych zewnętrznych cen ani kasy w aplikacji","usePlayApp() ukrywa każdą cenę i przycisk Pro; flaga siedzi w sessionStorage"],
        ["Usuwanie konta w aplikacji i na stronie","DELETE /api/users/me, przycisk w profilu i publiczna strona /delete-account; najpierw anulowanie w Stripe"],
        ["Sprzedaż poza Play Billing (tylko EOG)","Program płatności alternatywnych: natywny proces Play Billing Library, okno Google, token transakcji zewnętrznej"],
        ["Zgłoszenie każdej transakcji w 24 h","Play Developer API externaltransactions, ponowienia co 10 min, alert po 12 h"],
      ],
    },
  },
  "harness-antipatterns": {
    ru: {
      headers: ["Анти-паттерн", "Цена в бенчмарке статьи", "AI Budget / eKsięgowy AI"],
      rows: [
        ["IMPORTANT / MUST / CRITICAL как усилители", "около +11%", "Редко, почти всегда с причиной / нет. Оставили"],
        ["Ритуалы «перепроверь ещё раз»", "около +23%", "В файлах проектов нет; пользовательский плагин вставлял обязательную проверку скиллов в обоих. Плагин выключен"],
        ["Ревьюер после каждого шага", "около +89%", "Плагин: два ревьюера на задачу / команда code review из пяти агентов. Заменено одной проверкой в конце"],
        ["Фиксированные роли, обязательное делегирование", "около +55%", "11 агентов-ролей и конвейер из шести / четыре команды по 5–7 агентов. Выведены, знания в wiki"],
        ["Устаревшие правила процесса", "Claude Code убрал 80%+ промпта", "122 указателя на фичи в CLAUDE.md / три правила про несуществующий код. Удалены"],
      ],
    },
    en: {
      headers: ["Anti-pattern", "Cost in the article's benchmark", "AI Budżet / eKsięgowy AI"],
      rows: [
        ["IMPORTANT / MUST / CRITICAL as boosters", "about +11%", "Rare, almost all with a reason / none. Left as is"],
        ["\"Double-check your work\" rituals", "about +23%", "None in project files; a user-level plugin injected mandatory skill checks in both. Plugin off"],
        ["A reviewer after every step", "about +89%", "The plugin ran two reviewers per task / a five-agent code review team. Replaced by one check at the end"],
        ["Fixed specialist roles, mandated delegation", "about +55%", "11 role agents and a six-agent pipeline / four teams of 5–7 agents. Retired, knowledge moved to the wiki"],
        ["Outdated process rules", "Claude Code cut 80%+ of its prompt", "122 feature pointers in CLAUDE.md / three rules pointing at code that does not exist. Removed"],
      ],
    },
    pl: {
      headers: ["Antywzorzec", "Koszt w benchmarku artykułu", "AI Budżet / eKsięgowy AI"],
      rows: [
        ["IMPORTANT / MUST / CRITICAL jako wzmacniacze", "około +11%", "Rzadko, prawie zawsze z powodem / brak. Bez zmian"],
        ["Rytuały „sprawdź jeszcze raz”", "około +23%", "Brak w plikach projektów; plugin użytkownika wstrzykiwał obowiązkowe sprawdzanie skilli w obu. Plugin wyłączony"],
        ["Recenzent po każdym kroku", "około +89%", "Plugin: dwóch recenzentów na zadanie / pięcioosobowy zespół code review. Zastąpione jedną kontrolą na końcu"],
        ["Stałe role specjalistów, narzucone delegowanie", "około +55%", "11 agentów-ról i potok sześciu agentów / cztery zespoły po 5–7 agentów. Wycofane, wiedza w wiki"],
        ["Przestarzałe reguły procesu", "Claude Code wyciął ponad 80% promptu", "122 wskaźniki funkcji w CLAUDE.md / trzy reguły wskazujące nieistniejący kod. Usunięte"],
      ],
    },
  },
  "harness-before-after": {
    ru: {
      headers: ["", "AI Budget до", "AI Budget после", "eKsięgowy AI до", "eKsięgowy AI после"],
      rows: [
        ["CLAUDE.md, загружается в каждой сессии (слов)", "12 319", "4 284", "2 469", "1 801"],
        ["Указатели на фичи, дублирующие wiki", "122", "0", "0", "0"],
        ["Предписанный мультиагентный процесс", "конвейер из 6 агентов на фичу", "когда делегировать", "4 команды по 5–7 агентов", "когда делегировать"],
        ["Субагенты", "15", "4", "10", "3"],
        ["Правила агентов, противоречащие коду", "2 найдено", "0", "3 найдено", "0"],
        ["Стартовый хук с EXTREMELY_IMPORTANT", "включён", "выключен", "включён", "выключен"],
      ],
    },
    en: {
      headers: ["", "AI Budżet before", "AI Budżet after", "eKsięgowy AI before", "eKsięgowy AI after"],
      rows: [
        ["CLAUDE.md, loaded every session (words)", "12,319", "4,284", "2,469", "1,801"],
        ["Feature pointers duplicating the wiki", "122", "0", "0", "0"],
        ["Prescribed multi-agent process", "6-agent pipeline per feature", "when to delegate", "4 teams of 5–7 agents", "when to delegate"],
        ["Sub-agents", "15", "4", "10", "3"],
        ["Agent rules contradicting the code", "2 found", "0", "3 found", "0"],
        ["Session-start hook with EXTREMELY_IMPORTANT", "on", "off", "on", "off"],
      ],
    },
    pl: {
      headers: ["", "AI Budżet przed", "AI Budżet po", "eKsięgowy AI przed", "eKsięgowy AI po"],
      rows: [
        ["CLAUDE.md, wczytywany w każdej sesji (słowa)", "12 319", "4 284", "2 469", "1 801"],
        ["Wskaźniki funkcji dublujące wiki", "122", "0", "0", "0"],
        ["Narzucony proces wieloagentowy", "potok 6 agentów na funkcję", "kiedy delegować", "4 zespoły po 5–7 agentów", "kiedy delegować"],
        ["Subagenci", "15", "4", "10", "3"],
        ["Reguły agentów sprzeczne z kodem", "2 znalezione", "0", "3 znalezione", "0"],
        ["Hook startowy z EXTREMELY_IMPORTANT", "włączony", "wyłączony", "włączony", "wyłączony"],
      ],
    },
  },
  "openai-retirements": {
    ru: {
      headers: ["Модель", "Что делает", "Отключение", "На что перешли"],
      rows: [
        ["dall-e-3", "Картинки", "12 мая 2026", "gpt-image-2.6-flare"],
        ["o3", "Рассуждения", "11 декабря 2026", "GPT-6 Sol"],
        ["tts-1, tts-1-hd, gpt-4o-mini-tts", "Озвучка", "6 января 2027", "gpt-audio-1.5"],
        ["GPT-4o, GPT-4.1 и их mini-версии", "Чат, чтение чеков", "14 января 2027", "GPT-6 Luna или Sol"],
        ["whisper-1, gpt-4o-transcribe", "Распознавание речи", "26 февраля 2027", "gpt-transcribe"],
      ],
    },
    en: {
      headers: ["Model", "What it does", "Shutdown", "What we moved to"],
      rows: [
        ["dall-e-3", "Images", "12 May 2026", "gpt-image-2.6-flare"],
        ["o3", "Reasoning", "11 December 2026", "GPT-6 Sol"],
        ["tts-1, tts-1-hd, gpt-4o-mini-tts", "Speech", "6 January 2027", "gpt-audio-1.5"],
        ["GPT-4o, GPT-4.1 and their mini versions", "Chat, reading receipts", "14 January 2027", "GPT-6 Luna or Sol"],
        ["whisper-1, gpt-4o-transcribe", "Transcription", "26 February 2027", "gpt-transcribe"],
      ],
    },
    pl: {
      headers: ["Model", "Do czego służy", "Wyłączenie", "Na co przeszliśmy"],
      rows: [
        ["dall-e-3", "Obrazy", "12 maja 2026", "gpt-image-2.6-flare"],
        ["o3", "Rozumowanie", "11 grudnia 2026", "GPT-6 Sol"],
        ["tts-1, tts-1-hd, gpt-4o-mini-tts", "Synteza mowy", "6 stycznia 2027", "gpt-audio-1.5"],
        ["GPT-4o, GPT-4.1 i ich wersje mini", "Czat, odczyt paragonów", "14 stycznia 2027", "GPT-6 Luna lub Sol"],
        ["whisper-1, gpt-4o-transcribe", "Transkrypcja", "26 lutego 2027", "gpt-transcribe"],
      ],
    },
  },
  "gpt6-own-evals": {
    ru: {
      headers: ["Задача", "Старая модель", "GPT-6 Luna", "GPT-6 Sol"],
      rows: [
        ["AI Budget: сумма позиций длинного чека сошлась с итогом", "13/24 (GPT-4.1)", "24/24", "22/24"],
        ["AI Budget: чат выбрал верный инструмент", "19/20 (GPT-4o)", "60/60", "19/20"],
        ["eKsięgowy AI: ответ агента соответствует ожидаемому", "34/34 (GPT-4o)", "33/34", "34/34"],
        ["eMarketing AI: чат выбрал верного агента", "21/24 (GPT-4o)", "24/24", "22/24"],
      ],
    },
    en: {
      headers: ["Task", "Old model", "GPT-6 Luna", "GPT-6 Sol"],
      rows: [
        ["AI Budżet: items on a long receipt add up to the total", "13/24 (GPT-4.1)", "24/24", "22/24"],
        ["AI Budżet: chat picks the right tool", "19/20 (GPT-4o)", "60/60", "19/20"],
        ["eKsięgowy AI: agent answers as expected", "34/34 (GPT-4o)", "33/34", "34/34"],
        ["eMarketing AI: chat picks the right agent", "21/24 (GPT-4o)", "24/24", "22/24"],
      ],
    },
    pl: {
      headers: ["Zadanie", "Stary model", "GPT-6 Luna", "GPT-6 Sol"],
      rows: [
        ["AI Budżet: pozycje długiego paragonu zgadzają się z sumą", "13/24 (GPT-4.1)", "24/24", "22/24"],
        ["AI Budżet: czat wybrał właściwe narzędzie", "19/20 (GPT-4o)", "60/60", "19/20"],
        ["eKsięgowy AI: odpowiedź agenta zgodna z oczekiwaną", "34/34 (GPT-4o)", "33/34", "34/34"],
        ["eMarketing AI: czat wybrał właściwego agenta", "21/24 (GPT-4o)", "24/24", "22/24"],
      ],
    },
  },
};
