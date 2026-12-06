import type { ModelOption } from '../types'

const IMAGE_MODEL_PATTERNS = [
  'flux',
  'imagen',
  'dall-e',
  'stable-diffusion',
  'sdxl',
  'sd3',
  'kolors',
  'midjourney',
  'recraft',
  'ideogram',
  'seedream',
  'grok-2-image',
  'wanx',
  'cogview',
  'playground-v',
  'auraflow',
  'kandinsky',
  'image',
]

export function isImageModel(modelName: string): boolean {
  const lower = modelName.toLowerCase()
  return IMAGE_MODEL_PATTERNS.some((pattern) => lower.includes(pattern))
}

export function filterImageModels(models: ModelOption[]): ModelOption[] {
  return models.filter((m) => isImageModel(m.value))
}

const CODE_HINT_RE =
  /(```|`[^`]+`|\b(function|const|let|var|class|import|export|def|return|async|await|sql|python|javascript|typescript|react|html|css|bash|docker|api|bug|error)\b|كود|برمجة|دالة|خطأ|سكربت|تعديل)/i

const CODE_MODEL_PATTERNS = [
  'coder',
  'deepseek-r1',
  'deepseek-v3',
  'deepseek-chat',
  'qwen-2.5-coder',
  'qwen2.5-coder',
  'qwen3',
  'claude',
  'gpt-4o',
  'o3',
  'o1',
  'gemini-2.5-pro',
  'codestral',
]

const CHAT_MODEL_PATTERNS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'llama-3.3-70b',
  'gpt-4o-mini',
  'qwen',
  'llama',
  'mistral',
]

function findFirstMatchingModel(
  models: ModelOption[],
  patterns: string[]
): string | undefined {
  for (const pattern of patterns) {
    const match = models.find((m) => m.value.toLowerCase().includes(pattern))
    if (match) return match.value
  }
  return undefined
}

export function pickBestImageModel(
  models: ModelOption[],
  fallbackModel: string
): string {
  return findFirstMatchingModel(models, IMAGE_MODEL_PATTERNS) || fallbackModel
}

export function pickBestChatModel(
  models: ModelOption[],
  prompt: string,
  fallbackModel: string
): string {
  if (CODE_HINT_RE.test(prompt)) {
    return (
      findFirstMatchingModel(models, CODE_MODEL_PATTERNS) ||
      findFirstMatchingModel(models, CHAT_MODEL_PATTERNS) ||
      fallbackModel
    )
  }
  return (
    findFirstMatchingModel(models, CHAT_MODEL_PATTERNS) ||
    findFirstMatchingModel(models, CODE_MODEL_PATTERNS) ||
    fallbackModel
  )
}
