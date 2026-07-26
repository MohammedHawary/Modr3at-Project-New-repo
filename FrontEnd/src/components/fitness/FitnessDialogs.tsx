import {
  Dumbbell,
  Minus,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { FitnessTest } from "@/contexts/FitnessContext";
import { fitnessLevel } from "@/lib/fitnessScoring";
import { formatTime } from "./fitness.shared";

interface FitnessSearchSoldier {
  id: string;
  name: string;
  militaryNumber: string;
}

interface FitnessDetailSoldier {
  id: string;
  name: string;
  militaryNumber: string;
  unitName: string;
}

interface FitnessDialogsProps {
  showAddTest: boolean;
  setShowAddTest: (value: boolean) => void;
  resetForm: () => void;
  testSoldierId: string;
  setTestSoldierId: (value: string) => void;
  testSoldierSearch: string;
  setTestSoldierSearch: (value: string) => void;
  testDate: string;
  setTestDate: (value: string) => void;
  testPushUps: string;
  setTestPushUps: (value: string) => void;
  testSitUps: string;
  setTestSitUps: (value: string) => void;
  testPullUps: string;
  setTestPullUps: (value: string) => void;
  testModifiedPushUps: string;
  setTestModifiedPushUps: (value: string) => void;
  testRunMinutes: string;
  setTestRunMinutes: (value: string) => void;
  testRunSeconds: string;
  setTestRunSeconds: (value: string) => void;
  testNotes: string;
  setTestNotes: (value: string) => void;
  searchSoldierResults: FitnessSearchSoldier[];
  handleAddTest: () => void;
  detailSoldierId: string | null;
  setDetailSoldierId: (value: string | null) => void;
  detailSoldier: FitnessDetailSoldier | null;
  detailTests: FitnessTest[];
  deleteTest: (id: string) => Promise<void>;
  loadSummary: () => Promise<void>;
  confirm: (options: {
    description: string;
    onConfirm: () => void | Promise<void>;
  }) => void;
  toast: (options: {
    title: string;
    description?: string;
    variant?: "default" | "destructive";
  }) => void;
}

const getImprovement = (
  current: number,
  previous: number,
  lowerIsBetter = false,
) => {
  const diff = current - previous;
  if (diff === 0)
    return { icon: Minus, color: "text-muted-foreground", text: "ثابت" };
  if (lowerIsBetter) {
    return diff < 0
      ? {
          icon: TrendingUp,
          color: "text-emerald-500",
          text: `تحسن ${Math.abs(diff)}`,
        }
      : {
          icon: TrendingDown,
          color: "text-destructive",
          text: `تراجع ${diff}`,
        };
  }
  return diff > 0
    ? { icon: TrendingUp, color: "text-emerald-500", text: `تحسن +${diff}` }
    : { icon: TrendingDown, color: "text-destructive", text: `تراجع ${diff}` };
};

const FitnessDialogs = ({
  showAddTest,
  setShowAddTest,
  resetForm,
  testSoldierId,
  setTestSoldierId,
  testSoldierSearch,
  setTestSoldierSearch,
  testDate,
  setTestDate,
  testPushUps,
  setTestPushUps,
  testSitUps,
  setTestSitUps,
  testPullUps,
  setTestPullUps,
  testModifiedPushUps,
  setTestModifiedPushUps,
  testRunMinutes,
  setTestRunMinutes,
  testRunSeconds,
  setTestRunSeconds,
  testNotes,
  setTestNotes,
  searchSoldierResults,
  handleAddTest,
  detailSoldierId,
  setDetailSoldierId,
  detailSoldier,
  detailTests,
  deleteTest,
  loadSummary,
  confirm,
  toast,
}: FitnessDialogsProps) => {
  return (
    <>
      <Dialog
        open={showAddTest}
        onOpenChange={(open) => {
          if (!open) resetForm();
          setShowAddTest(open);
        }}
      >
        <DialogContent
          dir="rtl"
          className="max-w-md max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle>تسجيل نتيجة اختبار لياقة</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">الجندي</label>
              <Input
                value={testSoldierSearch}
                onChange={(event) => {
                  setTestSoldierSearch(event.target.value);
                  setTestSoldierId("");
                }}
                placeholder="ابحث بالاسم أو الرقم العسكري..."
              />
              {testSoldierSearch &&
                !testSoldierId &&
                searchSoldierResults.length > 0 && (
                  <div className="border border-border rounded-lg mt-1 max-h-40 overflow-y-auto bg-card">
                    {searchSoldierResults.map((soldier) => (
                      <button
                        key={soldier.id}
                        className="w-full text-right px-3 py-2 hover:bg-muted/50 text-sm text-foreground"
                        onClick={() => {
                          setTestSoldierId(soldier.id);
                          setTestSoldierSearch(soldier.name);
                        }}
                      >
                        {soldier.name} - {soldier.militaryNumber}
                      </button>
                    ))}
                  </div>
                )}
              {testSoldierId && (
                <p className="text-xs text-primary mt-1">✓ تم اختيار الجندي</p>
              )}
            </div>

            <div>
              <label className="text-sm text-muted-foreground">التاريخ</label>
              <Input
                type="date"
                value={testDate}
                onChange={(event) => setTestDate(event.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-muted-foreground">الضغط</label>
                <Input
                  type="number"
                  min="0"
                  value={testPushUps}
                  onChange={(event) => setTestPushUps(event.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">البطن</label>
                <Input
                  type="number"
                  min="0"
                  value={testSitUps}
                  onChange={(event) => setTestSitUps(event.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">العقلة</label>
                <Input
                  type="number"
                  min="0"
                  value={testPullUps}
                  onChange={(event) => setTestPullUps(event.target.value)}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">
                  جري معدل
                </label>
                <Input
                  type="number"
                  min="0"
                  value={testModifiedPushUps}
                  onChange={(event) =>
                    setTestModifiedPushUps(event.target.value)
                  }
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">
                الضاحية (3 كيلو)
              </label>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    type="number"
                    min="0"
                    value={testRunMinutes}
                    onChange={(event) => setTestRunMinutes(event.target.value)}
                    placeholder="دقائق"
                  />
                </div>
                <span className="self-center text-muted-foreground">:</span>
                <div className="flex-1">
                  <Input
                    type="number"
                    min="0"
                    max="59"
                    value={testRunSeconds}
                    onChange={(event) => setTestRunSeconds(event.target.value)}
                    placeholder="ثواني"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm text-muted-foreground">
                ملاحظات (اختياري)
              </label>
              <Input
                value={testNotes}
                onChange={(event) => setTestNotes(event.target.value)}
                placeholder="ملاحظات..."
              />
            </div>

            <Button onClick={handleAddTest} className="w-full">
              تسجيل النتيجة
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!detailSoldierId}
        onOpenChange={() => setDetailSoldierId(null)}
      >
        <DialogContent
          dir="rtl"
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-primary" />
              سجل لياقة: {detailSoldier?.name}
            </DialogTitle>
          </DialogHeader>

          {detailSoldier && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">الرقم العسكري</p>
                  <p className="font-medium text-foreground">
                    {detailSoldier.militaryNumber}
                  </p>
                </div>
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">الوحدة</p>
                  <p className="font-medium text-foreground">
                    {detailSoldier.unitName}
                  </p>
                </div>
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-xs text-muted-foreground">
                    عدد الاختبارات
                  </p>
                  <p className="font-medium text-primary">
                    {detailTests.length}
                  </p>
                </div>
              </div>

              {detailTests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  لا يوجد اختبارات مسجلة لهذا الجندي
                </div>
              ) : (
                <div className="space-y-3">
                  {detailTests.map((test, index) => {
                    const previous =
                      index < detailTests.length - 1
                        ? detailTests[index + 1]
                        : null;

                    return (
                      <div
                        key={test.id}
                        className="bg-card border border-border rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-foreground">
                            اختبار #{detailTests.length - index} —{" "}
                            {new Date(test.date).toLocaleDateString("ar-EG")}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              confirm({
                                description:
                                  "هل أنت متأكد من حذف هذا الاختبار؟",
                                onConfirm: async () => {
                                  await deleteTest(test.id);
                                  await loadSummary();
                                  toast({ title: "تم حذف الاختبار" });
                                },
                              })
                            }
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>

                        {test.overallPercent != null &&
                          (() => {
                            const level = fitnessLevel(test.overallPercent);
                            const levelColor =
                              level === "أ"
                                ? "text-emerald-600"
                                : level === "ب"
                                  ? "text-yellow-600"
                                  : "text-destructive";

                            return (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  النسبة الإجمالية:
                                </span>
                                <span
                                  className={`text-sm font-bold px-2 py-0.5 rounded-lg ${test.overallPercent >= 70 ? "bg-emerald-500/15 text-emerald-500" : test.overallPercent >= 50 ? "bg-yellow-500/15 text-yellow-500" : "bg-destructive/15 text-destructive"}`}
                                >
                                  {test.overallPercent}%
                                </span>
                                <span
                                  className={`text-xs font-bold ${levelColor}`}
                                >
                                  مستوى {level}
                                </span>
                              </div>
                            );
                          })()}

                        <div className="grid grid-cols-5 gap-2 text-center text-sm">
                          {[
                            {
                              label: "ضغط",
                              value: test.pushUps,
                              percent: test.pushUpsPercent,
                              previousValue: previous?.pushUps,
                            },
                            {
                              label: "بطن",
                              value: test.sitUps,
                              percent: test.sitUpsPercent,
                              previousValue: previous?.sitUps,
                            },
                            {
                              label: "عقلة",
                              value: test.pullUps,
                              percent: test.pullUpsPercent,
                              previousValue: previous?.pullUps,
                            },
                            {
                              label: "جري معدل",
                              value: test.modifiedPushUps,
                              percent: test.modifiedPushUpsPercent,
                              previousValue: previous?.modifiedPushUps,
                            },
                            {
                              label: "ضاحية",
                              value: test.runTimeSeconds,
                              percent: test.runPercent,
                              previousValue: previous?.runTimeSeconds,
                              isTime: true,
                              lowerBetter: true,
                            },
                          ].map((item) => {
                            const hasCurrentValue =
                              !item.isTime || item.value > 0;
                            const hasPreviousValue =
                              !item.isTime ||
                              (item.previousValue != null &&
                                item.previousValue > 0);
                            const improvement =
                              previous != null &&
                              item.previousValue != null &&
                              hasCurrentValue &&
                              hasPreviousValue
                                ? getImprovement(
                                    item.value,
                                    item.previousValue,
                                    item.lowerBetter,
                                  )
                                : null;

                            return (
                              <div
                                key={item.label}
                                className="bg-muted/30 rounded-lg p-2"
                              >
                                <p className="text-xs text-muted-foreground">
                                  {item.label}
                                </p>
                                <p className="font-bold text-foreground text-lg">
                                  {item.isTime
                                    ? formatTime(item.value)
                                    : item.value}
                                </p>
                                {item.percent != null && (
                                  <p
                                    className={`text-xs font-semibold ${item.percent >= 70 ? "text-emerald-500" : item.percent >= 50 ? "text-yellow-500" : "text-destructive"}`}
                                  >
                                    {item.percent}%
                                  </p>
                                )}
                                {improvement && (
                                  <div
                                    className={`flex items-center justify-center gap-0.5 text-xs ${improvement.color}`}
                                  >
                                    <improvement.icon className="w-3 h-3" />
                                    <span>
                                      {item.isTime && item.previousValue != null
                                        ? item.value < item.previousValue
                                          ? `تحسن ${formatTime(item.previousValue - item.value)}`
                                          : item.value > item.previousValue
                                            ? `تراجع ${formatTime(item.value - item.previousValue)}`
                                            : "ثابت"
                                        : improvement.text}
                                    </span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {test.notes && (
                          <p className="text-xs text-muted-foreground bg-muted/20 rounded-lg p-2">
                            📝 {test.notes}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FitnessDialogs;
