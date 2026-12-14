// 문항 편집(2/3). 입력할 때마다 기기에 자동 저장한다
import { useState } from 'react'
import StepHeader from '../components/StepHeader'
import QuestionSlots from '../components/QuestionSlots'
import ChoiceEditor from '../components/ChoiceEditor'
import { emptyQuestion, isBlank, questionError, saveDraft, totalPoints } from '../utils/draft'
import '../styles/DarkForm.css'
import '../styles/CreateFlow.css'

function QuestionEditorPage({ onNavigate, params }) {
  const [draft, setDraft] = useState(params.draft)
  const [current, setCurrent] = useState(params.index ?? 0)
  const [reordering, setReordering] = useState(false)
  const { questions } = draft
  const question = questions[current]
  const written = questions.filter((q) => !isBlank(q)).length

  const update = (next) => {
    setDraft(next)
    saveDraft(next)
  }
  const patch = (fields) =>
    update({ ...draft, questions: questions.map((q, i) => (i === current ? { ...q, ...fields } : q)) })

  const addSlot = () => {
    update({ ...draft, questions: [...questions, emptyQuestion()] })
    setCurrent(questions.length)
  }

  const removeCurrent = () => {
    if (!isBlank(question) && !window.confirm(`${current + 1}번 문항을 삭제할까요?`)) return
    const rest = questions.filter((_, i) => i !== current)
    update({
      ...draft,
      questions: rest.length ? rest : [emptyQuestion()],
      removedIds: question.id ? [...draft.removedIds, question.id] : draft.removedIds,
    })
    setCurrent(Math.max(current - 1, 0))
  }

  const move = (step) => {
    const to = current + step
    if (to < 0 || to >= questions.length) return
    const next = [...questions]
    ;[next[current], next[to]] = [next[to], next[current]]
    update({ ...draft, questions: next })
    setCurrent(to)
  }

  const goNext = () => {
    if (current < questions.length - 1) setCurrent(current + 1)
    else onNavigate('createReview', { draft })
  }

  const error = isBlank(question) ? null : questionError(question)

  return (
    <div className="screen formScreen">
      <StepHeader back note="자동 저장됨" onClose={() => onNavigate('createInfo', { draft })}>
        <button type="button" className="textBtn" onClick={() => onNavigate('createReview', { draft })}>검토하기</button>
      </StepHeader>

      <div className="editorHead">
        <h1>{current + 1}번 문항</h1>
        <span>총 {questions.length}문항 · <strong>{totalPoints(questions)}점</strong></span>
      </div>

      <p className="formLabel">
        문항 순서 <small>작성 {written} / {questions.length}</small>
        {!draft.setId && (
          <button type="button" className="textBtn formLabelRight" onClick={() => setReordering((v) => !v)}>
            {reordering ? '완료' : '⇅ 순서 바꾸기'}
          </button>
        )}
      </p>
      <QuestionSlots questions={questions} current={current} onSelect={setCurrent}
        onAdd={questions.length < 100 ? addSlot : undefined} />
      {reordering ? (
        <div className="reorderRow">
          <button type="button" className="secondaryBtn" disabled={current === 0} onClick={() => move(-1)}>← 앞으로</button>
          <button type="button" className="secondaryBtn" disabled={current === questions.length - 1} onClick={() => move(1)}>뒤로 →</button>
        </div>
      ) : (
        <p className="slotLegend">
          <span className="legendDone">작성 완료</span><span className="legendError">오류 있음</span><span className="legendEmpty">미작성</span>
        </p>
      )}

      <div className="typeRow">
        <div>
          <p className="formLabel">유형</p>
          <div className="pillRow">
            {[['MCQ', '객관식'], ['SHORT', '주관식']].map(([type, label]) => (
              <button key={type} type="button" aria-pressed={question.type === type}
                className={`darkPill ${question.type === type ? 'isOn' : ''}`} onClick={() => patch({ type })}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <label className="pointsField">
          <span className="formLabel">배점</span>
          <span className="pointsBox">
            <input type="number" min="1" max="100" value={question.points}
              onChange={(e) => patch({ points: e.target.value })} /> 점
          </span>
        </label>
      </div>

      <label className="formLabel" htmlFor="qContent">질문</label>
      <textarea id="qContent" className="darkInput" rows="3" maxLength={2000} value={question.content}
        placeholder="질문을 입력해주세요" onChange={(e) => patch({ content: e.target.value })} />

      {question.passage === null ? (
        <button type="button" className="textBtn addBlock" onClick={() => patch({ passage: '' })}>+ 코드 블록 · 지문</button>
      ) : (
        <div className="codeInput">
          <div className="codeInputHead">
            <span>코드 블록 · 지문</span>
            <button type="button" aria-label="코드 블록 삭제" onClick={() => patch({ passage: null })}>×</button>
          </div>
          <textarea rows="4" maxLength={4000} spellCheck="false" value={question.passage}
            aria-label="코드 또는 지문" onChange={(e) => patch({ passage: e.target.value })} />
        </div>
      )}

      {question.type === 'MCQ' ? (
        <>
          <p className="formLabel">보기 <small>· 원을 눌러 정답 표시</small></p>
          <ChoiceEditor choices={question.choices} onChange={(choices) => patch({ choices })} />
        </>
      ) : (
        <>
          <label className="formLabel" htmlFor="qAnswer">정답</label>
          <input id="qAnswer" className="darkInput" maxLength={500} value={question.answerText}
            placeholder="정답을 입력해주세요" onChange={(e) => patch({ answerText: e.target.value })} />
        </>
      )}

      <label className="formLabel" htmlFor="qExplain">해설</label>
      <textarea id="qExplain" className="darkInput" rows="3" maxLength={2000} value={question.explanation}
        placeholder="왜 정답인지 설명해 주세요" onChange={(e) => patch({ explanation: e.target.value })} />

      <label className="formLabel" htmlFor="qConcept">개념 <small>· 선택</small></label>
      <input id="qConcept" className="darkInput" maxLength={40} value={question.concept}
        placeholder="슬라이싱" onChange={(e) => patch({ concept: e.target.value })} />

      <button type="button" className="textBtn removeQuestion" onClick={removeCurrent}>이 문항 삭제</button>

      <div className="formFooter">
        {error && <p className="formError">{error}</p>}
        <div className="formFooterRow">
          <button type="button" className="secondaryBtn" disabled={current === 0} onClick={() => setCurrent(current - 1)}>이전 문항</button>
          <button type="button" className="primaryBtn" onClick={goNext}>
            {current < questions.length - 1 ? '다음 문항' : '검토하기'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default QuestionEditorPage
