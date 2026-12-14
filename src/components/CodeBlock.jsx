import '../styles/components/CodeBlock.css'

// 지문/코드. 여러 줄이면 줄 번호를 붙인다
function CodeBlock({ text }) {
  const lines = text.replace(/\s+$/, '').split('\n')
  if (lines.length < 2) return <div className="codeBlock codeBlockPlain">{text}</div>
  return (
    <ol className="codeBlock">
      {lines.map((line, i) => <li key={i}><code>{line || ' '}</code></li>)}
    </ol>
  )
}

export default CodeBlock
