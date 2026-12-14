import { useEffect, useState } from 'react'
import ResultSummary from './ResultSummary'
import ResultStat from './ResultStat'
import ResultActionButton from './ResultActionButton'
import QuestionResultGrid from './QuestionResultGrid'
import WrongAnswerCard from './WrongAnswerCard'
import QuestionVote from './QuestionVote'
import RecommendCard from './RecommendCard'
import { searchSets } from '../api/sets'
import { formatElapsed } from '../utils/time'
import '../styles/QuizResult.css'

const answerLabel = (q, a) => {
  if (!a) return ''
  if (a.selectedChoiceId != null) {
    const i = q.choices.findIndex((c) => c.id === a.selectedChoiceId)
    return i === -1 ? '' : `${'①②③④⑤⑥⑦⑧'[i] ?? i + 1} ${q.choices[i].content}`
  }
  return a.answerText ?? ''
}

// 풀이 종료 후 결과: 점수, 문항별 정오, 선택한 문항의 해설
function QuizResult({ attempt, questions, elapsedSeconds, onNavigate }) {
  const byQuestion = new Map(attempt.answers.map((a) => [a.questionId, a]))
  const statuses = questions.map((q) => {
    const a = byQuestion.get(q.id)
    return !a ? 'none' : a.correct ? 'right' : 'wrong'
  })
  const wrongCount = statuses.filter((s) => s !== 'right').length
  const firstWrong = statuses.findIndex((s) => s !== 'right')
  const [selected, setSelected] = useState(firstWrong === -1 ? 0 : firstWrong)
  const [similar, setSimilar] = useState(null)
  const [toast, setToast] = useState('')

  const q = questions[selected]
  const a = byQuestion.get(q.id)
  const percent = attempt.totalPoints
    ? Math.round((attempt.earnedPoints / attempt.totalPoints) * 100)
    : attempt.total ? Math.round((attempt.score / attempt.total) * 100) : 0
  const diff = attempt.classAverage == null ? null : percent - attempt.classAverage

  // 같은 과목에서 아직 풀지 않은 인기 세트를 하나 추천한다
  useEffect(() => {
    if (!attempt.subject) return
    searchSets({ subject: attempt.subject, sort: 'popular', excludeSolved: true, size: 5 })
      .then((res) => setSimilar(res.items.find((s) => s.id !== attempt.setId && !s.mine) ?? null))
      .catch(() => {})
  }, [attempt.subject, attempt.setId])

  const share = async () => {
    const text = `${attempt.setTitle}: ${attempt.total}문제 중 ${attempt.score}문제 맞혔어요 (${percent}점)`
    try {
      if (navigator.share) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setToast('결과를 복사했어요')
      }
    } catch (err) {
      if (err.name !== 'AbortError') setToast('공유할 수 없어요')
    }
  }

  return (
    <div className="screen quizResult">
      <ResultSummary setTitle={attempt.setTitle} correct={attempt.score} total={attempt.total}
        onClose={() => onNavigate('home')} />

      <div className="resultStats">
        <ResultStat label="점수" value={`${percent}점`} />
        {elapsedSeconds != null && <ResultStat label="소요 시간" value={formatElapsed(elapsedSeconds)} />}
        <ResultStat label="학급 평균 대비" value={diff == null ? '-' : `${diff > 0 ? '+' : ''}${diff}점`} />
      </div>

      <div className="resultActionRow">
        <ResultActionButton icon="/assets/result/share.svg" label="결과 공유" onClick={share} />
        <ResultActionButton icon="/assets/result/saved.svg" label="학습 기록 저장됨"
          onClick={() => onNavigate('my')} />
        <ResultActionButton icon="/assets/result/report.svg" label="오류 신고"
          onClick={() => onNavigate('report', {
            targetType: 'QUESTION', targetId: q.id, title: `${attempt.setTitle} · ${selected + 1}번`,
            setId: attempt.setId,
          })} />
      </div>
      {toast && <p className="resultToast" role="status">{toast}</p>}

      <div className="resultSectionHead">
        <h2 className="resultSectionTitle">문항별 결과</h2>
        <span className="resultSectionNote">오답 <strong>{wrongCount}</strong> · 오답 노트에 자동 저장</span>
      </div>
      <QuestionResultGrid items={statuses} selectedIndex={selected} onSelect={setSelected} />

      {statuses[selected] !== 'right' && a && (
        <WrongAnswerCard
          number={selected + 1}
          myAnswer={answerLabel(q, a)}
          correctAnswer={a.correctAnswer}
          explanation={a.explanation || a.aiFeedback}
        />
      )}
      <QuestionVote key={q.id} questionId={q.id} number={selected + 1} initial={q.myVote} />

      {similar && (
        <RecommendCard
          label="유사 문제 추천"
          title={similar.title}
          desc={`${similar.questionCount}문항 · 약 ${similar.metrics?.estimatedMinutes ?? similar.questionCount}분`}
          onClick={() => onNavigate('setDetail', { setId: similar.id, from: 'search' })}
        />
      )}

      <div className="screenSpacer" />
      <div className="resultBar">
        <button type="button" className="resultBarSecondary" onClick={() => onNavigate('wrongNotes')}>오답 노트 보기</button>
        <button type="button" className="resultBarPrimary"
          onClick={() => onNavigate('comments', { setId: attempt.setId, from: 'home' })}>평가 코멘트 달기</button>
      </div>
    </div>
  )
}

export default QuizResult
