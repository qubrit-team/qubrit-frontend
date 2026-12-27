// 자료 상세: 미리보기, 자료 보기, AI로 출제, 연결된 문제 세트
import { useEffect, useState } from 'react'
import BackButton from '../components/BackButton'
import RoomSetRow from '../components/RoomSetRow'
import {
  deleteMaterial, downloadMaterial, fetchMaterial, fetchMaterialSets, setFavorite,
} from '../api/materials'
import { describeError } from '../api/http'
import { fileKind } from '../utils/file'
import { shortDate } from '../utils/time'
import '../styles/DarkForm.css'
import '../styles/MaterialPage.css'

function MaterialDetailPage({ onNavigate, params }) {
  const { id, back } = params
  const [material, setMaterial] = useState(null)
  const [sets, setSets] = useState([])
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false
    let objectUrl = ''
    Promise.all([fetchMaterial(id), fetchMaterialSets(id)])
      .then(([m, s]) => {
        if (ignore) return
        setMaterial(m)
        setSets(s)
      })
      .catch((err) => !ignore && setError(describeError(err)))
    downloadMaterial(id)
      .then((blob) => {
        if (ignore) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch(() => !ignore && setError('파일을 불러오지 못했어요.'))
    return () => {
      ignore = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [id])

  const goBack = () => onNavigate('materials', back)

  const run = async (action) => {
    setError('')
    try {
      await action()
    } catch (err) {
      setError(describeError(err))
    }
  }
  const toggle = () => run(async () => {
    await setFavorite(id, !material.favorite)
    setMaterial({ ...material, favorite: !material.favorite })
  })
  const remove = () => window.confirm('이 자료를 삭제할까요?') && run(async () => {
    await deleteMaterial(id)
    goBack()
  })

  const kind = material && fileKind(material)
  const viewable = kind === 'IMG' || kind === 'PDF' || kind === 'TXT'

  return (
    <div className="screen formScreen materialPage">
      <div className="materialTop">
        <BackButton src="/assets/backBtnWhite.svg" onClick={goBack} />
        {material && (
          <div className="materialTopActions">
            <button type="button" aria-pressed={material.favorite} aria-label="즐겨찾기" onClick={toggle}>
              {material.favorite ? '★' : '☆'}
            </button>
            {material.mine && <button type="button" onClick={remove}>삭제</button>}
          </div>
        )}
      </div>
      {error && <p className="formError" role="alert">{error}</p>}
      {material && (
        <>
          <div className="materialPreview">
            {url && kind === 'IMG' && <img src={url} alt={material.title} />}
            {url && (kind === 'PDF' || kind === 'TXT') && <iframe src={url} title={material.title} />}
            {(!url || kind === 'DOC') && <span>{kind}</span>}
          </div>
          <p className="materialMeta">{kind} · {material.subject}</p>
          <h1 className="materialName">{material.title}</h1>
          {material.description && <p className="materialDesc">{material.description}</p>}
          <p className="materialMeta">{material.uploaderNickname} · {shortDate(material.createdAt)} 등록</p>

          <div className="materialActions">
            {url ? (
              <a className="secondaryBtn" href={url}
                {...(viewable ? { target: '_blank', rel: 'noreferrer' } : { download: material.fileName })}>자료 보기</a>
            ) : <span className="secondaryBtn isWaiting">불러오는 중…</span>}
            <button type="button" className="secondaryBtn" onClick={() => onNavigate('createAi', { material })}>✦ AI로 출제</button>
          </div>

          <h2 className="materialLinked">연결된 문제 세트 <b>{sets.length}</b></h2>
          {sets.length === 0 && <p className="materialEmpty">아직 이 자료로 만든 문제가 없어요</p>}
          <ul className="materialList">
            {sets.map((s) => {
              const origin = { from: 'materialDetail', fromParams: params }
              return (
                <RoomSetRow key={s.id}
                  item={{ ready: s.status === 'PUBLISHED', answeredCount: null, done: false, dday: null }}
                  title={s.title}
                  sub={`${s.ownerNickname} · ${s.questionCount}문항 · ${s.metrics?.estimatedMinutes ?? s.questionCount}분`}
                  onOpen={() => onNavigate('setDetail', { setId: s.id, ...origin })}
                  onSolve={() => onNavigate('solve', { setId: s.id, ...origin })} />
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

export default MaterialDetailPage
