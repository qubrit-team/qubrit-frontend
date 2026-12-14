import { fileKind } from '../utils/file'
import { shortDate } from '../utils/time'
import '../styles/components/MaterialRow.css'

function MaterialRow({ material, onOpen, onToggleFavorite }) {
  return (
    <li className="materialRow">
      <button type="button" className="materialRowMain" onClick={onOpen}>
        <span className="materialRowKind">{fileKind(material)}</span>
        <span className="materialRowText">
          <strong>{material.title}</strong>
          <small>{material.uploaderNickname} · {shortDate(material.createdAt)} · 연결 문제 {material.setCount}</small>
        </span>
      </button>
      {onToggleFavorite && (
        <button type="button" className="materialStar" aria-pressed={material.favorite}
          aria-label={material.favorite ? '즐겨찾기 해제' : '즐겨찾기'} onClick={onToggleFavorite}>
          {material.favorite ? '★' : '☆'}
        </button>
      )}
    </li>
  )
}

export default MaterialRow
