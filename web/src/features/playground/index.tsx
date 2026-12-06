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

For commercial licensing, please contact support@quantumnous.com
*/
import { useMemo, useState } from 'react'

import { generatePlaygroundImage } from './api'
import { PlaygroundChat } from './components/chat/playground-chat'
import type {
  ImageGenOptions,
  ModelSelectionMode,
} from './components/input/image-gen-panel'
import { PlaygroundInput } from './components/input/playground-input'
import { MESSAGE_STATUS } from './constants'
import {
  useChatHandler,
  usePlaygroundConversation,
  usePlaygroundOptions,
  usePlaygroundState,
} from './hooks'
import {
  appendUserMessagePair,
  completeAssistantTiming,
  updateAssistantMessageWithError,
  updateCurrentVersionContent,
  updateLastAssistantMessage,
} from './lib'
import {
  filterImageModels,
  isImageModel,
  pickBestChatModel,
  pickBestImageModel,
} from './lib/auto-model'

export function Playground() {
  const {
    config,
    parameterEnabled,
    messages,
    isLoadingMessages,
    models,
    groups,
    updateMessages,
    setModels,
    setGroups,
    updateConfig,
    updateParameterEnabled,
    clearMessages,
  } = usePlaygroundState()

  const [imageOptions, setImageOptions] = useState<ImageGenOptions>({
    enabled: false,
    width: 1024,
    height: 1024,
    quality: 'standard',
  })
  const [modelMode, setModelMode] = useState<ModelSelectionMode>('auto')
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)

  const { sendChat, stopGeneration, isGenerating } = useChatHandler({
    config,
    parameterEnabled,
    onMessageUpdate: updateMessages,
  })

  const {
    editingMessageKey,
    handleSendMessage,
    handleRegenerateMessage,
    handleEditMessage,
    handleEditOpenChange,
    applyEdit,
    handleDeleteMessage,
  } = usePlaygroundConversation({
    messages,
    updateMessages,
    sendChat,
  })

  const handleClearMessages = () => {
    handleEditOpenChange(false)
    clearMessages()
  }

  const { isLoadingModels } = usePlaygroundOptions({
    currentGroup: config.group,
    currentModel: config.model,
    setGroups,
    setModels,
    updateConfig,
  })

  const handleGenerateImage = async (promptText: string) => {
    const selectedModel =
      modelMode === 'auto'
        ? pickBestImageModel(models, config.model)
        : config.model
    const size = `${imageOptions.width}x${imageOptions.height}`

    if (selectedModel !== config.model && modelMode === 'auto') {
      updateConfig('model', selectedModel)
    }

    // Gemini image-capable chat models (e.g. gemini-3-pro-image, gemini-2.5-flash-image)
    // generate images via Chat Completions rather than /images/generations (which only accepts imagen*).
    const lowerModel = selectedModel.toLowerCase()
    if (lowerModel.includes('gemini') && !lowerModel.includes('imagen')) {
      handleSendMessage(
        `Generate an image (size ${size}, quality ${imageOptions.quality}): ${promptText}`
      )
      return
    }

    const nextMessages = appendUserMessagePair(messages, promptText)
    updateMessages(nextMessages)
    setIsGeneratingImage(true)

    try {
      const res = await generatePlaygroundImage({
        model: selectedModel,
        group: config.group,
        prompt: promptText,
        size,
        quality: imageOptions.quality,
        n: 1,
      })

      const items = res?.data ?? []
      if (items.length === 0) {
        const errMsg =
          res?.error?.message ||
          'لم يتم إرجاع أي صورة. تأكد من أن المزود المختار يدعم توليد الصور.'
        updateMessages((prev) => updateAssistantMessageWithError(prev, errMsg))
        return
      }

      const mdParts = items
        .map((item, idx) => {
          const src = item.url
            ? item.url
            : item.b64_json
              ? `data:image/png;base64,${item.b64_json}`
              : ''
          if (!src) return ''
          return `![Generated Image ${idx + 1}](${src})\n\n[تحميل الصورة](${src})`
        })
        .filter(Boolean)

      const metaLine = `\n\n---\n*النموذج: \`${selectedModel}\` | المقاس: \`${size}\` | الجودة: \`${imageOptions.quality}\`*`
      const finalContent = mdParts.join('\n\n') + metaLine

      updateMessages((prev) =>
        updateLastAssistantMessage(prev, (message) =>
          completeAssistantTiming({
            ...updateCurrentVersionContent(message, finalContent),
            status: MESSAGE_STATUS.COMPLETE,
          })
        )
      )
    } catch (err: unknown) {
      let msg = 'حدث خطأ أثناء توليد الصورة'
      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        typeof (err as { response?: { data?: { error?: { message?: string } } } })
          .response?.data?.error?.message === 'string'
      ) {
        msg = (
          err as { response: { data: { error: { message: string } } } }
        ).response.data.error.message
      } else if (err instanceof Error && err.message) {
        msg = err.message
      }
      updateMessages((prev) => updateAssistantMessageWithError(prev, msg))
    } finally {
      setIsGeneratingImage(false)
    }
  }

  const handleSmartSubmit = (text: string) => {
    if (imageOptions.enabled) {
      void handleGenerateImage(text)
      return
    }
    if (modelMode === 'auto') {
      const best = pickBestChatModel(models, text, config.model)
      if (best !== config.model) {
        updateConfig('model', best)
      }
    }
    handleSendMessage(text)
  }

  const imageModels = useMemo(() => filterImageModels(models), [models])
  const displayedModels =
    imageOptions.enabled && imageModels.length > 0 ? imageModels : models

  const handleImageOptionsChange = (next: ImageGenOptions) => {
    setImageOptions(next)
    if (next.enabled && imageModels.length > 0 && !isImageModel(config.model)) {
      updateConfig('model', pickBestImageModel(models, config.model))
    } else if (!next.enabled && isImageModel(config.model)) {
      const nonImage = models.find((m) => !isImageModel(m.value))
      if (nonImage) {
        updateConfig('model', nonImage.value)
      }
    }
  }

  const busy = isGenerating || isGeneratingImage

  return (
    <div className='relative flex size-full min-h-0 flex-col overflow-hidden'>
      {/* Full-width scroll container: scrolling works even over side whitespace */}
      <div className='flex min-h-0 flex-1 flex-col overflow-hidden'>
        <PlaygroundChat
          messages={messages}
          isLoadingMessages={isLoadingMessages}
          onRegenerateMessage={handleRegenerateMessage}
          onEditMessage={handleEditMessage}
          onDeleteMessage={handleDeleteMessage}
          onSelectPrompt={handleSmartSubmit}
          isGenerating={busy}
          editingKey={editingMessageKey}
          onCancelEdit={handleEditOpenChange}
          onSaveEdit={(newContent) => applyEdit(newContent, false)}
          onSaveEditAndSubmit={(newContent) => applyEdit(newContent, true)}
        />
      </div>

      {/* Input area: center content and constrain to the same container width */}
      <div className='mx-auto w-full max-w-4xl'>
        <PlaygroundInput
          config={config}
          disabled={busy}
          groups={groups}
          groupValue={config.group}
          isGenerating={busy}
          imageOptions={imageOptions}
          onImageOptionsChange={handleImageOptionsChange}
          modelMode={modelMode}
          onModelModeChange={setModelMode}
          isModelLoading={isLoadingModels}
          imageModels={imageModels}
          modelValue={config.model}
          models={displayedModels}
          onGroupChange={(value) => updateConfig('group', value)}
          onConfigChange={updateConfig}
          onClearMessages={handleClearMessages}
          onModelChange={(value) => updateConfig('model', value)}
          onParameterEnabledChange={updateParameterEnabled}
          onStop={stopGeneration}
          onSubmit={handleSmartSubmit}
          parameterEnabled={parameterEnabled}
          hasMessages={messages.length > 0}
        />
      </div>
    </div>
  )
}
