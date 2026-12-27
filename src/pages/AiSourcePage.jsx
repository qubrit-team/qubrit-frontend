// AI 보조: 자료를 고르면 초안을 만들고, 편집 화면에서 확인한 뒤 공개한다
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import DifficultyPicker from '../components/DifficultyPicker'
import Stepper from '../components/Stepper'
import { fetchSubjects } from '../api/subjects'
import { generateFromMaterial, generateFromTopic, uploadMaterial } from '../api/materials'
import { describeError } from '../api/http'
import { draftFromSet, saveDraft } from '../utils/draft'
import '../styles/DarkForm.css'
import '../styles/CreateFlow.css'

const FILE_TYPES = [
  ['+ PDF', '.pdf'],
  ['+ 이미지', '.png,.jpg,.jpeg'],
  ['+ 텍스트', '.txt,.md,.doc,.docx'],
]

function AiSourcePage({ onNavigate, params }) {
  const [material, setMaterial] = useState(params.material ?? null)
  const [subjects, setSubjects] = useState([])
  const [subject, setSubject] = useState(params.material?.subject ?? '')
  const [topic, setTopic] = useState('')
  const [pageFrom, setPageFrom] = useState('')
  const [pageTo, setPageTo] = useState('')
  const [count, setCount] = useState(10)
  const [mcq, setMcq] = useState(7)
  const [difficulty, setDifficulty] = useState('MEDIUM')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchSubjects().then(setSubjects).catch((err) => setError(describeError(err)))
  }, [])

  const isPdf = material?.contentType === 'application/pdf'
  const mcqCount = Math.min(mcq, count)
  const ready = subject && (material || topic.trim())

  const upload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (!subject) {
      setError('과목을 먼저 골라 주세요.')
      return
    }
    setBusy('upload')
    setError('')
    try {
      setMaterial(await uploadMaterial({ file, subject, title: file.name.replace(/\.[^.]+$/, '').slice(0, 100) }))
    } catch (err) {
      setError(describeError(err))
    }
    setBusy('')
  }

  const generate = async () => {
    setBusy('generate')
    setError('')
    const options = { difficulty, mcqCount, shortCount: count - mcqCount }
    try {
      const detail = material
        ? await generateFromMaterial(material.id, {
            ...options,
            ...(isPdf && pageFrom ? { pageFrom: Number(pageFrom) } : {}),
            ...(isPdf && pageTo ? { pageTo: Number(pageTo) } : {}),
          })
        : await generateFromTopic({ ...options, subject, topic: topic.trim() })
      const draft = { ...draftFromSet(detail, { keepIds: true }), difficulty }
      saveDraft(draft)
      onNavigate('questionEditor', { draft })
    } catch (err) {
      setError(describeError(err))
      setBusy('')
    }
  }

  return (
    <div className="screen formScreen">
      <StepHeader onClose={() => onNavigate('create')}><span className="aiBadge">AI 보조</span></StepHeader>
      <h1 className="formTitle">{'어떤 자료로\n문제를 만들까요?'}</h1>

      {material ? (
        <div className="sourceCard">
          <img src="/assets/illust/folder.png" alt="" width="46" height="46" />
          <span>
            <strong>{material.fileName}</strong>
            <small>{material.subject} · 자료실에서 가져옴</small>
          </span>
          <button type="button" aria-label="자료 빼기" onClick={() => setMaterial(null)}>×</button>
        </div>
      ) : (
        <button type="button" className="sourceEmpty" onClick={() => onNavigate('materials', { picking: true })}>
          자료실에서 고르기 · 파일을 올리거나 주제만 적어도 돼요
        </button>
      )}
      <div className="sourceTypes">
        {FILE_TYPES.map(([label, accept]) => (
          <label key={label}>
            {label}
            <input type="file" accept={accept} onChange={upload} disabled={!!busy} />
          </label>
        ))}
      </div>
      {busy === 'upload' && <p className="formSub">자료를 올리는 중…</p>}

      <div className="fieldPair">
        <label>
          <span className="formLabel">과목</span>
          <select className="darkInput" value={subject} disabled={!!material} onChange={(e) => setSubject(e.target.value)}>
            <option value="">선택</option>
            {subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {material ? (
          <div>
            <span className="formLabel">생성 범위 (쪽)</span>
            <div className="pageRange">
              <input className="darkInput" type="number" min="1" placeholder="처음" aria-label="시작 쪽"
                disabled={!isPdf} value={pageFrom} onChange={(e) => setPageFrom(e.target.value)} />
              ~
              <input className="darkInput" type="number" min="1" placeholder="끝" aria-label="끝 쪽"
                disabled={!isPdf} value={pageTo} onChange={(e) => setPageTo(e.target.value)} />
            </div>
          </div>
        ) : (
          <label>
            <span className="formLabel">단원 · 주제</span>
            <input className="darkInput" maxLength={200} value={topic} placeholder="3단원 리스트"
              onChange={(e) => setTopic(e.target.value)} />
          </label>
        )}
      </div>

      <div className="countRow">
        <span className="formLabel">문제 개수</span>
        <Stepper value={count} min={5} max={20} onChange={setCount} label="문제 개수" />
      </div>

      <p className="formLabel">난이도</p>
      <DifficultyPicker value={difficulty} onChange={setDifficulty} />

      <p className="formLabel">객관식 · 주관식 비율</p>
      <div className="ratioLabels">
        <span>객관식 <strong>{mcqCount}개</strong></span>
        <span>주관식 <strong>{count - mcqCount}개</strong></span>
      </div>
      <input className="ratioSlider" type="range" min="0" max={count} value={mcqCount}
        style={{ '--fill': `${count ? (mcqCount / count) * 100 : 0}%` }}
        aria-label="객관식 개수" onChange={(e) => setMcq(Number(e.target.value))} />

      <div className="formFooter">
        {error && <p className="formError" role="alert">{error}</p>}
        <p className="formNote">생성된 문제는 바로 공개되지 않아요.</p>
        <button type="button" className="primaryBtn" disabled={!ready || !!busy} onClick={generate}>
          {busy === 'generate' ? '문제를 만드는 중… (수십 초)' : `✦ 문제 ${count}개 생성하기`}
        </button>
      </div>
    </div>
  )
}

export default AiSourcePage
