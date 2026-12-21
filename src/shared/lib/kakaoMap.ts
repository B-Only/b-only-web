// 카카오맵 SDK를 페이지에 한 번만 불러와요. (A · 지도 담당)
// 키는 .env.local 의 VITE_KAKAO_JS_KEY 에 넣어요.

declare global {
  interface Window {
    // 카카오 SDK 공식 타입이 없어서 any 로 둬요. 필요하면 타입 패키지를 추가해요.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    kakao: any
  }
}

let loading: Promise<void> | null = null

export function loadKakaoMap(): Promise<void> {
  if (loading) return loading

  const appKey = import.meta.env.VITE_KAKAO_JS_KEY
  if (!appKey) return Promise.reject(new Error('VITE_KAKAO_JS_KEY 가 없어요'))

  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    // autoload=false: kakao.maps.load() 때 준비 · libraries=services: 장소 검색
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false&libraries=services`
    script.async = true
    script.onload = () => window.kakao.maps.load(() => resolve())
    script.onerror = () => {
      loading = null
      reject(new Error('카카오맵 SDK를 불러오지 못했어요'))
    }
    document.head.appendChild(script)
  })
  return loading
}
