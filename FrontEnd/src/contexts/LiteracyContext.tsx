import { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSoldiers } from "@/contexts/SoldiersContext";

const SUPABASE_IN_FILTER_CHUNK_SIZE = 100;

const chunkIds = <T,>(ids: T[]) => {
  const chunks: T[][] = [];
  for (let i = 0; i < ids.length; i += SUPABASE_IN_FILTER_CHUNK_SIZE) {
    chunks.push(ids.slice(i, i + SUPABASE_IN_FILTER_CHUNK_SIZE));
  }
  return chunks;
};

const isUuid = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

export const READING_LEVELS = ["يجيد القراءة", "لا يجيد القراءة"] as const;
export const WRITING_LEVELS = ["يجيد الكتابة", "لا يجيد الكتابة"] as const;
export const READING_WRITING_LEVELS = ["يجيد القراءة والكتابة", "لا يجيد القراءة والكتابة"] as const;

export const LEARNING_STEPS = [
  "تعلم كتابة الأحرف العربية",
  "تعلم التهجئة",
  "تعلم القراءة",
  "تعلم الكتابة",
  "تعلم قراءة الجمل",
  "تعلم كتابة الجمل",
  "تعلم القراءة والكتابة معاً",
] as const;

export interface LiteracyCourse {
  id: string;
  name: string;
  description: string;
}

export interface LiteracyEnrollment {
  id: string;
  soldierId: string;
  courseId: string;
  status: string;
  enrolledAt: string;
  readingLevel: string;
  writingLevel: string;
  readingWritingLevel: string;
}

export interface LiteracyProgress {
  id: string;
  enrollmentId: string;
  date: string;
  step: string;
  score: number;
  maxScore: number;
  notes: string;
}

interface LiteracyContextType {
  courses: LiteracyCourse[];
  enrollments: LiteracyEnrollment[];
  phaseEnrollments: LiteracyEnrollment[];
  progress: LiteracyProgress[];
  phaseProgress: LiteracyProgress[];
  addCourse: (name: string, description?: string) => Promise<void>;
  updateCourse: (id: string, data: { name?: string; description?: string }) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  enrollSoldier: (soldierId: string, courseId: string) => Promise<void>;
  unenrollSoldier: (enrollmentId: string) => Promise<void>;
  updateEnrollmentStatus: (enrollmentId: string, status: string) => Promise<void>;
  updateEnrollmentLevels: (enrollmentId: string, data: { readingLevel?: string; writingLevel?: string; readingWritingLevel?: string }) => Promise<void>;
  addProgress: (enrollmentId: string, date: string, step: string, notes?: string) => Promise<void>;
  deleteProgress: (id: string) => Promise<void>;
  getEnrollmentsBySoldier: (soldierId: string) => LiteracyEnrollment[];
  getProgressByEnrollment: (enrollmentId: string) => LiteracyProgress[];
}

const LiteracyContext = createContext<LiteracyContextType | null>(null);

