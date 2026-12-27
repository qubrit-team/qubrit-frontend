import { useEffect, useState } from 'react'
import { fetchDepartments } from '../api/schools'
import { departmentIcon } from '../utils/department'
import '../styles/components/DepartmentPicker.css'

function DepartmentPicker({ school, value, onChange }) {
  const [list, setList] = useState(null)
  const [typed, setTyped] = useState(value)

  useEffect(() => {
    let ignore = false
    fetchDepartments(school)
      .then((res) => !ignore && setList(res))
      .catch(() => !ignore && setList([]))
    return () => { ignore = true }
  }, [school])

  const pick = (name) => {
    setTyped('')
    onChange(name)
  }

  return (
    <div className="departmentPicker">
      {list === null && <p className="departmentNotice">학과를 불러오는 중이에요…</p>}
      {list?.length === 0 && <p className="departmentNotice">학과 정보를 찾지 못했어요. 직접 입력해 주세요</p>}
      {list?.length > 0 && (
        <div className="departmentGrid">
          {list.map((name) => (
            <button key={name} type="button" aria-pressed={value === name}
              className={`darkTile departmentTile ${value === name ? 'isOn' : ''}`} onClick={() => pick(name)}>
              <img src={departmentIcon(name)} alt="" width="48" height="48" />
              {name}
            </button>
          ))}
        </div>
      )}
      {list !== null && (
        <input className="darkInput" aria-label="학과 직접 입력" maxLength={40} value={typed}
          placeholder={list.length > 0 ? '목록에 없으면 직접 입력' : '예) 뉴미디어소프트웨어과'}
          onChange={(e) => { setTyped(e.target.value); onChange(e.target.value.trim()) }} />
      )}
    </div>
  )
}

export default DepartmentPicker
