// 내가 만든 세트를 복사해 새 문제집으로 만든다
import { useEffect, useState } from 'react'
import StepHeader from '../components/StepHeader'
import { fetchMySets, fetchSet } from '../api/sets'
import { describeError } from '../api/http'
import { draftFromSet } from '../utils/draft'
import '../styles/DarkForm.css'
import '../styles/CreateFlow.css'

function CloneSetPage({ onNavigate }) {
  const [sets, setSets] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchMySets({ size: 50 }).then((res) => setSets(res.items)).catch((err) => setError(describeError(err)))
  }, [])

  const clone = async (id) => {
    try {
      const draft = draftFromSet(await fetchSet(id), { keepIds: false })
      onNavigate('createInfo', { draft })
    } catch (err) {
      setError(describeError(err))
    }
  }

  return (
    <div className="screen formScreen">
      <StepHeader back onClose={() => onNavigate('create')} />
      <h1 className="formTitle">{'어떤 문제집을\n복제할까요?'}</h1>
      {error && <p className="formError" role="alert">{error}</p>}
      {sets?.length === 0 && <p className="formSub">아직 만든 문제집이 없어요.</p>}
      <ol className="reviewList">
        {sets?.map((s) => (
          <li key={s.id}>
            <button type="button" className="reviewItem" onClick={() => clone(s.id)}>
              <span className="reviewText">
                <strong>{s.title}</strong>
                <small>{s.subject} · {s.questionCount}문항</small>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default CloneSetPage