export const LiteracyProvider = ({ children, autoLoad = true }: { children: ReactNode; autoLoad?: boolean }) => {
  const [courses, setCourses] = useState<LiteracyCourse[]>([]);
  const [enrollments, setEnrollments] = useState<LiteracyEnrollment[]>([]);
  const [progress, setProgress] = useState<LiteracyProgress[]>([]);

  const { soldiers } = useSoldiers();
  const soldierIdList = useMemo(() => soldiers.map((s) => s.id), [soldiers]);
  const soldierIds = useMemo(() => new Set(soldierIdList), [soldierIdList]);
  const phaseEnrollments = useMemo(() => enrollments.filter((e) => soldierIds.has(e.soldierId)), [enrollments, soldierIds]);
  const phaseEnrollmentIds = useMemo(() => new Set(phaseEnrollments.map((e) => e.id)), [phaseEnrollments]);
  const enrollmentIdList = useMemo(() => enrollments.map((e) => e.id), [enrollments]);
  const phaseProgress = useMemo(() => progress.filter((p) => phaseEnrollmentIds.has(p.enrollmentId)), [progress, phaseEnrollmentIds]);

  const loadCourses = useCallback(async () => {
    const { data } = await supabase.from("literacy_courses").select("*").order("created_at");
    if (data) setCourses(data.map((c: any) => ({ id: c.id, name: c.name, description: c.description })));
  }, []);

  const loadEnrollments = useCallback(async () => {
    const supabaseSoldierIds = soldierIdList.filter(isUuid);
    if (supabaseSoldierIds.length === 0) {
      setEnrollments([]);
      return;
    }

    const responses = await Promise.all(
      chunkIds(supabaseSoldierIds).map((ids) =>
        supabase.from("literacy_enrollments").select("*").in("soldier_id", ids),
      ),
    );
    const data = responses.flatMap((response) => response.data || []);
    if (data) setEnrollments(data.map((e: any) => ({
      id: e.id, soldierId: e.soldier_id, courseId: e.course_id, status: e.status, enrolledAt: e.enrolled_at,
      readingLevel: e.reading_level || "", writingLevel: e.writing_level || "", readingWritingLevel: e.reading_writing_level || "",
    })));
  }, [soldierIdList]);

  const loadProgress = useCallback(async () => {
    if (enrollmentIdList.length === 0) {
      setProgress([]);
      return;
    }

    const responses = await Promise.all(
      chunkIds(enrollmentIdList).map((ids) =>
        supabase
          .from("literacy_progress")
          .select("*")
          .in("enrollment_id", ids)
          .order("date", { ascending: true }),
      ),
    );
    const data = responses.flatMap((response) => response.data || []);
    if (data) setProgress(data.map((p: any) => ({
      id: p.id, enrollmentId: p.enrollment_id, date: p.date, step: p.step || "",
      score: p.score, maxScore: p.max_score, notes: p.notes || "",
    })));
  }, [enrollmentIdList]);

  useEffect(() => {
    if (!autoLoad) return;
    loadCourses();
    loadEnrollments();
  }, [autoLoad, loadCourses, loadEnrollments]);

  useEffect(() => {
    if (!autoLoad) return;
    loadProgress();
  }, [autoLoad, loadProgress]);

  const addCourse = async (name: string, description: string = "") => {
    await supabase.from("literacy_courses").insert({ name, description } as any);
    await loadCourses();
  };

  const updateCourse = async (id: string, data: { name?: string; description?: string }) => {
    await supabase.from("literacy_courses").update(data as any).eq("id", id);
    await loadCourses();
  };

  const deleteCourse = async (id: string) => {
    await supabase.from("literacy_courses").delete().eq("id", id);
    await loadCourses();
    await loadEnrollments();
    await loadProgress();
  };

  const enrollSoldier = async (soldierId: string, courseId: string) => {
    await supabase.from("literacy_enrollments").insert({ soldier_id: soldierId, course_id: courseId } as any);
    await loadEnrollments();
  };

  const unenrollSoldier = async (enrollmentId: string) => {
    await supabase.from("literacy_enrollments").delete().eq("id", enrollmentId);
    await loadEnrollments();
    await loadProgress();
  };

  const updateEnrollmentStatus = async (enrollmentId: string, status: string) => {
    await supabase.from("literacy_enrollments").update({ status } as any).eq("id", enrollmentId);
    await loadEnrollments();
  };

  const updateEnrollmentLevels = async (enrollmentId: string, data: { readingLevel?: string; writingLevel?: string; readingWritingLevel?: string }) => {
    const update: Record<string, any> = {};
    if (data.readingLevel !== undefined) update.reading_level = data.readingLevel;
    if (data.writingLevel !== undefined) update.writing_level = data.writingLevel;
    if (data.readingWritingLevel !== undefined) update.reading_writing_level = data.readingWritingLevel;
    await supabase.from("literacy_enrollments").update(update as any).eq("id", enrollmentId);
    await loadEnrollments();
  };

  const addProgress = async (enrollmentId: string, date: string, step: string, notes: string = "") => {
    await supabase.from("literacy_progress").insert({ enrollment_id: enrollmentId, date, step, notes, score: 0, max_score: 0 } as any);
    await loadProgress();
  };

  const deleteProgress = async (id: string) => {
    await supabase.from("literacy_progress").delete().eq("id", id);
    await loadProgress();
  };

  const getEnrollmentsBySoldier = (soldierId: string) => enrollments.filter(e => e.soldierId === soldierId);
  const getProgressByEnrollment = (enrollmentId: string) => progress.filter(p => p.enrollmentId === enrollmentId);

  return (
    <LiteracyContext.Provider value={{
      courses, enrollments, phaseEnrollments, progress, phaseProgress,
      addCourse, updateCourse, deleteCourse,
      enrollSoldier, unenrollSoldier, updateEnrollmentStatus, updateEnrollmentLevels,
      addProgress, deleteProgress,
      getEnrollmentsBySoldier, getProgressByEnrollment,
    }}>
      {children}
    </LiteracyContext.Provider>
  );
};

export const useLiteracy = () => {
  const ctx = useContext(LiteracyContext);
  if (!ctx) throw new Error("useLiteracy must be used within LiteracyProvider");
  return ctx;
};
