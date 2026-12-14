// 홈 화면 (시험 D-day, 이어 풀기, 바로가기, 시험 일정·공지, 친구들이 많이 푼 문제)
import { useEffect, useState } from 'react'
import { takeInvite } from '../utils/invite'
import MainLayout from '../components/MainLayout'
import ProgressBar from '../components/ProgressBar'
import QubritLogo from '../components/QubritLogo'
import { fetchMe, logout } from '../api/auth'
import { fetchMyAttempts } from '../api/attempts'
import { fetchClassmatePopular, fetchRecommendations } from '../api/recommendations'
import { searchSets } from '../api/sets'
import { fetchNotices, fetchSchedules } from '../api/schedules'
import ScheduleRow from '../components/ScheduleRow'
import NoticeRow from '../components/NoticeRow'
import { timeAgo } from '../utils/time'
import { mascotFor } from '../utils/mascot'
import '../styles/HomePage.css'

function HomePage({ onNavigate }) {
  const [user, setUser] = useState(null)
  const [resume, setResume] = useState(null) // 풀던 풀이
  const [recommend, setRecommend] = useState(null) // 풀던 게 없을 때 추천 { set, reason }
  const [popular, setPopular] = useState([])
  const [schedules, setSchedules] = useState([])
  const [notices, setNotices] = useState([])
  const [tutorNotice, setTutorNotice] = useState(false)
  // 초대 링크로 들어온 경우 참여 화면으로 보낸다
  useEffect(() => {
    const code = takeInvite()
    if (code) onNavigate('joinClassroom', { code, via: 'LINK' })
  }, [onNavigate])


  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => { logout(); onNavigate('login') })
  }, [onNavigate])

  useEffect(() => {
    fetchSchedules().then(setSchedules).catch(() => {})
    fetchNotices().then(setNotices).catch(() => {})
  }, [])

  // 풀던 풀이가 있으면 이어 풀기, 없으면 추천 세트를 보여준다
  useEffect(() => {
    let ignore = false
    fetchMyAttempts({ status: 'IN_PROGRESS', size: 1 })
      .then((list) => {
        if (ignore) return null
        if (list.length > 0) return setResume(list[0])
        return fetchRecommendations({ size: 1 }).then((r) => !ignore && setRecommend(r[0] ?? null))
      })
      .catch(() => {}) // 카드만 비워 둔다
    // 같은 학급 친구들이 푼 문제를 우선하고, 없으면 전체 인기 문제로 채운다
    fetchClassmatePopular({ size: 2 })
      .then((list) => {
        if (ignore) return null
        if (list.length > 0) return setPopular(list.map((r) => ({ ...r.set, friends: r.classmateCount })))
        return searchSets({ sort: 'popular', size: 2 }).then((res) => !ignore && setPopular(res.items ?? []))
      })
      .catch(() => {})
    return () => { ignore = true }
  }, [])

  // 세트를 풀기 전에는 항상 세트 상세를 먼저 보여준다
  const openSet = (setId) => onNavigate('setDetail', { setId, from: 'home' })

  if (!user) return null
  const next = schedules[0]
  return (
    <MainLayout active="home" onNavigate={onNavigate} topBar={false} className="homeScreen">
      <div className="homePage">
        <header className="homeHeader">
          <div className="homeTopRow">
            <QubritLogo />
            <button type="button" className="homeBell" aria-label="일정·공지 보기" onClick={() => onNavigate('schedule')}>
              <img src="/assets/home/bell.svg" alt="" width="24" height="24" />
              {notices.length > 0 && <span className="homeBellDot" />}
            </button>
          </div>
          <h1 className="homeTitle">
            {user.nickname}님, {!next ? <>오늘도<br />함께 풀어 봐요</>
              : next.dday === 0 ? <>오늘은<br />{next.title} 날이에요</>
              : <>{next.title}까지<br />{next.dday}일 남았어요</>}
          </h1>
        </header>

        {(resume || recommend) && (
          <section className="resumeCard">
            <div className="resumeHead">
              <b>{resume ? '이어 풀기' : '추천 문제'}</b>
              <span>{resume ? timeAgo(resume.startedAt) : recommend.reason}</span>
            </div>
            <div className="resumeRow">
              <img className="resumeThumb" src={mascotFor(resume ? resume.subject : recommend.set.subject, resume ? resume.setId : recommend.set.id)} alt="" />
              <div className="resumeText">
                <p className="resumeName">{resume ? resume.setTitle : recommend.set.title}</p>
                <p className="resumeMeta">
                  {resume ? `${resume.answeredCount}문제까지 학습` : `${recommend.set.subject} · ${recommend.set.questionCount}문항`}
                </p>
              </div>
              <button type="button" className="resumeBtn" onClick={() => openSet(resume ? resume.setId : recommend.set.id)}>
                {resume ? '계속' : '시작'}
              </button>
            </div>
            {resume && <ProgressBar value={resume.answeredCount} max={resume.total} />}
          </section>
        )}

        <div className="actionGrid">
          <button type="button" className="actionCard" onClick={() => onNavigate('search')}>
            <span className="actionTitle">문제 풀기</span>
            <span className="actionDesc">전공·학교 기출 탐색</span>
            <span className="actionImg actionImgSolve" aria-hidden>
              <img src="/assets/home/mascot-solve.png" alt="" />
            </span>
          </button>
          <button type="button" className="actionCard" onClick={() => onNavigate('create')}>
            <span className="actionTitle">문제 만들기</span>
            <span className="actionDesc">직접 · AI로 · 자료로</span>
            <span className="actionImg actionImgCreate" aria-hidden>
              <img src="/assets/home/mascot-create.png" alt="" />
            </span>
          </button>
        </div>

        <div className="quickGrid">
          <button type="button" className="quickLink" onClick={() => onNavigate('interview')}>
            <img src="/assets/illust/ai-mic.png" alt="" width="38" height="38" />AI 면접 연습
          </button>
          <button type="button" className="quickLink" onClick={() => setTutorNotice(true)}>
            <img src="/assets/illust/ai-spark.png" alt="" width="38" height="38" />과외쌤 AI
          </button>
        </div>

        {tutorNotice && <p className="homeHint" role="status">과외쌤 AI는 아직 준비 중이에요</p>}

        <section className="homeSection">
          <div className="sectionHead">
            <h2 className="sectionTitle">시험 일정 · 공지</h2>
            <button type="button" className="sectionMore" onClick={() => onNavigate('schedule')}>관리</button>
          </div>
          <div className="feedList">
            {schedules.slice(0, 2).map((sc) => <ScheduleRow key={sc.id} schedule={sc} />)}
            {notices.slice(0, 1).map((n) => (
              <NoticeRow key={n.createdAt} notice={n} onClick={() => onNavigate('classRoom', { id: n.classroomId })} />
            ))}
            {schedules.length === 0 && notices.length === 0 && (
              <p className="homeHint">시험 일정을 추가하면 D-day를 알려드려요</p>
            )}
          </div>
        </section>

        <section className="homeSection homeSectionLast">
          <div className="sectionHead">
            <h2 className="sectionTitle">친구들이 많이 푼 문제</h2>
            <button type="button" className="sectionMore" onClick={() => onNavigate('search')}>전체</button>
          </div>
          <div className="popularGrid">
            {popular.map((p) => (
              <button key={p.id} type="button" className="popularCard" onClick={() => openSet(p.id)}>
                <img className="popularThumb" src="/assets/illust/book.png" alt="" width="44" height="44" />
                <span className="popularTitle"><span>{p.title}</span></span>
                <span className="popularMeta">
                  {p.subject}
                  {p.friends != null
                    ? ` · 친구 ${p.friends}명 풀이`
                    : p.metrics?.solveCount != null && ` · 풀이 ${p.metrics.solveCount.toLocaleString()}`}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  )
}

export default HomePage
