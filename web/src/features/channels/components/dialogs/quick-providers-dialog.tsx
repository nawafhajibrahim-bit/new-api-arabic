/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.
*/
import { useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  CheckCircle2,
  Code2,
  ExternalLink,
  ImageIcon,
  KeyRound,
  Loader2,
  Search,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Dialog } from '@/components/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import { createChannel, fetchModels, testChannel } from '../../api'
import { channelsQueryKeys } from '../../lib'

type ProviderCategory = 'images' | 'code' | 'fast' | 'no-card'

type QuickProviderPreset = {
  id: string
  name: string
  type: number
  baseUrl: string
  keyUrl: string
  categories: ProviderCategory[]
  tagsAr: string[]
  tagsEn: string[]
  specsAr: string
  specsEn: string
  notableModels: string
  defaultModels: string[]
  freeFilterSuffix?: string
  defaultPriority?: number
}

const FREE_PROVIDER_PRESETS: QuickProviderPreset[] = [
  {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    type: 1,
    baseUrl: 'https://integrate.api.nvidia.com',
    keyUrl: 'https://build.nvidia.com/explore/discover',
    categories: ['images', 'code', 'no-card'],
    tagsAr: ['مجاني', 'كود', 'صور', 'قوي'],
    tagsEn: ['Free', 'Code', 'Images', 'Strong'],
    specsAr:
      'رصيد تجريبي مجاني بدون بطاقة • قوي في البرمجة والتفكير وتوليد الصور.',
    specsEn:
      'Free trial credits (no card) • Strong in coding, reasoning, and images.',
    notableModels: 'DeepSeek-R1, Qwen 2.5 Coder 32B, Llama 3.3 70B, FLUX.1',
    defaultModels: [
      'deepseek-ai/deepseek-r1',
      'qwen/qwen2.5-coder-32b-instruct',
      'meta/llama-3.3-70b-instruct',
    ],
    defaultPriority: 10,
  },
  {
    id: 'groq',
    name: 'Groq',
    type: 1,
    baseUrl: 'https://api.groq.com/openai',
    keyUrl: 'https://console.groq.com/keys',
    categories: ['code', 'fast', 'no-card'],
    tagsAr: ['مجاني', 'سرعة فائقة', 'نصوص وكود'],
    tagsEn: ['Free', 'Ultra Fast', 'Chat & Code'],
    specsAr:
      'مجاني بدون بطاقة • أسرع استجابة للنصوص والكود (حدود يومية جيدة، لا يدعم توليد الصور).',
    specsEn:
      'Free (no card) • Ultra-fast text & code inference (no image generation).',
    notableModels: 'Llama 3.3 70B, Qwen QwQ 32B, Llama 3.1 8B, Whisper',
    defaultModels: [
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
      'qwen-qwq-32b',
    ],
    defaultPriority: 9,
  },
  {
    id: 'gemini',
    name: 'Google AI Studio (Gemini)',
    type: 24,
    baseUrl: '',
    keyUrl: 'https://aistudio.google.com/apikey',
    categories: ['images', 'code', 'no-card'],
    tagsAr: ['مجاني', 'سياق طويل', 'كود', 'صور'],
    tagsEn: ['Free', 'Long Context', 'Code', 'Images'],
    specsAr:
      'مجاني بدون بطاقة • نافذة سياق ضخمة (1M+ توكن) وممتاز للكود والتحليل والصور.',
    specsEn:
      'Free (no card) • Huge 1M+ context window, great for code, analysis & images.',
    notableModels: 'Gemini 2.5 Pro, Gemini 2.5 Flash, Gemini 2.0 Flash, Imagen',
    defaultModels: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
    defaultPriority: 10,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    type: 20,
    baseUrl: '',
    keyUrl: 'https://openrouter.ai/keys',
    categories: ['images', 'code', 'no-card'],
    tagsAr: ['مجاني (:free)', 'عشرات النماذج', 'كود'],
    tagsEn: ['Free (:free)', 'Many Models', 'Code'],
    specsAr:
      'يجمع عشرات النماذج المجانية (:free) من مزودين متعددين بمفتاح واحد بدون بطاقة.',
    specsEn:
      'Aggregates dozens of :free models from multiple providers under one key.',
    notableModels: 'DeepSeek R1 :free, Qwen Coder :free, Llama 3.3 :free, Gemini Image',
    defaultModels: [
      'deepseek/deepseek-r1:free',
      'qwen/qwen-2.5-coder-32b-instruct:free',
      'meta-llama/llama-3.3-70b-instruct:free',
    ],
    freeFilterSuffix: ':free',
    defaultPriority: 8,
  },
  {
    id: 'together',
    name: 'Together AI',
    type: 1,
    baseUrl: 'https://api.together.xyz',
    keyUrl: 'https://api.together.xyz/settings/api-keys',
    categories: ['images', 'code', 'fast'],
    tagsAr: ['توليد صور مجاني', 'FLUX.1', 'نصوص'],
    tagsEn: ['Free Images', 'FLUX.1', 'Text'],
    specsAr:
      'رصيد مجاني عند التسجيل • من أفضل الخيارات لتوليد الصور بنموذج FLUX.1-schnell-Free.',
    specsEn:
      'Free starter credits • Top choice for image generation via FLUX.1-schnell-Free.',
    notableModels: 'FLUX.1-schnell-Free, Llama 3.3 70B Turbo, Qwen 2.5',
    defaultModels: [
      'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      'black-forest-labs/FLUX.1-schnell-Free',
    ],
    defaultPriority: 7,
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers AI',
    type: 39,
    baseUrl: '',
    keyUrl: 'https://dash.cloudflare.com/profile/api-tokens',
    categories: ['images', 'fast', 'no-card'],
    tagsAr: ['مجاني يومياً', 'توليد صور', 'FLUX / SDXL'],
    tagsEn: ['Daily Free', 'Images', 'FLUX / SDXL'],
    specsAr:
      'حصة مجانية يومية (10,000 وحدة/يوم) • ممتاز لتوليد الصور مجاناً يومياً.',
    specsEn:
      'Daily free quota (10k neurons/day) • Great for daily free image generation.',
    notableModels: 'FLUX.1 Schnell, Stable Diffusion XL, Llama 3.1',
    defaultModels: [
      '@cf/meta/llama-3.1-8b-instruct',
      '@cf/black-forest-labs/flux-1-schnell',
    ],
    defaultPriority: 6,
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow',
    type: 40,
    baseUrl: '',
    keyUrl: 'https://cloud.siliconflow.cn/account/ak',
    categories: ['images', 'code', 'no-card'],
    tagsAr: ['نماذج مجانية', 'توليد صور', 'نصوص'],
    tagsEn: ['Free Models', 'Images', 'Text'],
    specsAr:
      'يوفر نماذج مجانية دائمة للنصوص وتوليد الصور (FLUX.1 / Kolors).',
    specsEn:
      'Includes permanently free text and image generation models (FLUX.1 / Kolors).',
    notableModels: 'FLUX.1-schnell, Kolors, Qwen 2.5 7B, DeepSeek',
    defaultModels: [
      'Qwen/Qwen2.5-7B-Instruct',
      'black-forest-labs/FLUX.1-schnell',
    ],
    defaultPriority: 6,
  },
  {
    id: 'cerebras',
    name: 'Cerebras',
    type: 1,
    baseUrl: 'https://api.cerebras.ai',
    keyUrl: 'https://cloud.cerebras.ai/',
    categories: ['fast', 'code', 'no-card'],
    tagsAr: ['مجاني', 'أسرع استجابة', 'نصوص وكود'],
    tagsEn: ['Free', 'Fastest', 'Text & Code'],
    specsAr:
      'مجاني بدون بطاقة • سرعة توليد هائلة تتجاوز 1000 توكن/ثانية (نصوص وكود فقط).',
    specsEn:
      'Free (no card) • Extreme speed 1000+ tok/s (text & code only).',
    notableModels: 'Llama 3.3 70B, Qwen 3 32B, Llama 3.1 8B',
    defaultModels: ['llama-3.3-70b', 'llama3.1-8b', 'qwen-3-32b'],
    defaultPriority: 7,
  },
  {
    id: 'github',
    name: 'GitHub Models',
    type: 1,
    baseUrl: 'https://models.inference.ai.azure.com',
    keyUrl: 'https://github.com/settings/tokens',
    categories: ['code', 'no-card'],
    tagsAr: ['مجاني', 'GPT-4o / DeepSeek', 'كود'],
    tagsEn: ['Free', 'GPT-4o / DeepSeek', 'Code'],
    specsAr:
      'مجاني بحساب GitHub (بدون بطاقة) • يتيح تجربة GPT-4o وDeepSeek وLlama.',
    specsEn:
      'Free with GitHub account (no card) • Access GPT-4o, DeepSeek & Llama.',
    notableModels: 'GPT-4o, GPT-4o-mini, DeepSeek-R1, Llama 3.3',
    defaultModels: ['gpt-4o-mini', 'gpt-4o', 'DeepSeek-R1'],
    defaultPriority: 7,
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    type: 42,
    baseUrl: '',
    keyUrl: 'https://console.mistral.ai/api-keys',
    categories: ['code', 'no-card'],
    tagsAr: ['باقة مجانية', 'Codestral', 'كود ونصوص'],
    tagsEn: ['Free Tier', 'Codestral', 'Code & Text'],
    specsAr:
      'باقة مجانية (Experiment Plan) • قوية جداً في البرمجة عبر Codestral.',
    specsEn:
      'Free Experiment plan • Very strong in coding with Codestral.',
    notableModels: 'Codestral, Mistral Small, Pixtral, Mistral Large',
    defaultModels: ['mistral-small-latest', 'codestral-latest'],
    defaultPriority: 6,
  },
  {
    id: 'huggingface',
    name: 'Hugging Face',
    type: 1,
    baseUrl: 'https://router.huggingface.co',
    keyUrl: 'https://huggingface.co/settings/tokens',
    categories: ['images', 'code', 'no-card'],
    tagsAr: ['مجاني', 'مفتوح المصدر', 'صور ونصوص'],
    tagsEn: ['Free', 'Open Source', 'Images & Text'],
    specsAr:
      'مفتاح مجاني (بدون بطاقة) • للوصول إلى مئات النماذج المفتوحة للنصوص والصور.',
    specsEn:
      'Free token (no card) • Access hundreds of open-source text & image models.',
    notableModels: 'Qwen 2.5 72B, Llama 3.3 70B, FLUX.1, SDXL',
    defaultModels: [
      'Qwen/Qwen2.5-72B-Instruct',
      'meta-llama/Llama-3.3-70B-Instruct',
    ],
    defaultPriority: 5,
  },
  {
    id: 'cohere',
    name: 'Cohere',
    type: 34,
    baseUrl: '',
    keyUrl: 'https://dashboard.cohere.com/api-keys',
    categories: ['no-card'],
    tagsAr: ['مفتاح مجاني', 'بحث وملخصات'],
    tagsEn: ['Free Trial Key', 'Search & RAG'],
    specsAr:
      'مفتاح تجريبي مجاني (بدون بطاقة) • متخصص في البحث والتلخيص واللغة العربية.',
    specsEn:
      'Free trial key (no card) • Specialized in RAG, search, and multilingual tasks.',
    notableModels: 'Command R+, Command R, Command A',
    defaultModels: ['command-r-plus', 'command-r'],
    defaultPriority: 5,
  },
]

