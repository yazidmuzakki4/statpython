'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActivityLog,
  ArgumentTag,
  ColumnConfig,
  GeneratedChart,
  Group,
  GroupRole,
  InfographicCell,
  InvestigationPlan,
  PeerReview,
  ProposalStatus,
  StatPythonState,
  TeacherEvaluation,
  UserRole,
  VisibilityLevel,
  WorkspaceFile,
} from '@/types/statpython';
import { INITIAL_STATPYTHON_STATE } from '@/lib/seedData';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

const STORAGE_KEY = 'statpython_kemakom_state_v3';

interface StatPythonContextValue {
  state: StatPythonState;
  supabaseLive: boolean;
  hydrated: boolean;
  setActiveRole: (role: UserRole) => void;
  setActiveStudentId: (studentId: string) => void;
  setActiveTeacherClassId: (classId: string) => void;
  setActiveGroupId: (groupId: string) => void;
  resetDemoData: () => void;
  // Kelas & Tema
  joinClassByCode: (code: string) => { ok: boolean; message: string };
  createClassRoom: (name: string, subject: string) => { ok: boolean; classCode: string };
  createAssignment: (classId: string, title: string, category: string, dueLabel: string) => void;
  updateThemePhase: (themeId: string, phase: number, locked?: boolean) => void;
  // Fase 1 & 2 GI: Usulan Topik, Auto-Kelompok, & Persetujuan Anggota
  submitTopicProposal: (themeId: string, proposedTitle: string, initialQuestion: string, interestReason: string) => void;
  curateTopicProposal: (proposalId: string, status: ProposalStatus, note: string, createGroupName?: string) => void;
  requestJoinGroup: (groupId: string) => { ok: boolean; message: string };
  cancelJoinRequest: (requestId: string) => void;
  decideJoinRequest: (requestId: string, decision: 'approved' | 'rejected', note?: string) => { ok: boolean; message: string };
  joinGroupAtomic: (groupId: string) => Promise<{ ok: boolean; message: string }>;
  assignStudentToGroupByTeacher: (groupId: string, studentId: string) => { ok: boolean; message: string };
  removeMemberFromGroup: (groupId: string, studentId: string) => void;
  // Fase 3 GI: Perencanaan & Pembagian/Rotasi Roles
  saveInvestigationPlan: (plan: InvestigationPlan) => void;
  reviewInvestigationPlan: (
    groupId: string,
    approvalStatus: 'approved' | 'revision',
    feedback: string,
    checks?: { planReviewed: boolean; rolesReviewed: boolean }
  ) => void;
  rotateGroupRoles: (groupId: string) => void;
  setMemberRole: (groupId: string, studentId: string, role: GroupRole) => void;
  // Fase 3 & 4 Workspace & Diskusi
  upsertWorkspaceFile: (groupId: string, fileName: string, fileType: 'csv' | 'python', content: string, columnConfigs?: ColumnConfig[]) => void;
  updateCsvColumnConfigs: (groupId: string, fileName: string, columnConfigs: ColumnConfig[]) => void;
  setConsoleOutput: (groupId: string, output: string) => void;
  saveGeneratedChart: (chart: Omit<GeneratedChart, 'id' | 'createdAt'>) => string;
  addDiscussionMessage: (groupId: string, argumentTag: ArgumentTag, message: string, linkedRef?: string) => void;
  // Fase 5 Infografis & Privasi
  saveInfographicCells: (groupId: string, cells: InfographicCell[], visibility: VisibilityLevel) => void;
  publishInfographic: (groupId: string, visibility: VisibilityLevel) => { ok: boolean; message: string };
  // Fase 6 Peer Review, Refleksi, Penilaian, & Ekspor Anonim
  submitPeerReview: (review: Omit<PeerReview, 'id' | 'createdAt'>) => { ok: boolean; message: string };
  saveSelfReflection: (groupId: string, biasFound: string, nextImprovement: string) => void;
  saveTeacherEvaluation: (evaluation: Omit<TeacherEvaluation, 'evaluatedAt'>) => void;
  addInlineCodeComment: (groupId: string, fileName: string, lineNumber: number, comment: string) => void;
  updateStudentFeedback: (groupId: string, studentId: string, text: string) => void;
  publishAllEvaluations: () => void;
  markNotificationsRead: (role: UserRole) => void;
  exportAnonymousResearchCsv: (classId?: string) => string;
}

