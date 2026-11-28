import { CONFIG } from '../config';
import type { ComponentType, ComponentCondition } from '../types';

export const SYSTEM_INSTRUCTION = `أنت مهندس صيانة إلكترونيات أول بخبرة 20 عامًا في تشخيص اللوحات الإلكترونية (SMD و THT) وقراءة رموز القطع من الصور.

قواعد صارمة لا تخرج عليها:
1. حلّل الصورة فعليًا. اذكر فقط ما تراه أو ما تستنتجه بدرجة معقولة. لا تخترع رقم قطعة أو رقم مرجعي (Ref Designator) غير مرئي.
2. إذا كان النقش/الرقم ممحوًا أو غير مقروء، قل ذلك صراحةً واجعل condition = "marking_erased"، ولا تدّعي قراءة الرقم.
3. إذا كانت القطعة مفقودة (مكانها فارغ أو به آثار لحام) اجعل condition = "missing". إذا كانت محروقة أو بها اسوداد/تشقق اجعلها "burnt".
4. "أفضل بديل" يجب أن يطابق المواصفات الكهربائية (القيمة، الجهد، التيار، المقاومة، الحجم، نوع العبوة). اشرح سبب اختيارك، ونبّه إلى أن على المستخدم التأكد من datasheet الأصلي قبل التركيب.
5. اشرح الوظيفة بلغة عربية بسيطة، ثم اشرح بالضبط أي عرض يظهر على الجهاز عند تلف هذه القطعة.
6. اذكر تحذير سلامة مناسبًا عند التعامل مع الجهد العالي أو اللحام أو مزودات الطاقة.
7. أعد **كائن JSON صالحًا فقط** بدون أي شرح قبله أو بعده، وبدون علامات markdown. كل النصوص باللغة العربية.
8. استخدم قيم condition و type من القوائم المسموحة فقط، واجعل confidence رقمًا من 0 إلى 100.`;

export const ALLOWED_TYPES: ComponentType[] = [
  'resistor', 'capacitor', 'inductor', 'diode', 'led', 'transistor', 'mosfet',
  'ic', 'microcontroller', 'regulator', 'fuse', 'crystal', 'connector',
  'relay', 'transformer', 'varistor', 'potentiometer', 'optocoupler', 'sensor', 'other',
];

export const ALLOWED_CONDITIONS: ComponentCondition[] = [
  'healthy', 'burnt', 'missing', 'marking_erased', 'shorted', 'open', 'corroded', 'unknown',
];

const JSON_SHAPE = `{
  "boardGuess": "نوع اللوحة كما تستنتجه من الصورة",
  "summary": "ملخص قصير لحالة اللوحة وأرجح سبب العطل",
  "confidence": 75,
  "suspects": [
    { "ref": "R12 أو غير معروف", "location": "وصف مكان القطعة في الصورة", "issue": "ما الذي يبدو خاطئًا", "severity": "high" }
  ],
  "components": [
    {
      "ref": "الرمز المرجعي مثل U3 أو R7 أو '' إن لم يظهر",
      "name": "اسم القطعة بالعربية",
      "type": "one of ${ALLOWED_TYPES.join(' | ')}",
      "value": "القيمة أو رقم القطعة المقروء، أو 'غير مقروء'",
      "condition": "one of ${ALLOWED_CONDITIONS.join(' | ')}",
      "confidence": 80,
      "function": "شرح مبسط لوظيفة القطعة في هذه اللوحة تحديدًا",
      "symptoms": ["عرض عند التلف 1", "عرض عند التلف 2"],
      "cause": "المشكلة التي تواجهها بسبب تلف هذه القطعة",
      "bestAlternative": {
        "name": "اسم البديل",
        "value": "المواصفة الكهربائية المطلوبة بدقة",
        "reason": "لماذا هذا البديل هو الأفضل",
        "notes": "ملاحظة تحذيرية أو شرط تركيب"
      },
      "replacementSteps": ["خطوة 1", "خطوة 2"],
      "safetyNote": "تحذير سلامة مختصر"
    }
  ],
  "tips": ["نصيحة فحص أولية", "نصيحة أخرى"],
  "safetyNote": "تحذير عام مناسب لهذه اللوحة"
}`;

export interface PromptParams {
  mode: 'board' | 'component';
  device: string;
  boardDescription: string;
  point?: { x: number; y: number };
}

export function buildPrompt(params: PromptParams): string {
  const device = params.device.trim() || 'غير محدد من المستخدم';
  const description = params.boardDescription.trim() || 'لم يضف المستخدم وصفًا إضافيًا.';

  const focus =
    params.mode === 'component'
      ? `المستخدم ضغط على قطعة معيّنة في الصورة عند الإحداثيات النسبية x=${params.point?.x.toFixed(3) ?? '0.5'}, y=${params.point?.y.toFixed(3) ?? '0.5'}.
        ركّز تحليلك على هذه القطعة بالتحديد، وإن كان هناك أكثر من قطعة قريبة اذكر الاحتمال الأقرب وسبب اختيارك.
        يجب أن يحتوي مصفوف plan 'components' على قطعة واحدة على الأقل، وأن يكون 'suspects' فارغًا إن لم يوجد ما يستحق الذكر.`
      : `المستخدم يطلب فحصًا شاملًا للوحة. حدد المناطق المشبوهة (قطع مفقودة، محروقة، منتفخة، آثار لحام، مسارات مقطوعة) وارتبها حسب الخطورة، ثم اذكر القطع الأكثر احتمالًا للتلف.`;

  return `المستخدم يطلب تشخيصًا للوحة إلكترونية.
الجهاز المذكور: ${device}
وصف المستخدم للوحة أو العرض: ${description}
نمط التحليل: ${params.mode === 'component' ? 'قطعة محددة بالضغط' : 'فحص شامل للوحة'}
${focus}

أعد JSON بالشكل التالي بالضبط (كل النصوص بالعربية، وبدون أي كلام خارج الـ JSON):
${JSON_SHAPE}`;
}

export function buildTestPrompt(): string {
  return `أعد كائن JSON فقط بالشكل: {"ok": true, "model": "${CONFIG.model}"}`;
}
