// 브라우저에 있는 음성 인식 (녹음 파일은 만들지 않는다)
const Recognition = () => window.SpeechRecognition || window.webkitSpeechRecognition

export const canRecognize = () => Boolean(Recognition())

export async function askMicrophone() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  stream.getTracks().forEach((t) => t.stop())
}

// 말한 내용을 onText 로 계속 넘긴다. 돌려주는 객체의 stop() 으로 끝낸다
export function listen({ onText, onError, onEnd }) {
  const rec = new (Recognition())()
  rec.lang = 'ko-KR'
  rec.continuous = true
  rec.interimResults = true
  rec.onresult = (e) => onText(Array.from(e.results, (r) => r[0].transcript).join(' ').trim())
  rec.onerror = (e) => onError(e.error)
  rec.onend = onEnd
  rec.start()
  return rec
}
