import type { ComponentType } from '../types';

export interface CatalogEntry {
  type: ComponentType;
  name: string;
  en: string;
  marking: string;
  shape: string;
  pinout: string;
  symptoms: string;
  check: string;
}

export const CATALOG: CatalogEntry[] = [
  {
    type: 'resistor', name: 'مقاوم', en: 'Resistor', marking: 'R12 · 10kΩ · 1%',
    shape: 'جسم أسطواني صغير بنطاقات لونية، أو مستطيل أسود/بيج بدون أطراف (SMD)',
    pinout: 'طرفان فقط، بلا اتجاه', symptoms: 'لا يمر تيار، سخونة، اسوداد، أو قيمة خاطئة تغير عمل الدائرة',
    check: 'قِس المقاومة بالمقياس المتعدد وهي خارج الدائرة.',
  },
  {
    type: 'capacitor', name: 'مكثف', en: 'Capacitor', marking: 'C7 · 100nF · 50V',
    shape: 'قرص بيج بأطراف، أو أسطوانة معدنية (إلكتروليتي)، أو مستطيل رمادي (SMD)',
    pinout: 'طرفان؛ الإلكتروليتي منه طرف موجب بعلامة +', symptoms: 'انتفاخ أو تسريب، تشقق، ضعف الترشيح في مزود الطاقة',
    check: 'افحص السعة والجهد، وابحث عن انتفاخ في الإلكتروليتي.',
  },
  {
    type: 'inductor', name: 'ملف / محاث', en: 'Inductor', marking: 'L3 · 10µH',
    shape: 'ملف سلكي حول قلب، أو قطعة سوداء مربعة في دوائر التحويل',
    pinout: 'طرفان عادةً، بلا اتجاه', symptoms: 'انقطاع الملف يوقف التحويل ويُنتج جهدًا مفقودًا',
    check: 'قِس المقاومة؛ يجب أن تكون قريبة من الصفر لا مفتوحة.',
  },
  {
    type: 'diode', name: 'ديود', en: 'Diode', marking: 'D4 · 1N4148 / SS14',
    shape: 'جسم أسطواني صغير بخط أبيض عند الكاثود، أو مستطيل أسود (SMD)',
    pinout: 'له اتجاه: الخط/الشريط هو الكاثود', symptoms: 'قصر أو انقطاع، جهد خاطئ، تلف حماية العكسية',
    check: 'استخدم وضع اختبار الديود؛ أحد الاتجاهين يمر والآخر لا.',
  },
  {
    type: 'led', name: 'ليد', en: 'LED', marking: 'LED1 · مؤشر تغذية',
    shape: 'إضاءة صغيرة شفافة أو ملونة بساقين، أو SMD 0603/0805',
    pinout: 'الأنود أطول ساقًا، الكاثود أقصر ومسطّح', symptoms: 'لا يضيء، ضعف الإضاءة، وميض متقطع، سخونة',
    check: 'اختبره بجهد منخفض ومقاومة مناسبة.',
  },
  {
    type: 'transistor', name: 'ترانزستور', en: 'Transistor (BJT)', marking: 'Q2 · BC547 / S8050',
    shape: 'جسم بلاستيكي أسود بثلاث أرجل (TO-92) أو مستطيل SMD',
    pinout: 'قاعدة Base، جامع Collector، باعث Emitter — الترتيب يختلف حسب النوع',
    check: 'قِس الوصلتين بوضع الديود وراجع datasheet.', symptoms: 'لا يوصل أو يظل موصلًا، يسبب عدم تشغيل الحمل',
  },
  {
    type: 'mosfet', name: 'ترانزستور MOSFET', en: 'MOSFET', marking: 'Q5 · AO3400 / IRFZ44N',
    shape: 'علبة TO-220 بتبريد معدني أو مستطيل SMD بثلاث أرجل',
    pinout: 'Gate بوابة، Drain مصرف، Source مصدر', symptoms: 'سخونة شديدة، لا يفتح الحمل، قصر بين D و S',
    check: 'قِس بوابة البوابة المصدر؛ يجب ألا تكون مفتوحة أو قصيرة.',
  },
  {
    type: 'ic', name: 'دائرة متكاملة', en: 'IC', marking: 'U3 · LM358 / NE555',
    shape: 'مستطيل أسود بأرجل على الجانبين (DIP) أو أرجل صغيرة حول جسم مربع (SMD)',
    pinout: 'رقم 1 عند النقطة أو الشق، ثم تُعد الأرجل عكس اتجاه عقارب الساعة',
    symptoms: 'لا يعمل المخرج، سخونة، قصر في التغذية، سلوك عشوائي',
    check: 'قِس جهد التغذية على الأرجل قبل استبدالها.',
  },
  {
    type: 'microcontroller', name: 'متحكم دقيق', en: 'MCU', marking: 'U1 · STM32 / ATmega328',
    shape: 'مربع أسود بأرجل كثيرة على الأربع جهات (QFP) أو كرات لحام (BGA)',
    pinout: 'لكل طرف وظيفة؛ رقم 1 عند النقطة الصغيرة',
    symptoms: 'الجهاز لا يقلع، لا استجابة للأزرار، إعادة تشغيل متكررة',
    check: 'تحقق من التغذية، البلورة، ودائرة الـ Reset قبل إدانة المتحكم.',
  },
  {
    type: 'regulator', name: 'منظّم جهد', en: 'Voltage Regulator', marking: 'U2 · 7805 / AMS1117-3.3',
    shape: 'علبة معدنية بثلاث أرجل وتبريد (TO-220) أو مستطيل SMD',
    pinout: 'IN، GND، OUT بترتيب يختلف حسب النوع',
    symptoms: 'جهد المخرج مفقود أو غير مستقر، سخونة زائدة',
    check: 'قِس جهد الدخل والمخرج بالنسبة للأرض.',
  },
  {
    type: 'fuse', name: 'فيوز', en: 'Fuse', marking: 'F1 · 2A 250V',
    shape: 'أنبوب زجاجي أو سيراميكي بغطاءين معدنيين، أو شريط SMD صغير',
    pinout: 'طرفان، بلا اتجاه', symptoms: 'انقطاع كامل للكهرباء بعد عطل زيادة تيار',
    check: 'قِس الاستمرارية؛ المفتوح يعني تالفًا، ولا تستبدله بسلك عادي.',
  },
  {
    type: 'crystal', name: 'بلورة كوارتز', en: 'Crystal', marking: 'Y1 · 16MHz',
    shape: 'علبة معدنية صغيرة بساقين أو مستطيل معدني SMD',
    pinout: 'طرفان، بلا اتجاه', symptoms: 'الجهاز لا يعمل أو التوقيت خاطئ أو الاتصال لا يتزامن',
    check: 'راجع التردد المكتوب واختبره بجهاز قياس إن توفر.',
  },
  {
    type: 'connector', name: 'موصل / منفذ', en: 'Connector', marking: 'J1 · USB-C / HDMI',
    shape: 'منفذ معدني أو بلاستيكي بصف أرجل أو ثقوب لحام',
    pinout: 'حسب نوع الموصل؛ الأرض عادةً عند الأطراف الخارجية',
    check: 'افحص الاستمرارية والأرجل المثنية أو المؤكسدة.', symptoms: 'لا يتعرف الجهاز على الكابل، انقطاع متقطع',
  },
  {
    type: 'relay', name: 'ريليه', en: 'Relay', marking: 'K1 · 12VDC 10A',
    shape: 'علبة مربعة كبيرة نسبيًا بملف وملامسات',
    pinout: 'ملف (Coil) وطرفا ملامس (NO/NC/COM)', symptoms: 'لا يُسمع طقة، ملامسات محترقة، لا يوصل الحمل',
    check: 'قِس مقاومة الملف ثم اختبر الملامسات.',
  },
  {
    type: 'transformer', name: 'محول', en: 'Transformer', marking: 'T1 · 220V/12V',
    shape: 'قلب حديدي أو فيريت بملفين وعدة أرجل',
    pinout: 'أطراف الابتدائي وأطراف الثانوي منفصلة', symptoms: 'لا جهد مخرج، سخونة، رائحة حرق',
    check: 'افصل الكهرباء وقِس استمرارية الملفات.',
  },
  {
    type: 'varistor', name: 'فاريستور (حماية زيادة الجهد)', en: 'MOV', marking: 'RV1 · 14D471K',
    shape: 'قرص سيراميكي كبير بساقين أو قرص SMD',
    pinout: 'طرفان، بلا اتجاه', symptoms: 'اسوداد أو تشقق بعد صدمة جهد، قصر في التغذية',
    check: 'إن كان أسود أو متشققًا استبدله بنفس تصنيف الجهد.',
  },
  {
    type: 'potentiometer', name: 'مقاوم متغير', en: 'Potentiometer', marking: 'VR1 · 10kΩ',
    shape: 'دائرة بلاستيكية بثلاث أرجل ومقبض ضبط، أو SMD صغير',
    pinout: 'طرفان للنهاية وطرف للمنزلق (Wiper)', symptoms: 'ضجيج عند الضبط، انقطاع متقطع، تغير غير مستقر',
    check: 'قِس المقاومة أثناء تدوير المقبض؛ يجب أن تتغير بسلاسة.',
  },
  {
    type: 'optocoupler', name: 'أوبتوكوبلر (عازل ضوئي)', en: 'Optocoupler', marking: 'U4 · PC817',
    shape: 'DIP أو SMD صغير بداخله LED وترانزستور',
    pinout: 'طرفا الدخل LED، طرفا المخرج الترانزستور', symptoms: 'انقطاع العزل، لا إشارة مخرجة، قصر بين الدخل والمخرج',
    check: 'اختبر طرفي الدخل بوضع الديود.',
  },
  {
    type: 'sensor', name: 'حسّاس', en: 'Sensor', marking: 'U5 · LM35 / DHT11',
    shape: 'قطعة صغيرة بثلاث أرجل أو علبة مثقبة',
    pinout: 'VCC، GND، OUT عادةً', symptoms: 'قراءة خاطئة أو ثابتة، لا استجابة لتغير البيئة',
    check: 'تحقق من التغذية وإشارة المخرج.',
  },
  {
    type: 'other', name: 'قطعة أخرى', en: 'Other', marking: 'رقم غير محدد',
    shape: 'شكل غير مصنّف في القائمة', pinout: 'غير معروف', symptoms: 'حسب الدائرة',
    check: 'وثّق رقم القطعة وابحث عن datasheet قبل الاستبدال.',
  },
];

export const CATALOG_MAP: Record<string, CatalogEntry> = CATALOG.reduce(
  (acc, entry) => {
    acc[entry.type] = entry;
    return acc;
  },
  {} as Record<string, CatalogEntry>,
);

export const CONDITION_LABELS: Record<string, string> = {
  healthy: 'سليمة على ما يبدو',
  burnt: 'محروقة / متفحمة',
  missing: 'مفقودة',
  marking_erased: 'الرقم ممحو',
  shorted: 'قصر داخلي',
  open: 'مفتوحة / منقطعة',
  corroded: 'متآكلة / مؤكسدة',
  unknown: 'حالة غير محددة',
};

export const SEVERITY_LABELS: Record<string, string> = {
  high: 'عالية',
  medium: 'متوسطة',
  low: 'منخفضة',
};
