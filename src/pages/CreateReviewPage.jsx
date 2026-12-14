// 3/3: 작성한 문항을 확인하고 등록한다
import { useState } from 'react'
import StepHeader from '../components/StepHeader'
import { addQuestion, createSet, deleteQuestion, publishSet, updateQuestion, updateSet } from '../api/sets'
import { describeError } from '../api/http'
import {
  MIN_QUESTIONS, clearDraft, isBlank, questionError, saveDraft, toQuestionBody, toSetBody, totalPoints,
} from '../utils/draft'
import '../styles/DarkForm.css'
import '../styles/CreateFlow.css'

function CreateReviewPage({ onNavigate, params }) {
  const [draft, setDraft] = useState(params.draft)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const filled = draft.questions.map((q, index) => ({ q, index })).filter(({ q }) => !isBlank(q))
  const broken = filled.filter(({ q }) => questionError(q))
  const blocked = broken.length > 0
    ? `${broken.map(({ index }) => index + 1).join(', ')}번 문항을 확인해 주세요.`
    : filled.length < MIN_QUESTIONS ? `문제는 ${MIN_QUESTIONS}개 이상이어야 등록할 수 있어요.` : ''

  // 이미 서버에 있는 세트(AI 초안, 수정)는 바뀐 문항만 보낸다. 중간에 실패해도 다시 누르면 이어서 처리된다
  const saveExisting = async () => {
    let state = draft
    const commit = (next) => {
      state = next
      setDraft(next)
      saveDraft(next)
    }
    for (let i = 0; i < state.questions.length; i += 1) {
      const q = state.questions[i]
      if (isBlank(q)) continue
      const body = toQuestionBody(q)
      const json = JSON.stringify(body)
      if (q.id && q.original === json) continue
      const saved = q.id ? await updateQuestion(q.id, body) : await addQuestion(state.setId, body)
      commit({ ...state, questions: state.questions.map((item, j) => (j === i ? { ...item, id: saved.id, original: json } : item)) })
    }
    // 내용을 모두 지운 문항도 삭제 대상
    const emptied = state.questions.filter((q) => q.id && isBlank(q)).map((q) => q.id)
    for (const id of [...state.removedIds, ...emptied]) {
      await deleteQuestion(id)
      commit({
        ...state,
        removedIds: state.removedIds.filter((x) => x !== id),
        questions: state.questions.filter((q) => q.id !== id),
      })
    }
    await updateSet(state.setId, toSetBody(state))
    if (state.status === 'DRAFT') await publishSet(state.setId)
    return state.setId
  }

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const id = draft.setId
        ? await saveExisting()
        : (await createSet({ ...toSetBody(draft), questions: filled.map(({ q }) => toQuestionBody(q)) })).info.id
      clearDraft()
      onNavigate('setDetail', { setId: id, from: 'create' })
    } catch (err) {
      setError(describeError(err))
      setBusy(false)
    }
  }

  const edit = (index) => onNavigate('questionEditor', { draft, index })

  return (
    <div className="screen formScreen">
      <StepHeader back onClose={() => edit(0)}><strong>3</strong> / 3</StepHeader>
      <h1 className="formTitle">{'등록하기 전에\n한 번 확인해 주세요'}</h1>
      <p className="formSub">{draft.subject} · {draft.title} · {filled.length}문항 · {totalPoints(draft.questions)}점</p>

      <ol className="reviewList">
        {filled.map(({ q, index }) => (
          <li key={index}>
            <button type="button" className="reviewItem" onClick={() => edit(index)}>
              <span className="reviewNo">{index + 1}</span>
              <span className="reviewText">
                <strong>{q.content || '(질문 없음)'}</strong>
                <small className={questionError(q) ? 'isError' : ''}>
                  {questionError(q) ?? `${q.type === 'MCQ' ? '객관식' : '주관식'} · ${q.points}점`}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="formFooter">
        {(error || blocked) && <p className="formError" role="alert">{error || blocked}</p>}
        <button type="button" className="primaryBtn" disabled={busy || !!blocked} onClick={submit}>
          {busy ? '저장하는 중…' : draft.setId && draft.status !== 'DRAFT' ? '수정 완료' : '문제집 등록하기'}
        </button>
      </div>
    </div>
  )
}

export default CreateReviewPage
