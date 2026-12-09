export type UserRole = 'teacher' | 'student';

export type GroupRole = 'leader' | 'note_taker' | 'summarizer' | 'speaker';

export type ProposalStatus = 'pending' | 'approved' | 'merged' | 'rejected';

export type DataColumnType = 'string' | 'integer' | 'float' | 'date' | 'boolean';

export type PiiPolicy = 'show' | 'mask' | 'exclude';

export type ArgumentTag = 'evidence' | 'question' | 'rebuttal' | 'consensus';

export type VisibilityLevel = 'private_group' | 'class_only' | 'anonymized_public';

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  anonymousCode: string;
  avatarInitials: string;
  avatarColor: string;
}

export interface ClassRoom {
  id: string;
  teacherId: string;
  name: string;
  subject: string;
  classCode: string;
  academicYear: string;
  progressPercent: number;
  studentCount: number;
  enrolledStudentIds: string[];
}

export interface Theme {
  id: string;
  classId: string;
  title: string;
  description: string;
  starterClaim: string;
  primaryResources: { title: string; type: string; summary: string }[];
  activePhase: number; // 1..6
  phaseLocked: boolean;
  dueDate: string;
}

export interface TopicProposal {
  id: string;
  themeId: string;
  proposedBy: string; // Profile ID
  proposedTitle: string;
  initialQuestion: string;
  interestReason: string;
  status: ProposalStatus;
  teacherNote: string;
  createdAt: string;
}

export interface GroupMember {
  studentId: string;
  currentRole: GroupRole;
  joinedAt: string;
}

export interface RoleRotationEntry {
  id: string;
  groupId: string;
  studentId: string;
  roleName: GroupRole;
  sessionNumber: number;
  assignedAt: string;
}

export interface GroupJoinRequest {
  id: string;
  themeId: string;
  groupId: string;
  studentId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string; // ISO timestamp for FIFO ordering
  teacherNote?: string;
}

export interface InvestigationPlan {
  groupId: string;
  researchQuestions: string[];
  initialHypothesis: string;
  dataMethod: string;
  extraSources: string[];
  approvalStatus: 'draft' | 'submitted' | 'approved' | 'revision';
  teacherFeedback: string;
  planReviewed?: boolean;
  rolesReviewed?: boolean;
}

export interface ValidationRules {
  required?: boolean;
  min?: number;
  max?: number;
  allowedValues?: string[];
}

export interface ColumnConfig {
  key: string;
  dataType: DataColumnType;
  isPii: boolean;
  piiPolicy: PiiPolicy;
  validationRules: ValidationRules;
}

export interface AuthorBlock {
  startLine: number;
  endLine: number;
  authorId: string;
}

export interface WorkspaceFile {
  id: string;
  groupId: string;
  fileName: string;
  fileType: 'csv' | 'python';
  content: string;
  columnConfigs?: ColumnConfig[];
  authorBlocks?: AuthorBlock[];
  updatedBy: string;
  updatedAt: string;
}

export interface GeneratedChart {
  id: string;
  groupId: string;
  title: string;
  chartType: 'bar' | 'line' | 'pie' | 'scatter' | 'hist' | 'box';
  imageBase64: string;
  sourceScript: string;
  prosJustification: string;
  consJustification: string;
  contradictionResponse: string;
  createdBy: string;
  createdAt: string;
}

export type InfographicCellType = 'heading' | 'text' | 'paragraph' | 'chart' | 'summary' | 'conclusion';

export interface InfographicCell {
  id: string;
  type: InfographicCellType;
  content: string;
  chartId?: string;
  authorId: string;
}

export interface InfographicReport {
  groupId: string;
  cells: InfographicCell[];
  visibility: VisibilityLevel;
  privacyGatePassed: boolean;
  status: 'draft' | 'published';
  publishedAt?: string;
}

export interface GroupDiscussion {
  id: string;
  groupId: string;
  authorId: string;
  argumentTag: ArgumentTag;
  message: string;
  linkedRef?: string;
  createdAt: string;
}

export interface PeerReview {
  id: string;
  groupId: string;
  reviewerId: string;
  revieweeId: string;
  scoreRole: number;
  scoreCooperation: number;
  scoreAnalysis: number;
  scoreResponsibility: number;
  strengthsNote: string;
  improvementNote: string;
  createdAt: string;
}

export interface SelfReflection {
  groupId: string;
  studentId: string;
  biasFound: string;
  nextImprovement: string;
  updatedAt: string;
}

export interface InlineCodeComment {
  id: string;
  fileName: string;
  lineNumber: number;
  authorId: string;
  comment: string;
  createdAt: string;
}

export interface TeacherEvaluation {
  groupId: string;
  scores: [number, number, number, number, number]; // Interpretasi, Analisis, Evaluasi, Inferensi, Penjelasan & Refleksi
  groupNote: string;
  improvementTip: string;
  inlineComments: InlineCodeComment[];
  published: boolean;
  evaluatedAt: string;
}

export interface StudentFeedback {
  groupId: string;
  studentId: string;
  feedbackText: string;
}

export interface Group {
  id: string;
  themeId: string;
  classId: string;
  approvedProposalId?: string;
  createdByStudentId?: string;
  groupName: string;
  finalTopicTitle: string;
  maxMembers: number; // <= 4
  status: 'open' | 'locked' | 'completed';
  members: GroupMember[];
  submittedAt?: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  groupId?: string;
  activeRole?: GroupRole;
  phase: string;
  actionType: string;
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  targetRole: UserRole;
  title: string;
  description: string;
  timeAgo: string;
  kind: 'grade' | 'announcement' | 'submission' | 'gi';
  unread: boolean;
}

export interface AssignmentItem {
  id: string;
  classId: string;
  title: string;
  category: string;
  dueLabel: string;
  submittedCount: number;
  totalStudents: number;
  icon: 'csv' | 'chart' | 'infographic';
}

export interface StatPythonState {
  activeRole: UserRole;
  activeStudentId: string;
  activeTeacherId: string;
  activeTeacherClassId: string;
  activeGroupId: string;
  profiles: Profile[];
  classes: ClassRoom[];
  themes: Theme[];
  topicProposals: TopicProposal[];
  groups: Group[];
  joinRequests: GroupJoinRequest[];
  roleRotations: RoleRotationEntry[];
  plans: InvestigationPlan[];
  workspaceFiles: WorkspaceFile[];
  generatedCharts: GeneratedChart[];
  infographics: InfographicReport[];
  discussions: GroupDiscussion[];
  peerReviews: PeerReview[];
  reflections: SelfReflection[];
  evaluations: TeacherEvaluation[];
  studentFeedbacks: StudentFeedback[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
  assignments: AssignmentItem[];
  lastConsoleOutput: Record<string, string>; // keyed by groupId
}
