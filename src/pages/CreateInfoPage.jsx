// 직접 만들기 1/3: 문제집 기본 정보
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import DifficultyPicker from '../components/DifficultyPicker'
import RadioOption from '../components/RadioOption'
import { fetchSubjects } from '../api/subjects'
import { fetchProfile } from '../api/me'
import { describeError } from '../api/http'
import { loadDraft, newDraft, saveDraft, isBlank } from '../utils/draft'
import { shortSubject } from '../utils/subject'
import '../styles/DarkForm.css'
import '../styles/CreateFlow.css'

const TITLE_MAX = 40

function hasContent(draft) {
  return draft && (draft.title.trim() || draft.questions.some((q) => !isBlank(q)))
}

function CreateInfoPage({ onNavigate, params }) {
  const [draft, setDraft] = useState(() => params.draft ?? newDraft())
  const [saved, setSaved] = useState(() => {
    const previous = params.draft ? null : loadDraft()
    return hasContent(previous) ? previous : null
  })
  const [subjects, setSubjects] = useState([])
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSubjects().then(setSubjects).catch((err) => setError(describeError(err)))
    fetchProfile().then(setProfile).catch(() => {})
  }, [])

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const classLabel = profile?.grade && profile?.classNo ? `${profile.grade}학년 ${profile.classNo}반` : null
  const ready = draft.subject && draft.title.trim()

  const next = () => {
    saveDraft(draft)
    onNavigate('questionEditor', { draft })
  }

  return (
    <div className="screen formScreen">
      <StepHeader onClose={() => onNavigate(draft.setId ? 'my' : 'create')}><strong>1</strong> / 3</StepHeader>
      <h1 className="formTitle">{'어떤 문제집을\n만들어 볼까요?'}</h1>

      {saved && (
        <div className="formBanner">
          <span>작성 중이던 ‘{saved.title || '제목 없는 문제집'}’이 있어요.</span>
          <button type="button" onClick={() => { setDraft(saved); setSaved(null) }}>이어서 작성</button>
        </div>
      )}

      <p className="formLabel">과목</p>
      <div className="darkGrid3">
        {subjects.map((s) => (
          <button key={s} type="button" aria-pressed={draft.subject === s}
            className={`darkTile ${draft.subject === s ? 'isOn' : ''}`} onClick={() => set({ subject: s })}>
            {shortSubject(s)}
          </button>
        ))}
      </div>

      <label className="formLabel" htmlFor="setTitle">제목</label>
      <input id="setTitle" className="darkInput" value={draft.title} maxLength={TITLE_MAX}
        placeholder="자료구조 모의고사 24제" onChange={(e) => set({ title: e.target.value })} />
      <span className="formCount">{draft.title.length} / {TITLE_MAX}</span>

      <label className="formLabel" htmlFor="setDesc">소개 <small>· 선택</small></label>
      <textarea id="setDesc" className="darkInput" rows="3" maxLength={500} value={draft.description}
        placeholder="어떤 범위를, 누구를 위해 만들었는지 알려주세요" onChange={(e) => set({ description: e.target.value })} />

      <label className="formLabel" htmlFor="setCategory">단원 <small>· 선택</small></label>
      <input id="setCategory" className="darkInput" maxLength={100} value={draft.category}
        placeholder="자료형 > 리스트" onChange={(e) => set({ category: e.target.value })} />

      <label className="formLabel" htmlFor="setTags">태그 <small>· 선택, 최대 5개</small></label>
      <input id="setTags" className="darkInput" value={draft.tags}
        placeholder="#기말대비 #2학년" onChange={(e) => set({ tags: e.target.value })} />

      <p className="formLabel">난이도</p>
      <DifficultyPicker value={draft.difficulty} onChange={(difficulty) => set({ difficulty })} />

      <p className="formLabel">공개 범위</p>
      <div className="visibilityList">
        <RadioOption name="visibility" title="전체 공개" desc="탐색과 추천에 노출돼요"
          checked={draft.visibility === 'PUBLIC'} onChange={() => set({ visibility: 'PUBLIC' })} />
        <div className="visibilityRow">
          <RadioOption name="visibility" title="우리 학급에만" desc="선택한 학급 멤버만 보고 풀 수 있어요"
            checked={draft.visibility === 'CLASS'} onChange={() => set({ visibility: 'CLASS' })} />
          {classLabel && <span className="classBadge">{classLabel}</span>}
        </div>
        <RadioOption name="visibility" title="링크로만 공유" desc="링크를 받은 사람만 풀 수 있어요"
          checked={draft.visibility === 'LINK'} onChange={() => set({ visibility: 'LINK' })} />
      </div>

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        <button type="button" className="primaryBtn" disabled={!ready} onClick={next}>문항 작성하기</button>
      </div>
    </div>
  )
}

export default CreateInfoPage
