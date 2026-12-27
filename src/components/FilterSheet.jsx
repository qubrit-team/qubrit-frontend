import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_FILTERS } from '../utils/filters'
import '../styles/components/FilterSheet.css'

const CLOSE_MS = 250
const DRAG_CLOSE_PX = 100 // 이만큼 이상 끌어내리면 닫는다

const DIFFICULTIES = [['EASY', '하'], ['MEDIUM', '중'], ['HARD', '상']]
const COUNT_DELAY_MS = 250

const toggle = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

// 하단에서 올라오는 검색 필터 시트. 적용 전까지는 draft로만 들고 있다가 "보기"를 눌러야 반영한다.
// countFor(draft): 그 조건으로 검색했을 때의 결과 수
function FilterSheet({ value, tags, countFor, onApply, onClose }) {
  const [draft, setDraft] = useState(value)
  const [count, setCount] = useState(null)
  const [closing, setClosing] = useState(false)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startY = useRef(0)
  const timer = useRef(null)

  // 내려가는 애니메이션이 끝난 뒤 after를 실행한다
  const dismiss = useCallback((after) => {
    if (timer.current) return
    setClosing(true)
    timer.current = setTimeout(after, CLOSE_MS)
  }, [])
  const close = useCallback(() => dismiss(onClose), [dismiss, onClose])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    let ignore = false
    const t = setTimeout(() => {
      countFor(draft).then((n) => !ignore && setCount(n)).catch(() => !ignore && setCount(null))
    }, COUNT_DELAY_MS)
    return () => {
      ignore = true
      clearTimeout(t)
    }
  }, [draft, countFor])

  // 핸들/헤더를 잡고 끌어내리기
  const onDragStart = (e) => {
    if (closing || e.target.closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    startY.current = e.clientY
    setDragging(true)
  }
  const onDragMove = (e) => {
    if (dragging) setDragY(Math.max(0, e.clientY - startY.current))
  }
  const onDragEnd = () => {
    if (!dragging) return
    setDragging(false)
    if (dragY > DRAG_CLOSE_PX) close()
    else setDragY(0)
  }

  const update = (patch) => setDraft((d) => ({ ...d, ...patch }))

  return (
    <div className="filterSheetRoot">
      <div className={`filterSheetBackdrop ${closing ? 'isClosing' : ''}`} onClick={close} />
      <div
        className={`filterSheet ${dragging ? 'isDragging' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="필터"
        style={{ transform: closing ? 'translateY(100%)' : `translateY(${dragY}px)` }}
      >
        <div
          className="filterSheetGrab"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
        <div className="filterSheetHandle" />
        <header className="filterSheetHeader">
          <h2>필터</h2>
          <button type="button" aria-label="닫기" onClick={close}>
            <img src="/assets/search/close.svg" alt="" width="13" height="13" />
          </button>
        </header>
        </div>

        <fieldset className="filterGroup">
          <legend>난이도</legend>
          <div className="filterDifficulty">
            {DIFFICULTIES.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={draft.difficulty.includes(key)}
                className={`filterPill ${draft.difficulty.includes(key) ? 'isOn' : ''}`}
                onClick={() => update({ difficulty: toggle(draft.difficulty, key) })}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="filterGroup">
          <label htmlFor="filterTrust" className="filterGroupTitle">최소 신뢰도</label>
          <div className="filterTrustRow">
            <span>이 점수 이상만 보여줘요</span>
            <b>{draft.minTrust}+</b>
          </div>
          <input
            id="filterTrust"
            className="filterRange"
            type="range"
            min="0"
            max="100"
            value={draft.minTrust}
            style={{ '--fill': `${draft.minTrust}%` }}
            onChange={(e) => update({ minTrust: Number(e.target.value) })}
          />
        </div>

        <fieldset className="filterGroup">
          <legend>태그</legend>
          <div className="filterTags">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={draft.tag.includes(t)}
                className={`filterTag ${draft.tag.includes(t) ? 'isOn' : ''}`}
                onClick={() => update({ tag: toggle(draft.tag, t) })}
              >
                #{t}
              </button>
            ))}
            {tags.length === 0 && <p className="filterEmpty">아직 등록된 태그가 없어요</p>}
          </div>
        </fieldset>

        <div className="filterSwitchRow">
          <span>내가 푼 문제 제외</span>
          <button
            type="button"
            role="switch"
            aria-checked={draft.excludeSolved}
            aria-label="내가 푼 문제 제외"
            className="filterSwitch"
            onClick={() => update({ excludeSolved: !draft.excludeSolved })}
          />
        </div>

        <footer className="filterSheetFooter">
          <button type="button" className="filterReset" onClick={() => setDraft(DEFAULT_FILTERS)}>초기화</button>
          <button type="button" className="filterApply" onClick={() => dismiss(() => onApply(draft))}>{count == null ? '결과' : `${count}개`} 보기</button>
        </footer>
      </div>
    </div>
  )
}

export default FilterSheet
