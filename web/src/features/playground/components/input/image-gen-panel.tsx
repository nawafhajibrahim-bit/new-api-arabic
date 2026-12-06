import { ImageIcon, Settings2Icon, SparklesIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PromptInputButton } from '@/components/ai-elements/prompt-input'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

import type { ModelOption } from '../../types'

export type ImageGenOptions = {
  enabled: boolean
  width: number
  height: number
  quality: 'standard' | 'hd'
}

export type ModelSelectionMode = 'auto' | 'manual'

const PRESET_SIZES = [
  { labelAr: 'مربع 1:1', labelEn: '1:1 Square', w: 1024, h: 1024 },
  { labelAr: 'طولي 9:16', labelEn: '9:16 Portrait', w: 1024, h: 1792 },
  { labelAr: 'عرضي 16:9', labelEn: '16:9 Landscape', w: 1792, h: 1024 },
  { labelAr: 'بورتريه 3:4', labelEn: '3:4 Portrait', w: 768, h: 1024 },
  { labelAr: 'أفقي 4:3', labelEn: '4:3 Landscape', w: 1024, h: 768 },
  { labelAr: 'صغير 512', labelEn: '512×512', w: 512, h: 512 },
]

type ImageGenPanelProps = {
  disabled?: boolean
  imageOptions: ImageGenOptions
  onImageOptionsChange: (next: ImageGenOptions) => void
  modelMode: ModelSelectionMode
  onModelModeChange: (mode: ModelSelectionMode) => void
  imageModels?: ModelOption[]
  selectedModel?: string
  onModelChange?: (model: string) => void
}

