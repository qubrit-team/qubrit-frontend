// 파일 종류 표시 (PDF / IMG / DOC / TXT)
export function fileKind(material) {
  const ext = material.fileName.split('.').pop().toLowerCase()
  if (['png', 'jpg', 'jpeg'].includes(ext)) return 'IMG'
  if (['doc', 'docx'].includes(ext)) return 'DOC'
  if (['txt', 'md'].includes(ext)) return 'TXT'
  return 'PDF'
}
