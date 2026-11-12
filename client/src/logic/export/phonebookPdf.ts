import type {
  Content,
  TDocumentDefinitions,
  TableCell,
} from 'pdfmake/interfaces';
import type { Employee } from '@/logic/types/forms/EmployeeFormModel';
import type { Department } from '@/logic/types/forms/DepartmentFormModel';
import { company } from '@/config/company';
import { formatDate } from '@/logic/utils/dateUtils';
import colors from '@/styles/colors.module.scss';
import logoUrl from '@/assets/logomain.png';
import fontRegularUrl from '@/assets/fonts/IBMPlexSans-Regular.ttf';
import fontBoldUrl from '@/assets/fonts/IBMPlexSans-Bold.ttf';

export interface PhonebookSection {
  department: Department;
  employees: Employee[];
}

const {
  primary: COLOR_PRIMARY,
  primaryText: COLOR_TEXT,
  secondaryText: COLOR_SECONDARY,
  muted: COLOR_MUTED,
  line: COLOR_LINE,
} = colors;

// Подчинённый отдел: линия на расстоянии CHILD_LINE_OFFSET от края, содержимое ещё на CHILD_PADDING правее
const CHILD_LINE_OFFSET = 4;
const CHILD_PADDING = 12;

const COLUMNS: {
  title: string;
  width: number | string;
  value: (e: Employee) => string;
}[] = [
  { title: 'Каб.', width: 44, value: (e) => e.cabinet },
  { title: 'Должность', width: '*', value: (e) => e.position },
  { title: 'Ф.И.О', width: '*', value: (e) => e.fullName },
  { title: 'Внутр.', width: 52, value: (e) => e.internalPhone },
  { title: 'Городской', width: 84, value: (e) => e.cityPhone },
  { title: 'Сотовый номер', width: 84, value: (e) => e.mobilePhone },
  { title: 'Эл. почта', width: '*', value: (e) => e.email },
];

// pdfmake загружает шрифты и картинки только по полному адресу с http(s)://
const absoluteUrl = (url: string) => new URL(url, window.location.href).href;

const toLocalIsoDate = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const buildTitle = (department: Department, nested: boolean): Content => ({
  text: department.name,
  style: nested ? 'subDepartment' : 'department',
  margin: [0, 0, 0, 4],
});

const buildEmployees = (employees: Employee[]): Content => {
  if (!employees.length) {
    return { text: 'Сотрудники отсутствуют', style: 'empty' };
  }

  const header: TableCell[] = COLUMNS.map((col) => ({
    text: col.title,
    style: 'tableHeader',
  }));
  const rows: TableCell[][] = employees.map((employee) =>
    COLUMNS.map((col) => ({ text: col.value(employee) || '—' })),
  );

  return {
    table: {
      headerRows: 1,
      widths: COLUMNS.map((col) => col.width),
      body: [header, ...rows],
    },
    layout: {
      hLineWidth: (i: number) => (i === 1 ? 1 : i === 0 ? 0 : 0.5),
      hLineColor: (i: number) => (i === 1 ? COLOR_PRIMARY : COLOR_LINE),
      vLineWidth: () => 0,
      paddingLeft: (i: number) => (i === 0 ? 0 : 6),
      paddingRight: () => 6,
      paddingTop: () => 2.5,
      paddingBottom: () => 2.5,
    },
  };
};

const buildSection = (
  { department, employees }: PhonebookSection,
  nested: boolean,
): Content => {
  const stack: Content[] = [
    buildTitle(department, nested),
    buildEmployees(employees),
  ];

  if (!nested) {
    return {
      unbreakable: employees.length > 0,
      margin: [0, 0, 0, 10],
      stack,
    };
  }

  // Подчинённый отдел — в ячейке с линией слева.
  // Отступ снизу внутри ячейки, чтобы линия между соседними подотделами шла без разрывов.
  return {
    margin: [CHILD_LINE_OFFSET, 0, 0, 0],
    table: {
      widths: ['*'],
      dontBreakRows: employees.length > 0,
      body: [[{ stack }]],
    },
    layout: {
      vLineWidth: (i: number) => (i === 0 ? 1 : 0),
      vLineColor: () => COLOR_LINE,
      hLineWidth: () => 0,
      paddingLeft: () => CHILD_PADDING,
      paddingRight: () => 0,
      paddingTop: () => 0,
      paddingBottom: () => 10,
    },
  };
};

const buildDocument = (
  sections: PhonebookSection[],
  query: string,
): TDocumentDefinitions => {
  const scope = query ? `запрос «${query}»` : 'весь справочник';

  return {
    pageSize: 'A4',
    pageOrientation: 'landscape',
    pageMargins: [40, 36, 40, 40],
    info: { title: 'Телефонный справочник' },
    images: { logo: absoluteUrl(logoUrl) },
    defaultStyle: { font: 'IBMPlexSans', fontSize: 8.5, color: COLOR_TEXT },
    styles: {
      title: { fontSize: 15, bold: true },
      subtitle: { fontSize: 7.5, color: COLOR_MUTED, characterSpacing: 1 },
      meta: { fontSize: 8, color: COLOR_MUTED, alignment: 'right' },
      department: { fontSize: 11, bold: true, color: COLOR_PRIMARY },
      subDepartment: { fontSize: 9.5, bold: true, color: COLOR_PRIMARY },
      tableHeader: {
        fontSize: 7,
        bold: true,
        color: COLOR_SECONDARY,
        characterSpacing: 0.6,
      },
      empty: { fontSize: 8.5, color: COLOR_MUTED },
    },
    content: [
      {
        columns: [
          { image: 'logo', fit: [30, 30], width: 30 },
          {
            width: '*',
            margin: [10, 0, 0, 0],
            stack: [
              { text: 'Телефонный справочник', style: 'title' },
              {
                text: `${company.name} · ${company.subtitle}`.toUpperCase(),
                style: 'subtitle',
              },
            ],
          },
          {
            width: 'auto',
            style: 'meta',
            stack: [formatDate(new Date()), scope],
          },
        ],
        columnGap: 0,
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: 762,
            y2: 0,
            lineWidth: 2,
            lineColor: COLOR_PRIMARY,
          },
        ],
        margin: [0, 8, 0, 14],
      },
      // При поиске подотдел может оказаться без родителя — тогда не сдвигаем, как и на экране
      ...sections.map((section) =>
        buildSection(section, !!section.department.parentId && !query),
      ),
    ],
    footer: (currentPage, pageCount) => ({
      text: `Стр. ${currentPage} из ${pageCount}`,
      alignment: 'right',
      margin: [40, 12, 40, 0],
      fontSize: 7.5,
      color: COLOR_MUTED,
    }),
  };
};

export async function exportPhonebookPdf(
  sections: PhonebookSection[],
  query: string,
) {
  // Библиотека тяжёлая (~800 КБ), поэтому грузим её только по нажатию кнопки
  const { default: pdfMake } = await import('pdfmake/build/pdfmake');

  const regular = absoluteUrl(fontRegularUrl);
  const bold = absoluteUrl(fontBoldUrl);
  pdfMake.addFonts({
    IBMPlexSans: { normal: regular, bold, italics: regular, bolditalics: bold },
  });

  const fileName = `spravochnik_${toLocalIsoDate(new Date())}.pdf`;
  await pdfMake.createPdf(buildDocument(sections, query)).download(fileName);
}