type FilterKey = 'all' | ProviderCategory

const FILTER_OPTIONS: Array<{
  key: FilterKey
  labelAr: string
  labelEn: string
  icon?: 'image' | 'code' | 'fast'
}> = [
  { key: 'all', labelAr: 'الكل', labelEn: 'All' },
  {
    key: 'images',
    labelAr: 'توليد الصور',
    labelEn: 'Image Gen',
    icon: 'image',
  },
  {
    key: 'code',
    labelAr: 'البرمجة والكود',
    labelEn: 'Coding',
    icon: 'code',
  },
  {
    key: 'fast',
    labelAr: 'سرعة فائقة',
    labelEn: 'Ultra Fast',
    icon: 'fast',
  },
  {
    key: 'no-card',
    labelAr: 'مجاني بدون بطاقة',
    labelEn: 'Free (No Card)',
  },
]

type QuickProvidersDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function QuickProvidersDialog({
  open,
  onOpenChange,
}: QuickProvidersDialogProps) {
  const { i18n } = useTranslation()
  const isAr = (i18n.resolvedLanguage || i18n.language || '').startsWith('ar')
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [keysMap, setKeysMap] = useState<Record<string, string>>({})
  const [onlyFreeOpenRouter, setOnlyFreeOpenRouter] = useState(true)
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [connectedIds, setConnectedIds] = useState<Record<string, number>>({})
  const [channelIdMap, setChannelIdMap] = useState<Record<string, number>>({})
  const [testStatusMap, setTestStatusMap] = useState<
    Record<string, { status: 'ready' | 'not_ready'; detail?: string }>
  >({})

  const filteredProviders = useMemo(() => {
    const q = search.trim().toLowerCase()
    return FREE_PROVIDER_PRESETS.filter((p) => {
      if (activeFilter !== 'all' && !p.categories.includes(activeFilter)) {
        return false
      }
      if (!q) return true
      const haystack = [
        p.name,
        p.specsAr,
        p.specsEn,
        p.notableModels,
        ...p.defaultModels,
        ...p.tagsAr,
        ...p.tagsEn,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [search, activeFilter])

  const handleTest = async (preset: QuickProviderPreset) => {
    const existingChannelId = channelIdMap[preset.id]
    const rawKey = (keysMap[preset.id] || '').trim()

    if (!existingChannelId && !rawKey) {
      toast.error(
        isAr
          ? `يرجى لصق مفتاح API الخاص بـ ${preset.name} أولاً للاختبار`
          : `Please paste your ${preset.name} API key first to test`
      )
      return
    }

    setTestingId(preset.id)
    try {
      if (existingChannelId) {
        const res = await testChannel(existingChannelId)
        if (res?.success) {
          const ms = res.time ? `${Math.round(res.time * 1000)}ms` : ''
          setTestStatusMap((prev) => ({
            ...prev,
            [preset.id]: { status: 'ready', detail: ms },
          }))
          toast.success(
            isAr
              ? `${preset.name}: جاهز للعمل ${ms ? `(${ms})` : ''}`
              : `${preset.name}: Ready ${ms ? `(${ms})` : ''}`
          )
        } else {
          setTestStatusMap((prev) => ({
            ...prev,
            [preset.id]: { status: 'not_ready', detail: res?.message },
          }))
          toast.error(
            res?.message ||
              (isAr ? `${preset.name}: غير جاهز` : `${preset.name}: Not ready`)
          )
        }
        return
      }

      const firstKey = rawKey
        .split(/\r?\n/)
        .map((k) => k.trim())
        .filter(Boolean)[0]

      const fetched = await fetchModels({
        type: preset.type,
        base_url: preset.baseUrl,
        key: firstKey,
      })

      if (
        fetched?.success &&
        Array.isArray(fetched.data) &&
        fetched.data.length > 0
      ) {
        const detail = isAr
          ? `${fetched.data.length} نموذج`
          : `${fetched.data.length} models`
        setTestStatusMap((prev) => ({
          ...prev,
          [preset.id]: { status: 'ready', detail },
        }))
        toast.success(
          isAr
            ? `${preset.name}: المفتاح جاهز (${detail})`
            : `${preset.name}: Key is ready (${detail})`
        )
      } else {
        setTestStatusMap((prev) => ({
          ...prev,
          [preset.id]: {
            status: 'not_ready',
            detail: fetched?.message,
          },
        }))
        toast.error(
          fetched?.message ||
            (isAr
              ? `${preset.name}: المفتاح غير جاهز`
              : `${preset.name}: Key not ready`)
        )
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : undefined
      setTestStatusMap((prev) => ({
        ...prev,
        [preset.id]: { status: 'not_ready', detail: msg },
      }))
      toast.error(
        msg || (isAr ? `${preset.name}: غير جاهز` : `${preset.name}: Not ready`)
      )
    } finally {
      setTestingId(null)
    }
  }

  const handleConnect = async (preset: QuickProviderPreset) => {
    const rawKey = (keysMap[preset.id] || '').trim()
    if (!rawKey) {
      toast.error(
        isAr
          ? `يرجى لصق مفتاح API الخاص بـ ${preset.name} أولاً`
          : `Please paste your ${preset.name} API key first`
      )
      return
    }

    const keyLines = rawKey
      .split(/\r?\n/)
      .map((k) => k.trim())
      .filter(Boolean)
    const firstKey = keyLines[0]

    setLoadingId(preset.id)
    try {
      let modelsList: string[] = []
      try {
        const fetched = await fetchModels({
          type: preset.type,
          base_url: preset.baseUrl,
          key: firstKey,
        })
        if (fetched?.success && Array.isArray(fetched.data)) {
          modelsList = fetched.data
        }
      } catch {
        // Fallback to preset default models if upstream /models fails
      }

      if (
        preset.freeFilterSuffix &&
        onlyFreeOpenRouter &&
        modelsList.length > 0
      ) {
        const freeOnly = modelsList.filter((m) =>
          m.endsWith(preset.freeFilterSuffix!)
        )
        if (freeOnly.length > 0) {
          modelsList = freeOnly
        }
      }

      if (modelsList.length === 0) {
        modelsList = preset.defaultModels
      }

      const isMulti = keyLines.length > 1
      const res = await createChannel({
        mode: isMulti ? 'multi_to_single' : 'single',
        multi_key_mode: isMulti ? 'polling' : undefined,
        channel: {
          name: preset.name,
          type: preset.type,
          key: keyLines.join('\n'),
          base_url: preset.baseUrl,
          models: modelsList.join(','),
          group: 'default',
          priority: preset.defaultPriority ?? 5,
        },
      })

      if (res?.success) {
        await queryClient.invalidateQueries({
          queryKey: channelsQueryKeys.lists(),
        })
        setConnectedIds((prev) => ({ ...prev, [preset.id]: modelsList.length }))
        const createdId = res.data?.ids?.[0]
        if (createdId) {
          setChannelIdMap((prev) => ({ ...prev, [preset.id]: createdId }))
          try {
            const testRes = await testChannel(createdId)
            if (testRes?.success) {
              const ms = testRes.time
                ? `${Math.round(testRes.time * 1000)}ms`
                : ''
              setTestStatusMap((prev) => ({
                ...prev,
                [preset.id]: { status: 'ready', detail: ms },
              }))
            } else {
              setTestStatusMap((prev) => ({
                ...prev,
                [preset.id]: { status: 'not_ready', detail: testRes?.message },
              }))
            }
          } catch {
            // Keep connected status even if live test times out
          }
        }
        toast.success(
          isAr
            ? `تم توصيل ${preset.name} بنجاح (${modelsList.length} نموذج)!`
            : `Connected ${preset.name} successfully (${modelsList.length} models)!`
        )
      } else {
        toast.error(
          res?.message ||
            (isAr ? 'تعذر إضافة القناة' : 'Failed to create channel')
        )
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : isAr
            ? 'حدث خطأ أثناء التوصيل'
            : 'Connection failed'
      )
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        <div className='flex items-center gap-2'>
          <Sparkles className='text-primary size-5' />
          <span>
            {isAr
              ? 'إضافة سريعة لأهم المزودين المجانيين'
              : 'Quick Add Free & Popular Providers'}
          </span>
        </div>
      }
      description={
        isAr
          ? 'ابحث أو صفِّ حسب النوع (صور، كود، سرعة)، اضغط «جلب المفتاح» لنسخ مفتاحك، ثم اختبره ووصّله بضغطة زر.'
          : 'Search or filter by capability (Images, Code, Speed), click "Get Key" to copy your key, then test and connect in one click.'
      }
      contentClassName='sm:max-w-4xl max-h-[85vh] flex flex-col'
    >
      <div className='flex flex-col gap-3 overflow-hidden'>
        {/* Search Input */}
        <div className='relative'>
          <Search className='text-muted-foreground pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2' />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث باسم المزود أو النموذج (مثل: NVIDIA, Groq, FLUX, DeepSeek, Gemini)...'
                : 'Search by provider or model (e.g. NVIDIA, Groq, FLUX, DeepSeek, Gemini)...'
            }
            className='ps-9'
          />
        </div>

        {/* Category Filter Chips */}
        <div className='flex flex-wrap items-center gap-1.5'>
          {FILTER_OPTIONS.map((opt) => {
            const active = activeFilter === opt.key
            return (
              <Button
                key={opt.key}
                type='button'
                size='sm'
                variant={active ? 'default' : 'outline'}
                className='h-7 gap-1.5 rounded-full px-3 text-xs'
                onClick={() => setActiveFilter(opt.key)}
              >
                {opt.icon === 'image' && <ImageIcon className='size-3.5' />}
                {opt.icon === 'code' && <Code2 className='size-3.5' />}
                {opt.icon === 'fast' && <Zap className='size-3.5' />}
                <span>{isAr ? opt.labelAr : opt.labelEn}</span>
              </Button>
            )
          })}
          <span className='text-muted-foreground ms-auto text-xs'>
            {isAr
              ? `${filteredProviders.length} مزود`
              : `${filteredProviders.length} providers`}
          </span>
        </div>

        {/* Providers Grid */}
        <div className='grid max-h-[54vh] grid-cols-1 gap-3 overflow-y-auto pe-1 md:grid-cols-2'>
          {filteredProviders.map((preset) => {
            const isBusy = loadingId === preset.id
            const isTesting = testingId === preset.id
            const connectedCount = connectedIds[preset.id]
            const testState = testStatusMap[preset.id]
            const tags = isAr ? preset.tagsAr : preset.tagsEn
            const specs = isAr ? preset.specsAr : preset.specsEn
            const hasKeyText = Boolean((keysMap[preset.id] || '').trim())

            return (
              <div
                key={preset.id}
                className='bg-card flex flex-col justify-between gap-3 rounded-lg border p-3.5 shadow-xs'
              >
                <div className='flex flex-col gap-2'>
                  <div className='flex items-start justify-between gap-2'>
                    <div className='min-w-0'>
                      <div className='flex flex-wrap items-center gap-1.5'>
                        <h4
                          dir='ltr'
                          className='text-sm font-bold tracking-tight'
                        >
                          {preset.name}
                        </h4>
                        {testState?.status === 'ready' && (
                          <span className='inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400'>
                            <CheckCircle2 className='size-3' />
                            {isAr ? 'جاهز' : 'Ready'}
                            {testState.detail ? ` (${testState.detail})` : ''}
                          </span>
                        )}
                        {testState?.status === 'not_ready' && (
                          <span
                            title={testState.detail || ''}
                            className='border-destructive/40 bg-destructive/15 text-destructive inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold'
                          >
                            <XCircle className='size-3' />
                            {isAr ? 'غير جاهز' : 'Not Ready'}
                          </span>
                        )}
                      </div>
                      <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
                        {specs}
                      </p>
                      <p className='text-foreground/80 mt-1 text-[11px]'>
                        <span className='font-medium'>
                          {isAr ? 'أهم النماذج: ' : 'Models: '}
                        </span>
                        <span dir='ltr' className='font-mono'>
                          {preset.notableModels}
                        </span>
                      </p>
                    </div>
                    <a
                      href={preset.keyUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='text-primary hover:bg-primary/10 inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium transition-colors'
                    >
                      <KeyRound className='size-3.5' />
                      <span>{isAr ? 'جلب المفتاح' : 'Get Key'}</span>
                      <ExternalLink className='size-3' />
                    </a>
                  </div>

                  <div className='flex flex-wrap gap-1'>
                    {tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant='secondary'
                        className='text-[11px] font-normal'
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className='flex flex-col gap-2'>
                  <Textarea
                    rows={2}
                    dir={hasKeyText ? 'ltr' : isAr ? 'rtl' : 'ltr'}
                    value={keysMap[preset.id] || ''}
                    onChange={(e) =>
                      setKeysMap((prev) => ({
                        ...prev,
                        [preset.id]: e.target.value,
                      }))
                    }
                    placeholder={
                      isAr
                        ? 'الصق مفتاح API هنا (أو عدة مفاتيح، مفتاح في كل سطر)...'
                        : 'Paste API key here (or multiple keys, one per line)...'
                    }
                    className='font-mono text-xs'
                  />

                  {preset.freeFilterSuffix && (
                    <div className='flex items-center gap-2'>
                      <Checkbox
                        id={`free-only-${preset.id}`}
                        checked={onlyFreeOpenRouter}
                        onCheckedChange={(v) =>
                          setOnlyFreeOpenRouter(Boolean(v))
                        }
                      />
                      <Label
                        htmlFor={`free-only-${preset.id}`}
                        className='cursor-pointer text-xs'
                      >
                        {isAr
                          ? 'تحديد النماذج المجانية فقط (:free)'
                          : 'Select free models only (:free)'}
                      </Label>
                    </div>
                  )}

                  <div className='flex flex-wrap items-center justify-between gap-2'>
                    {connectedCount !== undefined ? (
                      <span className='inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                        <CheckCircle2 className='size-3.5' />
                        {isAr
                          ? `تم التوصيل (${connectedCount} نموذج)`
                          : `Connected (${connectedCount} models)`}
                      </span>
                    ) : (
                      <span className='text-muted-foreground text-[11px]'>
                        {isAr
                          ? `الأولوية الافتراضية: ${preset.defaultPriority ?? 5}`
                          : `Default priority: ${preset.defaultPriority ?? 5}`}
                      </span>
                    )}

                    <div className='flex items-center gap-1.5'>
                      <Button
                        size='sm'
                        variant='outline'
                        onClick={() => handleTest(preset)}
                        disabled={isTesting || isBusy}
                        className={
                          testState?.status === 'ready'
                            ? 'border-emerald-500/50 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400'
                            : testState?.status === 'not_ready'
                              ? 'border-destructive/50 text-destructive hover:bg-destructive/10'
                              : ''
                        }
                      >
                        {isTesting ? (
                          <Loader2 className='me-1.5 size-3.5 animate-spin' />
                        ) : (
                          <Activity className='me-1.5 size-3.5' />
                        )}
                        {testState?.status === 'ready'
                          ? isAr
                            ? 'جاهز ✓'
                            : 'Ready ✓'
                          : testState?.status === 'not_ready'
                            ? isAr
                              ? 'غير جاهز'
                              : 'Not Ready'
                            : isAr
                              ? 'اختبار'
                              : 'Test'}
                      </Button>

                      <Button
                        size='sm'
                        onClick={() => handleConnect(preset)}
                        disabled={isBusy || isTesting}
                      >
                        {isBusy && (
                          <Loader2 className='me-1.5 size-3.5 animate-spin' />
                        )}
                        {isAr ? 'توصيل وجلب النماذج' : 'Connect & Fetch Models'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </Dialog>
  )
}
