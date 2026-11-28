import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { CONFIG } from '../config';
import type {
  AnalysisResult,
  ComponentAnalysis,
  ComponentCondition,
  ComponentType,
  Severity,
  TapPoint,
} from '../types';
import {
  ALLOWED_CONDITIONS,
  ALLOWED_TYPES,
  SYSTEM_INSTRUCTION,
  buildPrompt,
  buildTestPrompt,
} from './prompts';

const KEY_STORAGE = 'silk_gemini_api_key';
const MODEL_STORAGE = 'silk_gemini_model';

export class MissingApiKeyError extends Error {
  constructor() {
    super('لم يتم إدخال مفتاح Google Gemini بعد. افتح الإعدادات وأدخل المفتاح أولًا.');
    this.name = 'MissingApiKeyError';
  }
}

export class AiRequestError extends Error {
  /** النص الأصلي الذي أرسله Google، يظهر للمستخدم عند وجود خطأ غير متوقع. */
  readonly raw?: string;

  constructor(message: string, raw?: string) {
    super(message);
    this.name = 'AiRequestError';
    if (raw) this.raw = raw;
  }
}

/**
 * expo-secure-store يعمل على iOS وAndroid فقط. على الويب والتطبيق المثبّت (PWA)
 * نستخدم localStorage التابع لنفس النطاق، وإلا سيفشل حفظ المفتاح دائمًا.
 */
function webStorage(): Storage | null {
  if (Platform.OS !== 'web') return null;
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

async function safeGet(key: string): Promise<string | null> {
  const storage = webStorage();
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function safeSet(key: string, value: string): Promise<void> {
  const storage = webStorage();
  if (storage) {
    try {
      storage.setItem(key, value);
      return;
    } catch {
      throw new AiRequestError('تعذّر حفظ المفتاح في المتصفح. تأكد من السماح بتخزين بيانات الموقع.');
    }
  }
  try {
    await SecureStore.setItemAsync(key, value);
  } catch {
    throw new AiRequestError('تعذّر حفظ الإعدادات على هذا الجهاز.');
  }
}

async function safeDelete(key: string): Promise<void> {
  const storage = webStorage();
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // تجاهل: قد يكون التخزين معطلاً في المتصفح
    }
    return;
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // تجاهل: الحفظ غير متاح على بعض الأجهزة
  }
}

export async function getApiKey(): Promise<string> {
  const stored = (await safeGet(KEY_STORAGE))?.trim();
  return stored || CONFIG.apiKey.trim();
}

export async function saveApiKey(key: string): Promise<void> {
  const value = key.trim();
  if (value) await safeSet(KEY_STORAGE, value);
  else await safeDelete(KEY_STORAGE);
}

export async function getModel(): Promise<string> {
  const stored = (await safeGet(MODEL_STORAGE))?.trim();
  return stored || CONFIG.model;
}

export async function saveModel(model: string): Promise<void> {
  await safeSet(MODEL_STORAGE, model);
}

export interface AnalyzeParams {
  base64: string;
  mode: 'board' | 'component';
  device: string;
  boardDescription: string;
  point?: TapPoint;
}

function requestBody(text: string, withImageBase64?: string) {
  const parts: Array<Record<string, unknown>> = [{ text }];
  if (withImageBase64) {
    parts.push({
      inline_data: {
        mime_type: 'image/jpeg',
        data: withImageBase64,
      },
    });
  }
  return {
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.2,
      maxOutputTokens: 6144,
    },
  };
}

function cleanJsonText(raw: string): string {
  let text = raw.trim();
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  }
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first >= 0 && last > first) text = text.slice(first, last + 1);
  return text;
}

function extractModelText(json: any): string {
  const block = json?.candidates?.[0];
  if (block?.promptFeedback?.blockReason) {
    throw new AiRequestError('تم رفض الطلب من قِبل مزوّد الذكاء الاصطناعي. غيّر الصورة أو الوصف وحاول مجددًا.');
  }
  const parts = block?.content?.parts;
  if (Array.isArray(parts)) {
    const text = parts.map((p: any) => (typeof p?.text === 'string' ? p.text : '')).join('').trim();
    if (text) return text;
  }
  throw new AiRequestError('لم يُرجع الذكاء الاصطناعي أي محتوى. حاول مرة أخرى.');
}

