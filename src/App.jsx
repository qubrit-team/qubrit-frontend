import { useCallback, useState } from "react";
import SplashPage from "./pages/SplashPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import HomePage from "./pages/HomePage";
import ClassroomPage from "./pages/ClassroomPage";
import CreateClassroomPage from "./pages/CreateClassroomPage";
import SearchPage from "./pages/SearchPage";
import CreatePage from "./pages/CreatePage";
import MyPage from "./pages/MyPage";
import WrongNotePage from "./pages/WrongNotePage";
import SetDetailPage from "./pages/SetDetailPage";
import SolvePage from "./pages/SolvePage";
import CreateInfoPage from "./pages/CreateInfoPage";
import QuestionEditorPage from "./pages/QuestionEditorPage";
import CreateReviewPage from "./pages/CreateReviewPage";
import AiSourcePage from "./pages/AiSourcePage";
import CloneSetPage from "./pages/CloneSetPage";
import CommentsPage from "./pages/CommentsPage";
import ReportPage from "./pages/ReportPage";
import JoinClassroomPage from "./pages/JoinClassroomPage";
import ClassInvitePage from "./pages/ClassInvitePage";
import ClassRoomDetailPage from "./pages/ClassRoomDetailPage";
import ClassUploadPage from "./pages/ClassUploadPage";
import MaterialListPage from "./pages/MaterialListPage";
import MaterialUploadPage from "./pages/MaterialUploadPage";
import MaterialDetailPage from "./pages/MaterialDetailPage";
import OnboardingPage from "./pages/OnboardingPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SchedulePage from "./pages/SchedulePage";
import AnalysisPage from "./pages/AnalysisPage";
import InterviewPage from "./pages/InterviewPage";
import InterviewRunPage from "./pages/InterviewRunPage";
import InterviewResultPage from "./pages/InterviewResultPage";
import InterviewHistoryPage from "./pages/InterviewHistoryPage";

const PAGES = {
  splash: SplashPage,
  login: LoginPage,
  signup: SignupPage,
  forgot: ForgotPasswordPage,
  home: HomePage,
  classroom: ClassroomPage,
  createClassroom: CreateClassroomPage,
  search: SearchPage,
  create: CreatePage,
  my: MyPage,
  wrongNotes: WrongNotePage,
  setDetail: SetDetailPage,
  solve: SolvePage,
  createInfo: CreateInfoPage,
  questionEditor: QuestionEditorPage,
  createReview: CreateReviewPage,
  createAi: AiSourcePage,
  cloneSet: CloneSetPage,
  comments: CommentsPage,
  report: ReportPage,
  joinClassroom: JoinClassroomPage,
  classInvite: ClassInvitePage,
  classRoom: ClassRoomDetailPage,
  classUpload: ClassUploadPage,
  materials: MaterialListPage,
  materialUpload: MaterialUploadPage,
  materialDetail: MaterialDetailPage,
  onboarding: OnboardingPage,
  resetPassword: ResetPasswordPage,
  schedule: SchedulePage,
  analysis: AnalysisPage,
  interview: InterviewPage,
  interviewRun: InterviewRunPage,
  interviewResult: InterviewResultPage,
  interviewHistory: InterviewHistoryPage,
};

function App() {
  const [route, setRoute] = useState(() => ({
    page: "splash",
    params: {},
  }));
  const navigate = useCallback(
    (page, params = {}) => setRoute({ page, params }),
    [],
  );
  const Page = PAGES[route.page];
  return <Page onNavigate={navigate} params={route.params} />;
}

export default App;
