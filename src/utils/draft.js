// 작성 중인 문제집. 서버에 올리기 전까지 localStorage에 자동 저장한다
const KEY = 'qubrit.draft'
export const SLOT_COUNT = 5
export const MIN_QUESTIONS = 5

export const emptyChoices = () => Array.from({ length: 4 }, () => ({ content: '', correct: false }))

export const emptyQuestion = () => ({
  type: 'MCQ', content: '', passage: null, explanation: '', answerText: '',
  choices: emptyChoices(), points: 10, concept: '',
})

export const newDraft = () => ({
  title: '', description: '', subject: '', difficulty: 'MEDIUM', visibility: 'PUBLIC',
  category: '', tags: '', questions: Array.from({ length: SLOT_COUNT }, emptyQuestion),
  removedIds: [],
})

export function isBlank(q) {
  return !q.content.trim() && !q.passage?.trim() && !q.explanation.trim() && !q.answerText.trim()
    && q.choices.every((c) => !c.content.trim())
}

// 문항에서 고쳐야 할 점. 문제가 없으면 null
export function questionError(q) {
  if (!q.content.trim()) return '질문을 입력해 주세요.'
  if (q.type === 'SHORT') return q.answerText.trim() ? null : '정답을 입력해 주세요.'
  const filled = q.choices.filter((c) => c.content.trim())
  if (filled.length < 2) return '보기를 2개 이상 입력해 주세요.'
  if (filled.filter((c) => c.correct).length !== 1) return '정답인 보기의 원을 눌러 표시해 주세요.'
  return null
}

export const totalPoints = (questions) =>
  questions.filter((q) => !isBlank(q)).reduce((sum, q) => sum + (Number(q.points) || 0), 0)

export function toQuestionBody(q) {
  const mcq = q.type === 'MCQ'
  return {
    type: q.type,
    content: q.content.trim(),
    passage: q.passage?.trim() ? q.passage : null,
    explanation: q.explanation.trim() || null,
    answerText: mcq ? null : q.answerText.trim(),
    choices: mcq
      ? q.choices.filter((c) => c.content.trim()).map((c) => ({ content: c.content.trim(), correct: c.correct }))
      : [],
    points: Math.min(Math.max(Number(q.points) || 1, 1), 100),
    concept: q.concept.trim() || null,
  }
}

export function toSetBody(draft) {
  return {
    title: draft.title.trim(),
    description: draft.description.trim() || null,
    subject: draft.subject,
    difficulty: draft.difficulty,
    visibility: draft.visibility === 'LINK' ? 'LINK' : 'PUBLIC',
    classroomOnly: draft.visibility === 'CLASS',
    category: draft.category.trim(),
    tags: parseTags(draft.tags),
  }
}

export const parseTags = (text) =>
  [...new Set(text.split(/[\s,#]+/).filter(Boolean).map((t) => t.slice(0, 20)))].slice(0, 5)

// 서버의 세트 상세(출제자용)를 작성 화면 형태로 바꾼다. keepIds가 false면 새 문제집으로 복제
export function draftFromSet(detail, { keepIds }) {
  const { info, questions } = detail
  return {
    ...newDraft(),
    ...(keepIds ? { setId: info.id, status: info.status } : {}),
    title: keepIds ? info.title : `${info.title} 복사본`.slice(0, 40),
    description: info.description ?? '',
    subject: info.subject,
    difficulty: info.metrics?.difficulty ?? 'MEDIUM',
    visibility: info.classroomOnly ? 'CLASS' : info.visibility === 'LINK' ? 'LINK' : 'PUBLIC',
    category: info.category ?? '',
    tags: (info.tags ?? []).join(' '),
    questions: questions.map((q) => {
      const item = {
        type: q.type,
        content: q.content,
        passage: q.passage ?? null,
        explanation: q.explanation ?? '',
        answerText: q.answerText ?? '',
        choices: q.type === 'MCQ'
          ? q.choices.map((c) => ({ content: c.content, correct: !!c.correct }))
          : emptyChoices(),
        points: q.points ?? 10,
        concept: q.concept ?? '',
      }
      return keepIds ? { ...item, id: q.id, original: JSON.stringify(toQuestionBody(item)) } : item
    }),
  }
}

export function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return saved?.questions ? saved : null
  } catch {
    return null
  }
}

export function saveDraft(draft) {
  try {
    localStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    // 저장소를 쓸 수 없으면 자동 저장만 건너뛴다
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // 저장소를 쓸 수 없는 환경
  }
}
