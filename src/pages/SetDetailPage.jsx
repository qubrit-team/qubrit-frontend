// 문제 세트 상세 화면 (검색에서 세트를 고르면 풀이 전에 보여준다)
import { useEffect, useState } from 'react'
import SetDetailHeader from '../components/SetDetailHeader'
import TagPills from '../components/TagPills'
import StatCard from '../components/StatCard'
import CompositionCard from '../components/CompositionCard'
import OwnerRow from '../components/OwnerRow'
import StartBar from '../components/StartBar'
import { deleteSet, fetchSet } from '../api/sets'
import { describeError } from '../api/http'
import { mascotFor } from '../utils/mascot'
import { DIFFICULTY_LABEL } from '../utils/label'
import { shortDate } from '../utils/time'
import { draftFromSet, saveDraft } from '../utils/draft'
import '../styles/SetDetailPage.css'

// 개념이 적혀 있으면 개념별, 아니면 유형별 문항 수
function compositionRows(questions) {
  const concepts = new Map()
  questions.forEach((q) => q.concept && concepts.set(q.concept, (concepts.get(q.concept) ?? 0) + 1))
  if (concepts.size > 0) {
    return [...concepts].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([label, count]) => ({ label, count }))
  }
  return [['객관식', 'MCQ'], ['주관식', 'SHORT']].map(([label, type]) => ({
    label, count: questions.filter((q) => q.type === type).length,
  }))
}

function SetDetailPage({ onNavigate, params }) {
  const { setId, from = 'search' } = params
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    let ignore = false
    fetchSet(setId)
      .then((res) => !ignore && setData(res))
      .catch((err) => !ignore && setError(describeError(err)))
    return () => { ignore = true }
  }, [setId])

  const back = () => onNavigate(from === 'create' ? 'my' : from, params.fromParams)

  if (error || !data) {
    return (
      <div className="screen setDetailPage">
        <div className="setDetailMessage">
          <p>{error || '불러오는 중이에요…'}</p>
          {error && <button type="button" onClick={back}>돌아가기</button>}
        </div>
      </div>
    )
  }

  const { info, questions, author, likeCount, commentCount } = data
  const metrics = info.metrics ?? {}
  const mcq = questions.filter((q) => q.type === 'MCQ').length
  const points = questions.reduce((sum, q) => sum + (q.points ?? 0), 0)
  const path = [info.subject, ...(info.category?.split('>').map((s) => s.trim()).filter(Boolean) ?? [])]
  const tags = [info.department, info.grade && `${info.grade}학년`, ...(info.tags ?? [])].filter(Boolean)
  const authorClass = [author?.department, author?.grade && author?.classNo && `${author.grade}-${author.classNo}`]
    .filter(Boolean).join(' ')

  const share = async () => {
    const text = `${info.title} (공유 코드: ${info.shareCode})`
    try {
      await navigator.clipboard.writeText(text)
      setToast('공유 코드를 복사했어요')
    } catch {
      setToast(`공유 코드: ${info.shareCode}`)
    }
  }

  const edit = () => {
    const draft = draftFromSet(data, { keepIds: true })
    saveDraft(draft)
    onNavigate('createInfo', { draft })
  }

  const remove = async () => {
    if (!window.confirm('이 문제집을 삭제할까요? 풀이 기록과 코멘트도 함께 지워져요.')) return
    try {
      await deleteSet(info.id)
      back()
    } catch (err) {
      setToast(describeError(err))
    }
  }

  return (
    <div className="screen setDetailPage">
      <SetDetailHeader subject={path.join(' › ')} title={info.title} thumb={mascotFor(info.subject, info.id)} onBack={back} />
      <div className="setDetailTags"><TagPills items={tags} /></div>
      {info.description && <p className="setDetailDesc">{info.description}</p>}

      <div className="setDetailCards">
        <StatCard title="문제 정보" items={[
          { label: '문항', value: info.questionCount },
          { label: '난이도', value: DIFFICULTY_LABEL[metrics.difficulty] ?? '-' },
          { label: '예상 시간', value: metrics.estimatedMinutes != null ? `${metrics.estimatedMinutes}분` : '-' },
        ]} />
        <StatCard title="풀이 데이터" items={[
          { label: '풀이 수', value: (metrics.solveCount ?? 0).toLocaleString() },
          { label: '평균 정답률', value: metrics.avgAccuracy != null ? `${metrics.avgAccuracy}%` : '-' },
          { label: '신뢰도', value: metrics.trustScore ?? '-' },
        ]} />
        <CompositionCard
          summary={`객관식 ${mcq} · 주관식 ${questions.length - mcq} · ${points}점`}
          rows={compositionRows(questions)}
          previewTitle="1번 미리보기"
          preview={questions[0]?.content}
        />
      </div>

      <OwnerRow
        name={info.ownerNickname ?? '알 수 없음'}
        sub={[authorClass, author && `출제 ${author.setCount}개`, `${shortDate(author?.updatedAt ?? info.createdAt)} 업데이트`]
          .filter(Boolean).join(' · ')}
      />

      <button type="button" className="setDetailComments"
        onClick={() => onNavigate('comments', { setId: info.id, from, fromParams: params.fromParams })}>
        <span>좋아요 {likeCount} · 코멘트 {commentCount}</span>
        <img src="/assets/setDetail/chevron.svg" alt="" width="18" height="18" />
      </button>

      {info.mine ? (
        <div className="setDetailOwnerActions">
          <button type="button" onClick={edit}>수정하기</button>
          <button type="button" className="isDanger" onClick={remove}>삭제하기</button>
        </div>
      ) : (
        <p className="setDetailLock">
          <img src="/assets/setDetail/lock.svg" alt="" width="16" height="16" />
          정답과 해설은 제출 후에 공개돼요
        </p>
      )}
      {toast && <p className="setDetailToast" role="status">{toast}</p>}

      <div className="screenSpacer" />
      <StartBar
        startLabel="풀이 시작하기"
        onStart={() => onNavigate('solve', { setId: info.id, from, fromParams: params.fromParams })}
        onShare={share}
      />
    </div>
  )
}

export default SetDetailPage