export function ImageGenPanel({
  disabled,
  imageOptions,
  onImageOptionsChange,
  modelMode,
  onModelModeChange,
  imageModels = [],
  selectedModel = '',
  onModelChange,
}: ImageGenPanelProps) {
  const { i18n } = useTranslation()
  const isAr = (i18n.resolvedLanguage || i18n.language || '').startsWith('ar')
  const [popoverOpen, setPopoverOpen] = useState(false)

  const toggleImageMode = () => {
    const nextEnabled = !imageOptions.enabled
    onImageOptionsChange({ ...imageOptions, enabled: nextEnabled })
    if (nextEnabled) {
      setPopoverOpen(true)
    }
  }

  return (
    <div className='flex items-center gap-0.5'>
      {/* Auto / Manual Model Selection Toggle */}
      <Tooltip>
        <TooltipTrigger
          render={
            <PromptInputButton
              aria-label={isAr ? 'اختيار النموذج تلقائياً أو يدوياً' : 'Auto/Manual model mode'}
              className={cn(
                'gap-1 px-2 font-medium',
                modelMode === 'auto'
                  ? 'bg-primary/15 text-primary hover:bg-primary/20'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
              )}
              disabled={disabled}
              onClick={() =>
                onModelModeChange(modelMode === 'auto' ? 'manual' : 'auto')
              }
              variant='ghost'
            >
              <SparklesIcon size={15} />
              <span className='hidden text-xs sm:inline'>
                {modelMode === 'auto'
                  ? isAr
                    ? 'تلقائي'
                    : 'Auto'
                  : isAr
                    ? 'يدوي'
                    : 'Manual'}
              </span>
            </PromptInputButton>
          }
        />
        <TooltipContent>
          <p>
            {modelMode === 'auto'
              ? isAr
                ? 'اختيار النموذج تلقائياً حسب المهمة (صور / كود / دردشة) — اضغط للتبديل إلى اليدوي'
                : 'Auto-select best model for task — click to switch to Manual'
              : isAr
                ? 'اختيار النموذج يدوياً — اضغط للتبديل إلى التلقائي'
                : 'Manual model selection — click to switch to Auto'}
          </p>
        </TooltipContent>
      </Tooltip>

      {/* Image Generation Mode Toggle */}
      <Tooltip>
        <TooltipTrigger
          render={
            <PromptInputButton
              aria-label={isAr ? 'توليد صورة' : 'Generate Image'}
              className={cn(
                'gap-1 px-2 font-medium',
                imageOptions.enabled
                  ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
              )}
              disabled={disabled}
              onClick={toggleImageMode}
              variant='ghost'
            >
              <ImageIcon size={16} />
              <span className='hidden text-xs sm:inline'>
                {isAr ? 'توليد صورة' : 'Image'}
              </span>
            </PromptInputButton>
          }
        />
        <TooltipContent>
          <p>
            {isAr
              ? 'تفعيل/إيقاف وضع توليد الصور'
              : 'Toggle Image Generation mode'}
          </p>
        </TooltipContent>
      </Tooltip>

      {/* Image Size & Quality Options Popover */}
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <Tooltip>
          <TooltipTrigger
            render={
              <PopoverTrigger
                render={
                  <PromptInputButton
                    aria-label={isAr ? 'خيارات الصورة' : 'Image options'}
                    className={cn(
                      'px-1.5 font-medium',
                      imageOptions.enabled
                        ? 'text-primary hover:bg-primary/15'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
                    )}
                    disabled={disabled}
                    variant='ghost'
                  >
                    <Settings2Icon size={14} />
                  </PromptInputButton>
                }
              />
            }
          />
          <TooltipContent>
            <p>
              {isAr
                ? 'خيارات توليد الصور (المقاس، الطول والعرض، الجودة)'
                : 'Image options (Size, Width/Height, Quality)'}
            </p>
          </TooltipContent>
        </Tooltip>

        <PopoverContent align='start' className='w-80 p-4'>
          <div className='flex flex-col gap-3.5'>
            <div className='flex items-center justify-between'>
              <h4 className='text-sm font-semibold'>
                {isAr ? 'إعدادات توليد الصور' : 'Image Generation Settings'}
              </h4>
              <span className='text-muted-foreground font-mono text-xs'>
                {imageOptions.width}×{imageOptions.height}
              </span>
            </div>

            {/* Preset Sizes */}
            <div className='flex flex-col gap-1.5'>
              <Label className='text-xs'>
                {isAr ? 'المقاس الجاهز' : 'Preset Size'}
              </Label>
              <div className='grid grid-cols-3 gap-1.5'>
                {PRESET_SIZES.map((preset) => {
                  const active =
                    imageOptions.width === preset.w &&
                    imageOptions.height === preset.h
                  return (
                    <Button
                      key={`${preset.w}x${preset.h}`}
                      type='button'
                      size='sm'
                      variant={active ? 'default' : 'outline'}
                      className='h-7 px-2 text-[11px]'
                      onClick={() =>
                        onImageOptionsChange({
                          ...imageOptions,
                          enabled: true,
                          width: preset.w,
                          height: preset.h,
                        })
                      }
                    >
                      {isAr ? preset.labelAr : preset.labelEn}
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Custom Width & Height */}
            <div className='grid grid-cols-2 gap-2'>
              <div className='flex flex-col gap-1'>
                <Label htmlFor='img-width' className='text-xs'>
                  {isAr ? 'العرض (Width)' : 'Width'}
                </Label>
                <Input
                  id='img-width'
                  type='number'
                  min={256}
                  max={2048}
                  step={64}
                  dir='ltr'
                  className='h-8 font-mono text-xs'
                  value={imageOptions.width}
                  onChange={(e) =>
                    onImageOptionsChange({
                      ...imageOptions,
                      width: Math.max(256, Number(e.target.value) || 1024),
                    })
                  }
                />
              </div>
              <div className='flex flex-col gap-1'>
                <Label htmlFor='img-height' className='text-xs'>
                  {isAr ? 'الطول (Height)' : 'Height'}
                </Label>
                <Input
                  id='img-height'
                  type='number'
                  min={256}
                  max={2048}
                  step={64}
                  dir='ltr'
                  className='h-8 font-mono text-xs'
                  value={imageOptions.height}
                  onChange={(e) =>
                    onImageOptionsChange({
                      ...imageOptions,
                      height: Math.max(256, Number(e.target.value) || 1024),
                    })
                  }
                />
              </div>
            </div>

            {/* Quality */}
            <div className='flex flex-col gap-1.5'>
              <Label className='text-xs'>
                {isAr ? 'الجودة (Quality)' : 'Quality'}
              </Label>
              <div className='grid grid-cols-2 gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant={
                    imageOptions.quality === 'standard' ? 'default' : 'outline'
                  }
                  className='h-8 text-xs'
                  onClick={() =>
                    onImageOptionsChange({
                      ...imageOptions,
                      quality: 'standard',
                    })
                  }
                >
                  {isAr ? 'قياسية (Standard)' : 'Standard'}
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant={
                    imageOptions.quality === 'hd' ? 'default' : 'outline'
                  }
                  className='h-8 text-xs'
                  onClick={() =>
                    onImageOptionsChange({
                      ...imageOptions,
                      quality: 'hd',
                    })
                  }
                >
                  {isAr ? 'عالية الدقة (HD)' : 'HD'}
                </Button>
              </div>
            </div>

            {/* Auto vs Manual Model Selection */}
            <div className='flex flex-col gap-1.5'>
              <Label className='text-xs'>
                {isAr ? 'اختيار النموذج' : 'Model Selection'}
              </Label>
              <div className='grid grid-cols-2 gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant={modelMode === 'auto' ? 'default' : 'outline'}
                  className='h-8 text-xs'
                  onClick={() => onModelModeChange('auto')}
                >
                  {isAr ? 'تلقائي (الأنسب)' : 'Auto (Best)'}
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant={modelMode === 'manual' ? 'default' : 'outline'}
                  className='h-8 text-xs'
                  onClick={() => onModelModeChange('manual')}
                >
                  {isAr ? 'يدوي (المحدد)' : 'Manual'}
                </Button>
              </div>
            </div>

            {/* Available Image Models */}
            <div className='flex flex-col gap-1.5'>
              <Label htmlFor='img-model-select' className='text-xs'>
                {isAr
                  ? `نماذج توليد الصور المتوفرة (${imageModels.length})`
                  : `Available Image Models (${imageModels.length})`}
              </Label>
              {imageModels.length > 0 ? (
                <select
                  id='img-model-select'
                  dir='ltr'
                  value={
                    imageModels.some((m) => m.value === selectedModel)
                      ? selectedModel
                      : imageModels[0].value
                  }
                  onChange={(e) => {
                    onModelModeChange('manual')
                    onModelChange?.(e.target.value)
                  }}
                  className='border-input bg-background h-8 w-full rounded-md border px-2 font-mono text-xs'
                >
                  {imageModels.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              ) : (
                <p className='text-muted-foreground rounded-md border border-dashed p-2 text-[11px]'>
                  {isAr
                    ? 'لا توجد نماذج صور مفعّلة حالياً. أضف مزوداً مثل Together AI أو Cloudflare أو SiliconFlow من «القنوات».'
                    : 'No image models enabled yet. Add Together AI, Cloudflare, or SiliconFlow in Channels.'}
                </p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