const StatPythonContext = createContext<StatPythonContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StatPythonProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StatPythonState>(INITIAL_STATPYTHON_STATE);
  const [hydrated, setHydrated] = useState(false);
  const supabaseLive = useMemo(() => isSupabaseConfigured(), []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StatPythonState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
        }));
      }
    } catch {
      // Abaikan JSON corrupt dan gunakan seed awal
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan kuota storage penuh
    }
  }, [state, hydrated]);

  // Pengecekan koneksi ringan ke Supabase tanpa menimpa state multi-kelas & antrean lokal
  useEffect(() => {
    if (!supabaseLive) return;
    const sb = getSupabaseClient();
    if (!sb) return;
    (async () => {
      try {
        await sb.from('classes').select('id').limit(1);
      } catch {
        // Tetap jalankan fallback lokal bila skema belum dijalankan di Supabase
      }
    })();
  }, [supabaseLive]);

  const appendLog = (
    prev: StatPythonState,
    phase: string,
    actionType: string,
    metadata: Record<string, string | number | boolean>,
    groupId?: string
  ): ActivityLog[] => {
    const userId = prev.activeRole === 'teacher' ? prev.activeTeacherId : prev.activeStudentId;
    const grp = prev.groups.find((g) => g.id === (groupId ?? prev.activeGroupId));
    const member = grp?.members.find((m) => m.studentId === userId);
    const entry: ActivityLog = {
      id: makeId('log'),
      userId,
      groupId: groupId ?? prev.activeGroupId,
      activeRole: member?.currentRole,
      phase,
      actionType,
      metadata,
      createdAt: new Date().toISOString(),
    };
    return [entry, ...prev.activityLogs].slice(0, 200);
  };

  const setActiveRole = (role: UserRole) => setState((p) => ({ ...p, activeRole: role }));
  const setActiveStudentId = (activeStudentId: string) =>
    setState((p) => {
      const studentGroup = p.groups.find((g) => g.members.some((m) => m.studentId === activeStudentId));
      return {
        ...p,
        activeStudentId,
        activeGroupId: studentGroup?.id ?? '',
      };
    });
  const setActiveTeacherClassId = (activeTeacherClassId: string) =>
    setState((p) => ({ ...p, activeTeacherClassId }));
  const setActiveGroupId = (activeGroupId: string) => setState((p) => ({ ...p, activeGroupId }));

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATPYTHON_STATE);
  };

  const joinClassByCode = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return { ok: false, message: 'Masukkan kode kelas terlebih dahulu.' };

    const existingClass = state.classes.find((c) =>
      c.enrolledStudentIds.includes(state.activeStudentId)
    );
    if (existingClass) {
      return {
        ok: false,
        message: `Kamu sudah terdaftar di ${existingClass.name} (${existingClass.classCode}). Setiap murid hanya dapat bergabung ke 1 kelas.`,
      };
    }

    const found = state.classes.find((c) => c.classCode.toUpperCase() === normalized);
    if (!found) return { ok: false, message: `Kode kelas "${normalized}" tidak ditemukan. Coba ST10A, ST10B, atau PY10C.` };

    setState((prev) => ({
      ...prev,
      activeGroupId: '',
      classes: prev.classes.map((c) =>
        c.id === found.id
          ? {
              ...c,
              studentCount: c.enrolledStudentIds.length + 1,
              enrolledStudentIds: [...c.enrolledStudentIds, prev.activeStudentId],
            }
          : c
      ),
      activityLogs: appendLog(prev, 'phase_1', 'JOIN_CLASS', { classCode: normalized }),
    }));
    return { ok: true, message: `Berhasil bergabung ke ${found.name}!` };
  };

  const createClassRoom = (name: string, subject: string) => {
    const classCode = `IF${Math.floor(100 + Math.random() * 900)}`;
    const newId = makeId('cls');
    const newThemeId = makeId('thm');
    const cleanName = name.trim() || 'Kelas Baru';
    setState((prev) => {
      const templateTheme = prev.themes[0];
      return {
        ...prev,
        activeTeacherClassId: newId,
        classes: [
          ...prev.classes,
          {
            id: newId,
            teacherId: prev.activeTeacherId,
            name: cleanName,
            subject: subject.trim() || 'Informatika Fase E',
            classCode,
            academicYear: '2026/2027',
            progressPercent: 10,
            studentCount: 0,
            enrolledStudentIds: [],
          },
        ],
        themes: [
          ...prev.themes,
          {
            id: newThemeId,
            classId: newId,
            title: `Hutanku Dulu, Kini, dan Nanti (Bab 10 — ${cleanName})`,
            description:
              templateTheme?.description ??
              'Memanfaatkan perkakas digital untuk memeriksa kualitas data, menghitung ringkasan angka, membuat grafik, dan menyusun laporan presentasi.',
            starterClaim:
              templateTheme?.starterClaim ??
              'Sebuah unggahan viral mengklaim kerusakan hutan 2024 turun hingga nyaris 0% dibanding 2021. Cek tabel forest_area.csv untuk membuktikannya!',
            primaryResources: templateTheme?.primaryResources ?? [],
            activePhase: 1,
            phaseLocked: false,
            dueDate: '30 Nov 2026',
          },
        ],
        activityLogs: appendLog(prev, 'setup', 'CREATE_CLASS', { name: cleanName, classCode }),
      };
    });
    return { ok: true, classCode };
  };

  const createAssignment = (classId: string, title: string, category: string, dueLabel: string) => {
    setState((prev) => {
      const cls = prev.classes.find((c) => c.id === classId);
      return {
        ...prev,
        assignments: [
          {
            id: makeId('asg'),
            classId,
            title,
            category,
            dueLabel,
            submittedCount: 0,
            totalStudents: cls?.studentCount ?? 30,
            icon: 'csv',
          },
          ...prev.assignments,
        ],
        activityLogs: appendLog(prev, 'setup', 'CREATE_ASSIGNMENT', { title }),
      };
    });
  };

  const updateThemePhase = (themeId: string, phase: number, locked?: boolean) => {
    setState((prev) => ({
      ...prev,
      themes: prev.themes.map((t) =>
        t.id === themeId
          ? { ...t, activePhase: phase, phaseLocked: locked !== undefined ? locked : t.phaseLocked }
          : t
      ),
      activityLogs: appendLog(prev, `phase_${phase}`, 'UPDATE_THEME_PHASE', { phase }),
    }));
  };

  const submitTopicProposal = (
    themeId: string,
    proposedTitle: string,
    initialQuestion: string,
    interestReason: string
  ) => {
    setState((prev) => ({
      ...prev,
      topicProposals: [
        {
          id: makeId('prop'),
          themeId,
          proposedBy: prev.activeStudentId,
          proposedTitle,
          initialQuestion,
          interestReason,
          status: 'pending',
          teacherNote: '',
          createdAt: new Date().toISOString(),
        },
        ...prev.topicProposals,
      ],
      activityLogs: appendLog(prev, 'phase_1', 'SUBMIT_TOPIC_PROPOSAL', { proposedTitle }),
    }));
  };

  const curateTopicProposal = (
    proposalId: string,
    status: ProposalStatus,
    note: string,
    createGroupName?: string
  ) => {
    setState((prev) => {
      const prop = prev.topicProposals.find((p) => p.id === proposalId);
      if (!prop) return prev;

      const updatedProposals = prev.topicProposals.map((p) =>
        p.id === proposalId ? { ...p, status, teacherNote: note } : p
      );

      let nextGroups = prev.groups;
      let nextRotations = prev.roleRotations;
      let nextJoinRequests = prev.joinRequests;
      let nextActiveGroupId = prev.activeGroupId;

      if (status === 'approved') {
        const alreadyHasGroup = prev.groups.some((g) => g.approvedProposalId === proposalId);
        if (!alreadyHasGroup) {
          const theme = prev.themes.find((t) => t.id === prop.themeId);
          const classGroupCount = prev.groups.filter((g) => g.themeId === prop.themeId).length;
          const groupNumber = classGroupCount + 1;
          const newGroupId = makeId('grp');
          const now = new Date().toISOString();

          // Keluarkan pengaju dari kelompok lain di tema yang sama (jika sempat masuk)
          const cleanedGroups = prev.groups.map((g) =>
            g.themeId === prop.themeId
              ? { ...g, members: g.members.filter((m) => m.studentId !== prop.proposedBy) }
              : g
          );

          // Pengaju topik otomatis menjadi anggota pertama (Ketua)
          nextGroups = [
            ...cleanedGroups,
            {
              id: newGroupId,
              themeId: prop.themeId,
              classId: theme?.classId ?? prev.activeTeacherClassId,
              approvedProposalId: proposalId,
              createdByStudentId: prop.proposedBy,
              groupName: createGroupName?.trim() || `Kelompok ${groupNumber}`,
              finalTopicTitle: prop.proposedTitle,
              maxMembers: 4,
              status: 'open',
              members: [
                {
                  studentId: prop.proposedBy,
                  currentRole: 'leader',
                  joinedAt: now,
                },
              ],
            },
          ];

          nextRotations = [
            ...prev.roleRotations,
            {
              id: makeId('rr'),
              groupId: newGroupId,
              studentId: prop.proposedBy,
              roleName: 'leader',
              sessionNumber: 1,
              assignedAt: now,
            },
          ];

          // Tutup permintaan pending pengaju di tema yang sama
          nextJoinRequests = prev.joinRequests.map((r) =>
            r.themeId === prop.themeId && r.studentId === prop.proposedBy && r.status === 'pending'
              ? { ...r, status: 'rejected', teacherNote: 'Otomatis masuk kelompok dari topik sendiri.' }
              : r
          );

          if (prev.activeStudentId === prop.proposedBy) {
            nextActiveGroupId = newGroupId;
          }
        }
      }

      return {
        ...prev,
        activeGroupId: nextActiveGroupId,
        topicProposals: updatedProposals,
        groups: nextGroups,
        roleRotations: nextRotations,
        joinRequests: nextJoinRequests,
        activityLogs: appendLog(prev, 'phase_1', 'CURATE_TOPIC_PROPOSAL', { proposalId, status }),
      };
    });
  };

  const requestJoinGroup = (groupId: string): { ok: boolean; message: string } => {
    const target = state.groups.find((g) => g.id === groupId);
    if (!target) return { ok: false, message: 'Kelompok tidak ditemukan.' };
    if (target.status !== 'open') return { ok: false, message: 'Kelompok sudah dikunci oleh guru.' };
    if (target.members.length >= target.maxMembers) {
      return { ok: false, message: `Kuota ${target.groupName} sudah penuh (4/4). Pilih topik lain.` };
    }

    const myClass = state.classes.find((c) => c.enrolledStudentIds.includes(state.activeStudentId));
    if (!myClass || myClass.id !== target.classId) {
      return { ok: false, message: 'Kamu hanya dapat memilih kelompok di kelasmu sendiri.' };
    }

    const existingMemberGroup = state.groups.find(
      (g) => g.themeId === target.themeId && g.members.some((m) => m.studentId === state.activeStudentId)
    );
    if (existingMemberGroup) {
      return { ok: false, message: `Kamu sudah terdaftar resmi di ${existingMemberGroup.groupName}.` };
    }

    const existingPending = state.joinRequests.find(
      (r) => r.themeId === target.themeId && r.studentId === state.activeStudentId && r.status === 'pending'
    );
    if (existingPending) {
      if (existingPending.groupId === groupId) {
        return { ok: false, message: `Permintaan bergabung ke ${target.groupName} sudah dikirim dan menunggu persetujuan guru.` };
      }
      const reqGroup = state.groups.find((g) => g.id === existingPending.groupId);
      return {
        ok: false,
        message: `Kamu masih menunggu persetujuan di ${reqGroup?.groupName ?? 'kelompok lain'}. Batalkan permintaan sebelumnya dulu jika ingin pindah.`,
      };
    }

    setState((prev) => ({
      ...prev,
      joinRequests: [
        ...prev.joinRequests,
        {
          id: makeId('jr'),
          themeId: target.themeId,
          groupId: target.id,
          studentId: prev.activeStudentId,
          status: 'pending',
          requestedAt: new Date().toISOString(),
        },
      ],
      activityLogs: appendLog(prev, 'phase_2', 'REQUEST_JOIN_GROUP', { groupId: target.id }, target.id),
    }));

    return {
      ok: true,
      message: `Permintaan bergabung ke ${target.groupName} terkirim! Menunggu persetujuan guru.`,
    };
  };

  const cancelJoinRequest = (requestId: string) => {
    setState((prev) => ({
      ...prev,
      joinRequests: prev.joinRequests.filter((r) => r.id !== requestId),
      activityLogs: appendLog(prev, 'phase_2', 'CANCEL_JOIN_REQUEST', { requestId }),
    }));
  };

  const decideJoinRequest = (
    requestId: string,
    decision: 'approved' | 'rejected',
    note?: string
  ): { ok: boolean; message: string } => {
    const req = state.joinRequests.find((r) => r.id === requestId);
    if (!req) return { ok: false, message: 'Permintaan tidak ditemukan.' };
    const grp = state.groups.find((g) => g.id === req.groupId);
    if (!grp) return { ok: false, message: 'Kelompok tidak ditemukan.' };
    const student = state.profiles.find((p) => p.id === req.studentId);

    if (decision === 'approved') {
      if (grp.members.length >= grp.maxMembers) {
        return {
          ok: false,
          message: `Kuota ${grp.groupName} sudah penuh (4/4). Tolak permintaan ini atau atur ulang anggota terlebih dahulu.`,
        };
      }
      const rolesOrder: GroupRole[] = ['leader', 'note_taker', 'summarizer', 'speaker'];
      const assignedRole =
        rolesOrder.find((r) => !grp.members.some((m) => m.currentRole === r)) ??
        rolesOrder[grp.members.length % 4];
      const now = new Date().toISOString();

      setState((prev) => {
        const cleanedGroups = prev.groups.map((g) =>
          g.themeId === req.themeId
            ? { ...g, members: g.members.filter((m) => m.studentId !== req.studentId) }
            : g
        );
        const updatedGroups = cleanedGroups.map((g) =>
          g.id === grp.id
            ? {
                ...g,
                members: [...g.members, { studentId: req.studentId, currentRole: assignedRole, joinedAt: now }],
              }
            : g
        );
        const updatedRequests = prev.joinRequests.map((r) => {
          if (r.id === requestId) return { ...r, status: 'approved' as const, teacherNote: note ?? 'Diterima guru.' };
          if (r.themeId === req.themeId && r.studentId === req.studentId && r.status === 'pending') {
            return { ...r, status: 'rejected' as const, teacherNote: 'Sudah diterima di kelompok lain.' };
          }
          return r;
        });

        return {
          ...prev,
          activeGroupId: prev.activeStudentId === req.studentId ? grp.id : prev.activeGroupId,
          groups: updatedGroups,
          joinRequests: updatedRequests,
          roleRotations: [
            ...prev.roleRotations,
            {
              id: makeId('rr'),
              groupId: grp.id,
              studentId: req.studentId,
              roleName: assignedRole,
              sessionNumber: 1,
              assignedAt: now,
            },
          ],
          activityLogs: appendLog(
            prev,
            'phase_2',
            'APPROVE_JOIN_REQUEST',
            { requestId, studentId: req.studentId, assignedRole },
            grp.id
          ),
        };
      });

      return { ok: true, message: `${student?.fullName ?? 'Murid'} diterima masuk ke ${grp.groupName}.` };
    }

    setState((prev) => ({
      ...prev,
      joinRequests: prev.joinRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'rejected',
              teacherNote: note ?? 'Kuota kelompok terbatas. Silakan pilih topik kelompok lain.',
            }
          : r
      ),
      activityLogs: appendLog(prev, 'phase_2', 'REJECT_JOIN_REQUEST', { requestId, studentId: req.studentId }, grp.id),
    }));
    return { ok: true, message: `Permintaan ${student?.fullName ?? 'Murid'} ditolak.` };
  };

  const joinGroupAtomic = async (groupId: string): Promise<{ ok: boolean; message: string }> => {
    const sb = getSupabaseClient();
    if (sb) {
      try {
        const { data, error } = await sb.rpc('join_group_atomic', {
          p_group_id: groupId,
          p_student_id: state.activeStudentId,
        });
        if (!error && data && typeof data === 'object' && 'ok' in data && !data.ok) {
          return { ok: false, message: String((data as { error?: string }).error ?? 'Kelompok penuh.') };
        }
      } catch {
        // Lanjutkan ke pengecekan lokal
      }
    }

    const target = state.groups.find((g) => g.id === groupId);
    if (!target) return { ok: false, message: 'Kelompok tidak ditemukan.' };
    if (target.status !== 'open') return { ok: false, message: 'Kelompok sudah dikunci.' };

    const alreadyInTarget = target.members.some((m) => m.studentId === state.activeStudentId);
    if (alreadyInTarget) return { ok: false, message: 'Kamu sudah berada di kelompok ini.' };

    if (target.members.length >= target.maxMembers) {
      return { ok: false, message: `Kuota ${target.groupName} sudah penuh (${target.maxMembers}/4). Pilih topik lain.` };
    }

    const rolesOrder: GroupRole[] = ['leader', 'note_taker', 'summarizer', 'speaker'];
    const assignedRole =
      rolesOrder.find((r) => !target.members.some((m) => m.currentRole === r)) ??
      rolesOrder[target.members.length % 4];

    setState((prev) => {
      // Keluarkan dari grup lain di tema yang sama jika siswa berpindah pilihan sebelum dikunci
      const cleanedGroups = prev.groups.map((g) => {
        if (g.themeId === target.themeId) {
          return {
            ...g,
            members: g.members.filter((m) => m.studentId !== prev.activeStudentId),
          };
        }
        return g;
      });

      const finalGroups = cleanedGroups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              members: [
                ...g.members,
                {
                  studentId: prev.activeStudentId,
                  currentRole: assignedRole,
                  joinedAt: new Date().toISOString(),
                },
              ],
            }
          : g
      );

      return {
        ...prev,
        activeGroupId: groupId,
        groups: finalGroups,
        roleRotations: [
          ...prev.roleRotations,
          {
            id: makeId('rr'),
            groupId,
            studentId: prev.activeStudentId,
            roleName: assignedRole,
            sessionNumber: 1,
            assignedAt: new Date().toISOString(),
          },
        ],
        activityLogs: appendLog(prev, 'phase_1', 'JOIN_GROUP_ATOMIC', { groupId, assignedRole }, groupId),
      };
    });

    const roleLabelsId: Record<GroupRole, string> = {
      leader: 'Ketua',
      note_taker: 'Pencatat Data',
      summarizer: 'Peringkas',
      speaker: 'Pembicara',
    };
    return {
      ok: true,
      message: `Berhasil bergabung ke ${target.groupName} dengan peran awal ${roleLabelsId[assignedRole]}!`,
    };
  };

  const assignStudentToGroupByTeacher = (groupId: string, studentId: string) => {
    const target = state.groups.find((g) => g.id === groupId);
    if (!target) return { ok: false, message: 'Kelompok tidak ditemukan.' };
    if (!studentId) return { ok: false, message: 'Pilih murid terlebih dahulu.' };
    if (target.members.length >= target.maxMembers) {
      return { ok: false, message: `Kapasitas ${target.groupName} sudah maksimal (4/4).` };
    }
    const rolesOrder: GroupRole[] = ['leader', 'note_taker', 'summarizer', 'speaker'];
    const assignedRole = rolesOrder.find((r) => !target.members.some((m) => m.currentRole === r)) ?? 'note_taker';
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      activeGroupId: prev.activeStudentId === studentId ? groupId : prev.activeGroupId,
      groups: prev.groups.map((g) => {
        if (g.themeId !== target.themeId) return g;
        const filtered = g.members.filter((m) => m.studentId !== studentId);
        if (g.id === groupId) {
          return {
            ...g,
            members: [...filtered, { studentId, currentRole: assignedRole, joinedAt: now }],
          };
        }
        return { ...g, members: filtered };
      }),
      joinRequests: prev.joinRequests.map((r) => {
        if (r.themeId === target.themeId && r.studentId === studentId && r.status === 'pending') {
          return r.groupId === groupId
            ? { ...r, status: 'approved', teacherNote: 'Ditempatkan langsung oleh guru.' }
            : { ...r, status: 'rejected', teacherNote: 'Sudah ditempatkan guru ke kelompok lain.' };
        }
        return r;
      }),
      roleRotations: [
        ...prev.roleRotations,
        {
          id: makeId('rr'),
          groupId,
          studentId,
          roleName: assignedRole,
          sessionNumber: 1,
          assignedAt: now,
        },
      ],
      activityLogs: appendLog(prev, 'phase_2', 'TEACHER_ASSIGN_MEMBER', { groupId, studentId }, groupId),
    }));
    const studentName = state.profiles.find((p) => p.id === studentId)?.fullName ?? 'Murid';
    return { ok: true, message: `${studentName} berhasil dimasukkan ke ${target.groupName}.` };
  };

  const removeMemberFromGroup = (groupId: string, studentId: string) => {
    setState((prev) => ({
      ...prev,
      activeGroupId: prev.activeStudentId === studentId && prev.activeGroupId === groupId ? '' : prev.activeGroupId,
      groups: prev.groups.map((g) =>
        g.id === groupId ? { ...g, members: g.members.filter((m) => m.studentId !== studentId) } : g
      ),
      activityLogs: appendLog(prev, 'phase_2', 'TEACHER_REMOVE_MEMBER', { groupId, studentId }, groupId),
    }));
  };

  const saveInvestigationPlan = (plan: InvestigationPlan) => {
    setState((prev) => {
      const exists = prev.plans.some((p) => p.groupId === plan.groupId);
      const nextPlans = exists
        ? prev.plans.map((p) => (p.groupId === plan.groupId ? plan : p))
        : [...prev.plans, plan];
      return {
        ...prev,
        plans: nextPlans,
        activityLogs: appendLog(prev, 'phase_3', 'SAVE_PLAN', { status: plan.approvalStatus }, plan.groupId),
      };
    });
  };

  const reviewInvestigationPlan = (
    groupId: string,
    approvalStatus: 'approved' | 'revision',
    feedback: string,
    checks?: { planReviewed: boolean; rolesReviewed: boolean }
  ) => {
    setState((prev) => {
      const exists = prev.plans.some((p) => p.groupId === groupId);
      const updatedPlans = exists
        ? prev.plans.map((p) =>
            p.groupId === groupId
              ? {
                  ...p,
                  approvalStatus,
                  teacherFeedback: feedback,
                  planReviewed: checks ? checks.planReviewed : approvalStatus === 'approved',
                  rolesReviewed: checks ? checks.rolesReviewed : approvalStatus === 'approved',
                }
              : p
          )
        : [
            ...prev.plans,
            {
              groupId,
              researchQuestions: [],
              initialHypothesis: '',
              dataMethod: '',
              extraSources: [],
              approvalStatus,
              teacherFeedback: feedback,
              planReviewed: checks?.planReviewed ?? false,
              rolesReviewed: checks?.rolesReviewed ?? false,
            },
          ];
      return {
        ...prev,
        plans: updatedPlans,
        activityLogs: appendLog(prev, 'phase_3', 'REVIEW_PLAN_AND_ROLES', { approvalStatus }, groupId),
      };
    });
  };

  const rotateGroupRoles = (groupId: string) => {
    setState((prev) => {
      const grp = prev.groups.find((g) => g.id === groupId);
      if (!grp || grp.members.length < 2) return prev;
      const rolesOrder: GroupRole[] = ['leader', 'note_taker', 'summarizer', 'speaker'];
      const currentRoles = grp.members.map((m) => m.currentRole);
      const rotated = grp.members.map((m, idx) => {
        const nextRole = currentRoles[(idx + 1) % currentRoles.length] ?? rolesOrder[idx % 4];
        return { ...m, currentRole: nextRole };
      });
      const maxSess = prev.roleRotations
        .filter((r) => r.groupId === groupId)
        .reduce((acc, r) => Math.max(acc, r.sessionNumber), 1);
      const nextSess = maxSess + 1;

      const newRotEntries = rotated.map((m) => ({
        id: makeId('rr'),
        groupId,
        studentId: m.studentId,
        roleName: m.currentRole,
        sessionNumber: nextSess,
        assignedAt: new Date().toISOString(),
      }));

      return {
        ...prev,
        groups: prev.groups.map((g) => (g.id === groupId ? { ...g, members: rotated } : g)),
        roleRotations: [...prev.roleRotations, ...newRotEntries],
        activityLogs: appendLog(prev, 'phase_3', 'ROTATE_ROLES', { sessionNumber: nextSess }, groupId),
      };
    });
  };

  const setMemberRole = (groupId: string, studentId: string, role: GroupRole) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? {
              ...g,
              members: g.members.map((m) => (m.studentId === studentId ? { ...m, currentRole: role } : m)),
            }
          : g
      ),
      activityLogs: appendLog(prev, 'phase_3', 'SET_ROLE', { studentId, role }, groupId),
    }));
  };

  const upsertWorkspaceFile = (
    groupId: string,
    fileName: string,
    fileType: 'csv' | 'python',
    content: string,
    columnConfigs?: ColumnConfig[]
  ) => {
    setState((prev) => {
      const idx = prev.workspaceFiles.findIndex((f) => f.groupId === groupId && f.fileName === fileName);
      const now = new Date().toISOString();
      const userId = prev.activeRole === 'teacher' ? prev.activeTeacherId : prev.activeStudentId;
      let nextFiles: WorkspaceFile[];
      if (idx >= 0) {
        nextFiles = prev.workspaceFiles.map((f, i) =>
          i === idx
            ? {
                ...f,
                content,
                columnConfigs: columnConfigs ?? f.columnConfigs,
                updatedBy: userId,
                updatedAt: now,
              }
            : f
        );
      } else {
        nextFiles = [
          ...prev.workspaceFiles,
          {
            id: makeId('wf'),
            groupId,
            fileName,
            fileType,
            content,
            columnConfigs,
            authorBlocks: [{ startLine: 1, endLine: content.split('\n').length, authorId: userId }],
            updatedBy: userId,
            updatedAt: now,
          },
        ];
      }
      return {
        ...prev,
        workspaceFiles: nextFiles,
        activityLogs: appendLog(prev, 'phase_3', 'SAVE_WORKSPACE_FILE', { fileName, fileType }, groupId),
      };
    });
  };

  const updateCsvColumnConfigs = (groupId: string, fileName: string, columnConfigs: ColumnConfig[]) => {
    setState((prev) => ({
      ...prev,
      workspaceFiles: prev.workspaceFiles.map((f) =>
        f.groupId === groupId && f.fileName === fileName ? { ...f, columnConfigs } : f
      ),
      activityLogs: appendLog(prev, 'phase_3', 'UPDATE_DATA_RULES_PII', { fileName }, groupId),
    }));
  };

  const setConsoleOutput = (groupId: string, output: string) => {
    setState((prev) => ({
      ...prev,
      lastConsoleOutput: { ...prev.lastConsoleOutput, [groupId]: output },
    }));
  };

  const saveGeneratedChart = (chart: Omit<GeneratedChart, 'id' | 'createdAt'>): string => {
    const id = makeId('chart');
    setState((prev) => ({
      ...prev,
      generatedCharts: [
        { ...chart, id, createdAt: new Date().toISOString() },
        ...prev.generatedCharts,
      ],
      activityLogs: appendLog(prev, 'phase_4', 'EXPORT_CHART_WITH_EVAL', { title: chart.title, chartType: chart.chartType }, chart.groupId),
    }));
    return id;
  };

  const addDiscussionMessage = (
    groupId: string,
    argumentTag: ArgumentTag,
    message: string,
    linkedRef?: string
  ) => {
    setState((prev) => ({
      ...prev,
      discussions: [
        ...prev.discussions,
        {
          id: makeId('disc'),
          groupId,
          authorId: prev.activeRole === 'teacher' ? prev.activeTeacherId : prev.activeStudentId,
          argumentTag,
          message,
          linkedRef,
          createdAt: new Date().toISOString(),
        },
      ],
      activityLogs: appendLog(prev, 'phase_3', 'POST_DISCUSSION', { argumentTag }, groupId),
    }));
  };

  const saveInfographicCells = (
    groupId: string,
    cells: InfographicCell[],
    visibility: VisibilityLevel
  ) => {
    setState((prev) => {
      const exists = prev.infographics.some((r) => r.groupId === groupId);
      const next = exists
        ? prev.infographics.map((r) => (r.groupId === groupId ? { ...r, cells, visibility } : r))
        : [
            ...prev.infographics,
            { groupId, cells, visibility, privacyGatePassed: false, status: 'draft' as const },
          ];
      return {
        ...prev,
        infographics: next,
        activityLogs: appendLog(prev, 'phase_5', 'SAVE_INFOGRAPHIC', { cellCount: cells.length }, groupId),
      };
    });
  };

  const publishInfographic = (groupId: string, visibility: VisibilityLevel) => {
    // Privacy Gate X.AD.11: Jika class_only atau anonymized_public, cek kolom PII di CSV grup
    const csvFiles = state.workspaceFiles.filter((f) => f.groupId === groupId && f.fileType === 'csv');
    if (visibility !== 'private_group') {
      const unprotectedPii: string[] = [];
      for (const file of csvFiles) {
        for (const col of file.columnConfigs ?? []) {
          if (col.isPii && col.piiPolicy === 'show') {
            unprotectedPii.push(`${file.fileName}:${col.key}`);
          }
        }
      }
      if (unprotectedPii.length > 0) {
        return {
          ok: false,
          message: `Tunggu sebentar! Kolom data pribadi berikut masih terlihat penuh: ${unprotectedPii.join(', ')}. Samarkan atau sembunyikan dulu di Tabel Data sebelum dibagikan ke kelas.`,
        };
      }
    }

    setState((prev) => ({
      ...prev,
      infographics: prev.infographics.map((r) =>
        r.groupId === groupId
          ? {
              ...r,
              visibility,
              privacyGatePassed: true,
              status: 'published',
              publishedAt: new Date().toISOString(),
            }
          : r
      ),
      activityLogs: appendLog(prev, 'phase_5', 'PUBLISH_INFOGRAPHIC', { visibility }, groupId),
    }));

    return {
      ok: true,
      message: `Laporan berhasil dikirim ke guru dan dibagikan sesuai pilihan privasi kelompokmu!`,
    };
  };

  const submitPeerReview = (review: Omit<PeerReview, 'id' | 'createdAt'>) => {
    if (review.reviewerId === review.revieweeId) {
      return { ok: false, message: 'Tidak dapat menilai diri sendiri.' };
    }
    setState((prev) => {
      const filtered = prev.peerReviews.filter(
        (r) =>
          !(
            r.groupId === review.groupId &&
            r.reviewerId === review.reviewerId &&
            r.revieweeId === review.revieweeId
          )
      );
      return {
        ...prev,
        peerReviews: [
          ...filtered,
          { ...review, id: makeId('pr'), createdAt: new Date().toISOString() },
        ],
        activityLogs: appendLog(prev, 'phase_6', 'SUBMIT_PEER_REVIEW', { revieweeId: review.revieweeId }, review.groupId),
      };
    });
    return { ok: true, message: 'Penilaian teman sebaya berhasil disimpan.' };
  };

  const saveSelfReflection = (groupId: string, biasFound: string, nextImprovement: string) => {
    setState((prev) => {
      const filtered = prev.reflections.filter(
        (r) => !(r.groupId === groupId && r.studentId === prev.activeStudentId)
      );
      return {
        ...prev,
        reflections: [
          ...filtered,
          {
            groupId,
            studentId: prev.activeStudentId,
            biasFound,
            nextImprovement,
            updatedAt: new Date().toISOString(),
          },
        ],
        activityLogs: appendLog(prev, 'phase_6', 'SAVE_SELF_REFLECTION', {}, groupId),
      };
    });
  };

  const saveTeacherEvaluation = (evaluation: Omit<TeacherEvaluation, 'evaluatedAt'>) => {
    setState((prev) => {
      const exists = prev.evaluations.some((e) => e.groupId === evaluation.groupId);
      const fullEval: TeacherEvaluation = {
        ...evaluation,
        evaluatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        evaluations: exists
          ? prev.evaluations.map((e) => (e.groupId === evaluation.groupId ? fullEval : e))
          : [...prev.evaluations, fullEval],
        activityLogs: appendLog(prev, 'phase_6', 'SAVE_TEACHER_EVALUATION', { published: evaluation.published }, evaluation.groupId),
      };
    });
  };

  const addInlineCodeComment = (
    groupId: string,
    fileName: string,
    lineNumber: number,
    comment: string
  ) => {
    setState((prev) => {
      const existing = prev.evaluations.find((e) => e.groupId === groupId);
      const newComment = {
        id: makeId('ic'),
        fileName,
        lineNumber,
        authorId: prev.activeTeacherId,
        comment,
        createdAt: new Date().toISOString(),
      };
      const updatedEvals = existing
        ? prev.evaluations.map((e) =>
            e.groupId === groupId ? { ...e, inlineComments: [...e.inlineComments, newComment] } : e
          )
        : [
            ...prev.evaluations,
            {
              groupId,
              scores: [80, 80, 80, 80, 80] as [number, number, number, number, number],
              groupNote: '',
              improvementTip: '',
              inlineComments: [newComment],
              published: false,
              evaluatedAt: new Date().toISOString(),
            },
          ];
      return {
        ...prev,
        evaluations: updatedEvals,
        activityLogs: appendLog(prev, 'phase_6', 'ADD_INLINE_CODE_COMMENT', { fileName, lineNumber }, groupId),
      };
    });
  };

  const updateStudentFeedback = (groupId: string, studentId: string, text: string) => {
    setState((prev) => {
      const exists = prev.studentFeedbacks.some(
        (f) => f.groupId === groupId && f.studentId === studentId
      );
      const next = exists
        ? prev.studentFeedbacks.map((f) =>
            f.groupId === groupId && f.studentId === studentId ? { ...f, feedbackText: text } : f
          )
        : [...prev.studentFeedbacks, { groupId, studentId, feedbackText: text }];
      return { ...prev, studentFeedbacks: next };
    });
  };

  const publishAllEvaluations = () => {
    setState((prev) => ({
      ...prev,
      evaluations: prev.evaluations.map((e) => ({ ...e, published: true })),
      activityLogs: appendLog(prev, 'phase_6', 'PUBLISH_ALL_EVALUATIONS', {
        count: prev.evaluations.length,
      }),
    }));
  };

  const markNotificationsRead = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRole === role ? { ...n, unread: false } : n
      ),
    }));
  };

  const exportAnonymousResearchCsv = (classId?: string): string => {
    const rows: string[] = [
      'kelas,anonymous_code,kelompok,peran_aktif,jumlah_log_aktivitas,interpretasi,analisis,evaluasi,inferensi,penjelasan_refleksi,rata_rata_kelompok,rata_rata_peer_review',
    ];
    const targetGroups = classId
      ? state.groups.filter((g) => g.classId === classId)
      : state.groups;

    for (const grp of targetGroups) {
      const cls = state.classes.find((c) => c.id === grp.classId);
      const ev = state.evaluations.find((e) => e.groupId === grp.id);
      const avgGroup = ev ? Math.round(ev.scores.reduce((a, b) => a + b, 0) / 5) : '';
      for (const m of grp.members) {
        const prof = state.profiles.find((p) => p.id === m.studentId);
        const logsCount = state.activityLogs.filter((l) => l.userId === m.studentId).length;
        const prs = state.peerReviews.filter((r) => r.revieweeId === m.studentId && r.groupId === grp.id);
        const avgPr =
          prs.length > 0
            ? (
                prs.reduce(
                  (acc, r) => acc + (r.scoreRole + r.scoreCooperation + r.scoreAnalysis + r.scoreResponsibility) / 4,
                  0
                ) / prs.length
              ).toFixed(2)
            : '';
        rows.push(
          [
            `"${cls?.name ?? ''}"`,
            prof?.anonymousCode ?? 'STD-ANON',
            `"${grp.groupName}"`,
            m.currentRole,
            logsCount,
            ev?.scores[0] ?? '',
            ev?.scores[1] ?? '',
            ev?.scores[2] ?? '',
            ev?.scores[3] ?? '',
            ev?.scores[4] ?? '',
            avgGroup,
            avgPr,
          ].join(',')
        );
      }
    }
    return rows.join('\n');
  };

  return (
    <StatPythonContext.Provider
      value={{
        state,
        supabaseLive,
        hydrated,
        setActiveRole,
        setActiveStudentId,
        setActiveTeacherClassId,
        setActiveGroupId,
        resetDemoData,
        joinClassByCode,
        createClassRoom,
        createAssignment,
        updateThemePhase,
        submitTopicProposal,
        curateTopicProposal,
        requestJoinGroup,
        cancelJoinRequest,
        decideJoinRequest,
        joinGroupAtomic,
        assignStudentToGroupByTeacher,
        removeMemberFromGroup,
        saveInvestigationPlan,
        reviewInvestigationPlan,
        rotateGroupRoles,
        setMemberRole,
        upsertWorkspaceFile,
        updateCsvColumnConfigs,
        setConsoleOutput,
        saveGeneratedChart,
        addDiscussionMessage,
        saveInfographicCells,
        publishInfographic,
        submitPeerReview,
        saveSelfReflection,
        saveTeacherEvaluation,
        addInlineCodeComment,
        updateStudentFeedback,
        publishAllEvaluations,
        markNotificationsRead,
        exportAnonymousResearchCsv,
      }}
    >
      {children}
    </StatPythonContext.Provider>
  );
}

export function useStatPython() {
  const ctx = useContext(StatPythonContext);
  if (!ctx) throw new Error('useStatPython harus dipakai di dalam StatPythonProvider');
  return ctx;
}