function asString(value: any, fallback = ''): string {
  if (typeof value === 'string') return value.trim() || fallback;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

function asStringArray(value: any): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => asString(v))
    .filter(Boolean)
    .slice(0, 8);
}

function asConfidence(value: any, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function asSeverity(value: any): Severity {
  return value === 'high' || value === 'medium' || value === 'low' ? value : 'medium';
}

function asType(value: any): ComponentType {
  return ALLOWED_TYPES.includes(value) ? (value as ComponentType) : 'other';
}

function asCondition(value: any): ComponentCondition {
  return ALLOWED_CONDITIONS.includes(value) ? (value as ComponentCondition) : 'unknown';
}

function normalizeComponent(raw: any, index: number): ComponentAnalysis {
  const alt = raw?.bestAlternative ?? {};
  return {
    ref: asString(raw?.ref, `?${index + 1}`),
    name: asString(raw?.name, 'قطعة غير محددة'),
    type: asType(raw?.type),
    value: asString(raw?.value, 'غير مقروء'),
    condition: asCondition(raw?.condition),
    confidence: asConfidence(raw?.confidence, 60),
    function: asString(raw?.function, 'لم يتمكن النموذج من تحديد الوظيفة بدقة.'),
    symptoms: asStringArray(raw?.symptoms),
    cause: asString(raw?.cause, 'لم يتم تحديد تأثير التلف بدقة.'),
    bestAlternative: {
      name: asString(alt.name, 'بديل مكافئ'),
      value: asString(alt.value, 'طابق المواصفات الأصلية'),
      reason: asString(alt.reason, 'اختر بديلًا بنفس المواصفات الكهربائية.'),
      notes: asString(alt.notes),
    },
    replacementSteps: asStringArray(raw?.replacementSteps),
    safetyNote: asString(raw?.safetyNote),
  };
}

function normalizeResult(raw: any, params: AnalyzeParams): AnalysisResult {
  const components = Array.isArray(raw?.components)
    ? raw.components.slice(0, 8).map(normalizeComponent)
    : [];

  const suspects = Array.isArray(raw?.suspects)
    ? raw.suspects.slice(0, 8).map((s: any) => ({
        ref: asString(s?.ref, 'غير معروف'),
        location: asString(s?.location, 'موقع غير محدد'),
        issue: asString(s?.issue, 'خلل مشبوه'),
        severity: asSeverity(s?.severity),
      }))
    : [];

  return {
    mode: params.mode,
    device: params.device,
    boardDescription: params.boardDescription,
    boardGuess: asString(raw?.boardGuess, 'نوع اللوحة غير محدد'),
    summary: asString(raw?.summary, 'تعذّر تلخيص حالة اللوحة.'),
    confidence: asConfidence(raw?.confidence, 60),
    components,
    suspects,
    tips: asStringArray(raw?.tips),
    safetyNote:
      asString(raw?.safetyNote) ||
      'افصل الكهرباء قبل الفحص أو اللحام، واستخدم مقياسًا متعددًا للتأكد من عدم وجود جهد متبقٍ.',
  };
}

/**
 * يترجم خطأ Google إلى رسالة عربية دقيقة. لا نفترض أن أي خطأ 400 معناه "مفتاح غير صالح"؛
 * فبعض الأخطاء تعني قيود الموقع أو خدمة غير مفعّلة أو نموذج غير متاح.
 */
function apiError(status: number, json: any): AiRequestError {
  const error = json?.error ?? {};
  const raw = asString(error.message, `فشل الطلب (${status}).`);
  const details = Array.isArray(error.details) ? error.details : [];
  const reason = asString(
    error.reason || details.find((d: any) => typeof d?.reason === 'string')?.reason,
  );
  const text = raw.toLowerCase();

  if (reason === 'API_KEY_INVALID' || /api key not valid|invalid api key/.test(text)) {
    return new AiRequestError(
      'مفتاح API غير صالح. انسخ المفتاح كاملًا من Google AI Studio وأعد لصقه في الإعدادات.',
      raw,
    );
  }
  if (reason === 'API_KEY_HTTP_REFERRER_BLOCKED' || /referrer|referer/.test(text)) {
    return new AiRequestError(
      'المفتاح مقيّد بمواقع أخرى. في Google Cloud افتح المفتاح وامسح قيود HTTP referrers ثم أعد المحاولة.',
      raw,
    );
  }
  if (
    /permission denied|api not enabled|service disabled|not enabled|suspended/.test(text) ||
    status === 403
  ) {
    return new AiRequestError(
      'خدمة Gemini غير مفعّلة لهذا المفتاح. فعّل Generative Language API في مشروع Google Cloud ثم جرّب مجددًا.',
      raw,
    );
  }
  if (reason === 'RESOURCE_EXHAUSTED' || status === 429 || /quota|rate limit/i.test(raw)) {
    return new AiRequestError(
      'تم تجاوز الحد المجاني حاليًا. انتظر قليلًا أو اختر النموذج الأوفر من الإعدادات.',
      raw,
    );
  }
  if (status === 404 || /not found|does not exist/.test(text)) {
    return new AiRequestError(
      'النموذج المختار غير متاح لحسابك. جرّب النموذج الأسرع والأوفر من الإعدادات.',
      raw,
    );
  }
  return new AiRequestError(`خطأ من Google: ${raw}`, raw);
}

export async function analyzeImage(params: AnalyzeParams): Promise<AnalysisResult> {
  const apiKey = await getApiKey();
  if (!apiKey) throw new MissingApiKeyError();
  if (!params.base64) {
    throw new AiRequestError('تعذّرت قراءة بيانات الصورة. أعد التقاط الصورة وحاول مجددًا.');
  }

  const model = await getModel();
  const url = `${CONFIG.apiBase}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(
        requestBody(buildPrompt(params), params.base64),
      ),
    });
  } catch {
    throw new AiRequestError('لا يوجد اتصال بالإنترنت أو تعذّر الوصول إلى خدمة Gemini.');
  }

  const rawText = await response.text();
  let json: any;
  try {
    json = JSON.parse(rawText);
  } catch {
    throw new AiRequestError('استجابة غير مفهومة من الخادم. تحقق من المفتاح وحاول مجددًا.');
  }

  if (!response.ok) throw apiError(response.status, json);

  let parsed: any;
  try {
    parsed = JSON.parse(cleanJsonText(extractModelText(json)));
  } catch (error) {
    if (error instanceof AiRequestError) throw error;
    throw new AiRequestError('لم يُخرج النموذج نتيجة منظمة. حاول مجددًا بصورة أوضح.');
  }

  return normalizeResult(parsed, params);
}

export async function testConnection(): Promise<string> {
  const apiKey = await getApiKey();
  if (!apiKey) throw new MissingApiKeyError();
  const model = await getModel();
  const url = `${CONFIG.apiBase}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody(buildTestPrompt())),
    });
  } catch {
    throw new AiRequestError('تعذّر الاتصال بالإنترنت.');
  }

  const json: any = await response.json().catch(() => null);
  if (!response.ok) throw apiError(response.status, json);
  return `الاتصال يعمل مع النموذج ${model} ✅`;
}

/** يفحص المفتاح وقائمة النماذج المتاحة لحساب المستخدم دون إرسال صورة. */
export async function diagnoseKey(): Promise<string> {
  const apiKey = await getApiKey();
  if (!apiKey) throw new MissingApiKeyError();

  const url = `${CONFIG.apiBase}/models?pageSize=100&key=${encodeURIComponent(apiKey)}`;
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new AiRequestError('تعذّر الاتصال بالإنترنت.');
  }

  const json: any = await response.json().catch(() => null);
  if (!response.ok) throw apiError(response.status, json);

  const model = await getModel();
  const ids: string[] = Array.isArray(json?.models)
    ? json.models.map((item: any) => asString(item?.name).replace(/^models\//, '')).filter(Boolean)
    : [];

  if (ids.includes(model)) {
    return `المفتاح صالح ✅ والنموذج ${model} متاح لحسابك.`;
  }
  return `المفتاح صالح ✅ لكن النموذج ${model} غير متاح لحسابك. جرّب النموذج الأسرع والأوفر من الإعدادات.`;
}
