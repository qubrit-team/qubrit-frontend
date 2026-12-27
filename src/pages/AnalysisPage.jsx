// 학습 분석 (마이 > 학습 분석): 과목별 정답률과 약한 부분
import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import ProgressBar from '../components/ProgressBar'
import { fetchAnalysis } from '../api/study'
import { describeError } from '../api/http'
import '../styles/DarkForm.css'
import '../styles/AnalysisPage.css'

function AnalysisPage({ onNavigate }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAnalysis().then(setData).catch((err) => setError(describeError(err)))
  }, [])

  return (
    <div className="screen formScreen analysisPage">
      <BackButton src="/assets/backBtnWhite.svg" onClick={() => onNavigate('my')} />
      <h1 className="formTitle">학습 분석</h1>
      {error && <p className="formError" role="alert">{error}</p>}
      {data && (
        <>
          <p className="formSub">연속 학습 {data.streak}일</p>
          {data.summary && <p className="analysisSummary">{data.summary}</p>}
          <p className="formLabel">과목별 정답률</p>
          {data.subjects.length === 0 && <p className="formSub">문제를 풀면 분석이 쌓여요</p>}
          <ul className="analysisList">
            {data.subjects.map((s) => (
              <li key={s.subject}>
                <p><strong>{s.subject}</strong><span>{s.accuracyPercent}% · {s.right}/{s.right + s.wrong}</span></p>
                <ProgressBar value={s.right} max={s.right + s.wrong || 1} />
              </li>
            ))}
          </ul>
          {data.weaknesses?.length > 0 && (
            <>
              <p className="formLabel">자주 틀리는 부분</p>
              <ul className="analysisWeak">{data.weaknesses.map((t) => <li key={t}>{t}</li>)}</ul>
            </>
          )}
          {data.advice && <p className="analysisSummary">{data.advice}</p>}
        </>
      )}
    </div>
  )
}

export default AnalysisPage
