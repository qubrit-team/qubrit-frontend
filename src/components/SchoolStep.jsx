import { useEffect, useState } from 'react'
import SearchBar from './SearchBar'
import { requestSchool, searchSchools } from '../api/schools'
import { describeError } from '../api/http'

const SEARCH_DELAY = 250

// 온보딩 1/3: 학교 검색, 없으면 등록 요청
function SchoolStep({ value, onChange }) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    const text = query.trim()
    if (!text) return undefined
    let ignore = false
    const t = setTimeout(() => {
      searchSchools(text).then((list) => !ignore && setResults(list)).catch(() => !ignore && setResults([]))
    }, SEARCH_DELAY)
    return () => {
      ignore = true
      clearTimeout(t)
    }
  }, [query])

  const ask = async () => {
    const name = query.trim()
    if (!name) {
      setMessage('학교 이름을 먼저 입력해 주세요')
      return
    }
    try {
      await requestSchool(name)
      onChange(name)
      setMessage(`‘${name}’ 등록을 요청했어요. 우선 이 이름으로 진행할게요`)
    } catch (err) {
      setMessage(describeError(err))
    }
  }

  return (
    <>
      <h1 className="formTitle">{'어느 학교에\n다니고 있나요?'}</h1>
      <p className="formSub">학교에 맞는 문제와 자료를 보여드릴게요</p>
      <div className="onboardSearch">
        <SearchBar value={query} onChange={(v) => { setQuery(v); onChange(''); setMessage('') }} placeholder="학교 이름 검색" />
      </div>
      <ul className="onboardSchools">
        {(query.trim() ? results : []).map((s) => (
          <li key={s.id}>
            <button type="button" aria-pressed={value === s.name} onClick={() => onChange(s.name)}>
              <img src="/assets/illust/school.png" alt="" width="40" height="40" />
              <span>
                <strong>{s.name}</strong>
                <small>{[s.type, s.region].filter(Boolean).join(' · ')}</small>
              </span>
              <i aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <p className="onboardAsk">
        찾는 학교가 없나요? <button type="button" onClick={ask}>학교 등록 요청</button>
      </p>
      {message && <p className="formSub" role="status">{message}</p>}
    </>
  )
}

export default SchoolStep
