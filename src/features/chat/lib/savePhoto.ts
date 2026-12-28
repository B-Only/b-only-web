import { ApiError, NETWORK_ERROR } from '@/shared/api/types'

// 아이패드는 자기를 Mac 이라고 알려 줘서 터치 여부로 구분해요
const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1)

const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/heic': 'heic',
  'image/svg+xml': 'svg', // 가짜 사진
}

async function fetchPhoto(url: string) {
  try {
    // TODO(API): 사진 저장소가 우리 주소를 허용(CORS)해야 내려받을 수 있어요
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.blob()
  } catch (error) {
    if (!navigator.onLine) throw new ApiError(NETWORK_ERROR, '인터넷 연결을 확인해 주세요')
    throw error
  }
}

/**
 * 사진 저장 (2-2-2). 저장했으면 true, 공유 시트를 그냥 닫았으면 false
 * - 안드로이드 · PC : 바로 내려받기
 * - 아이폰 : 내려받으면 사진 앱이 아니라 파일 앱으로 가서 공유 시트를 띄워요 (2-2-2-1)
 */
export async function savePhoto(url: string): Promise<boolean> {
  const blob = await fetchPhoto(url)
  const name = `b-only-${Date.now()}.${EXTENSIONS[blob.type] ?? 'jpg'}`

  if (isIos()) {
    try {
      await navigator.share({ files: [new File([blob], name, { type: blob.type })] })
      // TODO(질문): 웹에서는 [이미지 저장]을 눌렀는지, 다른 앱으로 보냈는지 구분할 수 없어요 (PM)
      return true
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false
      throw error
    }
  }

  const objectUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000) // 내려받기가 시작될 시간을 줘요
  return true
}
