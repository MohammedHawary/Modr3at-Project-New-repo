// @ts-nocheck
import { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSoldiers, EGYPTIAN_GOVERNORATES, Soldier, AttendanceStatus, EconomicStatus } from "@/contexts/SoldiersContext";
import { useAttendance, AttendanceType } from "@/contexts/AttendanceContext";
import { useUnits } from "@/contexts/UnitsContext";
import { usePhases } from "@/contexts/PhasesContext";
import { registerSoldiersService, type CreateSoldierPayload } from "@/services/Personnel/RegisterSoldiersService";
import { personnelSettingsService, type Weapon, type Specialization, type TransferUnit } from "@/services/Personnel/SettingsService";
import * as XLSX from "xlsx";
import {
  LogOut, Home, UserPlus, BarChart3, Users, Search, X, Trash2, Edit2, Eye, Settings, Archive, Play, AlertTriangle, Download, Upload, FileSpreadsheet, ChevronLeft, ChevronRight, ChevronDown, ClipboardList, Plus, Check, ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/components/ConfirmDialog";
import SettingsPanel from "@/components/SettingsPanel";

import { usePersonnelSharedState } from "./usePersonnelSharedState";
import { selectClass } from "./personnel.utils";

const PersonnelSettingsTab = ({ onTabChange }: { onTabChange?: (tab: any) => void }) => {
  const activeTab = "settings";
  const { navigate, logout, soldiers, addSoldier, updateSoldier, deleteSoldier, bulkUpdateSoldiers, reloadSoldiers, attendanceTypes, addAttendanceType, updateAttendanceType, deleteAttendanceType, units, phases, activePhase, addPhase, updatePhaseExpectedCount, endPhase, selectedPhaseId, setSelectedPhaseId, isViewingArchived, toast, confirm, setActiveTab, bulkUnitFilter, setBulkUnitFilter, bulkGovFilter, setBulkGovFilter, bulkSearch, setBulkSearch, bulkSelectedIds, setBulkSelectedIds, bulkAttendance, setBulkAttendance, bulkSecondaryAttendance, setBulkSecondaryAttendance, showAddAttType, setShowAddAttType, attTypeForm, setAttTypeForm, editAttType, setEditAttType, emptyForm, form, setForm, weaponOptions, setWeaponOptions, specializationOptions, setSpecializationOptions, transferUnitOptions, setTransferUnitOptions, weaponNames, specializationNames, transferUnitNames, editSoldier, setEditSoldier, editForm, setEditForm, viewSoldier, setViewSoldier, deleteTarget, setDeleteTarget, filters, setFilters, currentPage, setCurrentPage, pageSize, setPageSize, transferUnitOpen, setTransferUnitOpen, transferRangeFrom, setTransferRangeFrom, transferRangeTo, setTransferRangeTo, transferRangeUnit, setTransferRangeUnit, transferRangeUnitOpen, setTransferRangeUnitOpen, fileInputRef, updateFileInputRef, transferUnitsFileRef, importResult, setImportResult, updateResult, setUpdateResult, handleLogout, reloadWeaponOptions, createWeapon, deleteWeapon, loadSpecializationOptions, createSpecialization, deleteSpecialization, loadTransferUnitOptions, createTransferUnit, deleteTransferUnit, downloadTemplate, handleExcelUpload, downloadErrors, downloadUpdateTemplate, handleExcelUpdate, handleSubmit, openEdit, saveEdit, phaseSoldiers, filtered, stats, getUnitName, exportFilteredSoldiers, handleBulkTransferByRange, bulkFiltered, attendanceStats, navItems, BATCHES, newBatch, setNewBatch, newPhaseYear, setNewPhaseYear, endPhaseTarget, setEndPhaseTarget, newExpectedCount, setNewExpectedCount, currentPhase, InfoRow } = usePersonnelSharedState();

  return  (
    <>
          {/* ===== SETTINGS TAB ===== */}
          {activeTab === "settings" && (
            <SettingsPanel>
              <div className="max-w-3xl space-y-6">
              {/* Create new phase */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <Play className="w-5 h-5 text-primary" /> إنشاء مرحلة جديدة
                </h3>
                {activePhase && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 mb-4 flex items-center gap-2 text-sm text-destructive">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    يجب إنهاء المرحلة الحالية ({activePhase.name}) قبل إنشاء مرحلة جديدة
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">الدفعة</label>
                    <select value={newBatch} onChange={(e) => setNewBatch(e.target.value)} className={selectClass}>
                      {BATCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">السنة</label>
                    <Input value={newPhaseYear} onChange={(e) => setNewPhaseYear(e.target.value)} placeholder="2026" className="rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">مقرر الوصول</label>
                    <Input type="number" value={newExpectedCount} onChange={(e) => setNewExpectedCount(e.target.value)} placeholder="مثلاً 200" className="rounded-xl" />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={async () => {
                        const activeCount = phases.filter(p => p.status === "active").length;
                        if (activeCount >= 2) { toast({ title: "خطأ", description: "لا يمكن فتح أكثر من مرحلتين في نفس الوقت", variant: "destructive" }); return; }
                        const expected = parseInt(newExpectedCount) || 0;
                        const name = `${newBatch} - ${newPhaseYear}`;
                        const result = await addPhase(name, newPhaseYear, expected);
                        if (result.success) {
                          setNewExpectedCount("");
                          toast({ title: "تم", description: `تم إنشاء: ${name}` });
                        } else {
                          toast({ title: "خطأ", description: result.error || "حدث خطأ", variant: "destructive" });
                        }
                      }}
                      disabled={phases.filter(p => p.status === "active").length >= 2}
                      className="rounded-xl w-full"
                    >
                      إنشاء المرحلة
                    </Button>
                  </div>
                </div>
              </div>

              {/* Phases list */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4">المراحل</h3>
                {phases.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">لا توجد مراحل بعد. أنشئ مرحلة جديدة للبدء.</p>
                ) : (
                  <div className="space-y-3">
                    {[...phases].reverse().map((phase) => {
                      const phaseCount = soldiers.filter((s) => s.phaseId === phase.id).length;
                      return (
                        <div key={phase.id} className={`border rounded-xl p-4 flex items-center justify-between ${phase.status === "active" ? "border-primary/30 bg-primary/5" : "border-border bg-muted/30"}`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${phase.status === "active" ? "bg-green-500 animate-pulse" : "bg-muted-foreground/30"}`} />
                            <div>
                              <p className="font-medium text-foreground">{phase.name} <span className="text-muted-foreground">({phase.year})</span></p>
                              <p className="text-xs text-muted-foreground">
                                {phaseCount.arrivedCount} جندي {phase.expectedCount > 0 && `من ${phase.expectedCount} مقرر`} • أُنشئت {phase.createdAtAr}
                              </p>
                              {phase.endedAt && <p className="text-xs text-muted-foreground">انتهت {new Date(phase.endedAt).toLocaleDateString("ar-EG")}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {phase.status === "active" && (
                              <div className="flex items-center gap-1">
                                <label className="text-xs text-muted-foreground">مقرر:</label>
                                <Input
                                  type="number"
                                  defaultValue={phase.expectedCount || ""}
                                  placeholder="0"
                                  className="rounded-lg w-20 h-8 text-xs"
                                  onBlur={(e) => updatePhaseExpectedCount(phase.id, parseInt(e.target.value) || 0)}
                                />
                              </div>
                            )}
                            <Button variant="outline" size="sm" className="rounded-lg" onClick={() => { setSelectedPhaseId(phase.id); setActiveTab("soldiers"); onTabChange?.("soldiers"); }}>
                              عرض السجل
                            </Button>
                            {phase.status === "active" && (
                              <Button variant="destructive" size="sm" className="rounded-lg" onClick={() => setEndPhaseTarget(phase.id)}>
                                إنهاء المرحلة
                              </Button>
                            )}
                            {phase.status === "ended" && (
                              <span className="text-xs bg-muted px-3 py-1.5 rounded-lg text-muted-foreground flex items-center gap-1">
                                <Archive className="w-3 h-3" /> منتهية
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Weapons management */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4">إدارة الأسلحة</h3>
                <div className="flex gap-3 mb-4">
                  <Input
                    id="new-weapon"
                    placeholder="اسم السلاح الجديد"
                    className="rounded-xl flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (!val) return;
                        if (weaponNames.includes(val)) { toast({ title: "السلاح موجود بالفعل", variant: "destructive" }); return; }
                        createWeapon(val).then(() => {
                          (e.target as HTMLInputElement).value = "";
                          toast({ title: "تم إضافة السلاح" });
                        }).catch((error) => {
                          toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر إضافة السلاح", variant: "destructive" });
                        });
                      }
                    }}
                  />
                  <Button className="rounded-xl" onClick={() => {
                    const input = document.getElementById("new-weapon") as HTMLInputElement;
                    const val = input?.value.trim();
                    if (!val) return;
                    if (weaponNames.includes(val)) { toast({ title: "السلاح موجود بالفعل", variant: "destructive" }); return; }
                    createWeapon(val).then(() => {
                      input.value = "";
                      toast({ title: "تم إضافة السلاح" });
                    }).catch((error) => {
                      toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر إضافة السلاح", variant: "destructive" });
                    });
                  }}>إضافة</Button>
                </div>
                {weaponOptions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">لا توجد أسلحة مضافة بعد</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {weaponOptions.map((weapon) => (
                      <span key={weapon.id} className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground">
                        {weapon.name}
                        <button onClick={() => confirm({ description: `هل أنت متأكد من حذف السلاح "${weapon.name}"؟`, onConfirm: async () => { await deleteWeapon(weapon.id).then(() => toast({ title: "تم حذف السلاح" })).catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر حذف السلاح", variant: "destructive" })); } })} className="text-muted-foreground hover:text-destructive transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
              </div>
                )}
              </div>

              {/* Specializations management */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4">إدارة التخصصات</h3>
                <div className="flex gap-3 mb-4">
                  <Input
                    id="new-specialization"
                    placeholder="اسم التخصص"
                    className="rounded-xl flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (!val) return;
                        if (specializationOptions.some((sp) => sp.name === val)) { toast({ title: "التخصص موجود بالفعل", variant: "destructive" }); return; }
                        createSpecialization(val)
                          .then(() => {
                            (e.target as HTMLInputElement).value = "";
                            toast({ title: "تم إضافة التخصص" });
                          })
                          .catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر إضافة التخصص", variant: "destructive" }));
                      }
                    }}
                  />
                  <Button className="rounded-xl" onClick={() => {
                    const input = document.getElementById("new-specialization") as HTMLInputElement;
                    const val = input?.value.trim();
                    if (!val) return;
                    if (specializationOptions.some((sp) => sp.name === val)) { toast({ title: "التخصص موجود بالفعل", variant: "destructive" }); return; }
                    createSpecialization(val)
                      .then(() => {
                        input.value = "";
                        toast({ title: "تم إضافة التخصص" });
                      })
                      .catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر إضافة التخصص", variant: "destructive" }));
                  }}>إضافة</Button>
                </div>
                {specializationOptions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">لا توجد تخصصات مضافة بعد</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {specializationOptions.map((sp) => (
                      <span key={sp.id} className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground">
                        {sp.name}
                        <button onClick={() => confirm({ description: `هل أنت متأكد من حذف التخصص "${sp.name}"؟`, onConfirm: async () => { await deleteSpecialization(sp.id).then(() => toast({ title: "تم حذف التخصص" })).catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر حذف التخصص", variant: "destructive" })); } })} className="text-muted-foreground hover:text-destructive transition-colors">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Transfer units management */}
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4">إدارة وحدات الترحيل</h3>
                <div className="flex gap-3 mb-4">
                  <Input
                    id="new-transfer-unit"
                    placeholder="اسم وحدة الترحيل"
                    className="rounded-xl flex-1"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = (e.target as HTMLInputElement).value.trim();
                        if (!val) return;
                        if (transferUnitOptions.some((unit) => unit.name === val)) { toast({ title: "الوحدة موجودة بالفعل", variant: "destructive" }); return; }
                        createTransferUnit(val)
                          .then(() => {
                            (e.target as HTMLInputElement).value = "";
                            toast({ title: "تم إضافة وحدة الترحيل" });
                          })
                          .catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر إضافة وحدة الترحيل", variant: "destructive" }));
                      }
                    }}
                  />
                  <Button className="rounded-xl" onClick={() => {
                    const input = document.getElementById("new-transfer-unit") as HTMLInputElement;
                    const val = input?.value.trim();
                    if (!val) return;
                    if (transferUnitOptions.some((unit) => unit.name === val)) { toast({ title: "الوحدة موجودة بالفعل", variant: "destructive" }); return; }
                    createTransferUnit(val)
                      .then(() => {
                        input.value = "";
                        toast({ title: "تم إضافة وحدة الترحيل" });
                      })
                      .catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر إضافة وحدة الترحيل", variant: "destructive" }));
                  }}>إضافة</Button>
                  <Button variant="outline" className="rounded-xl" onClick={() => {
                    const wb = XLSX.utils.book_new();
                    const ws = XLSX.utils.aoa_to_sheet([["اسم وحدة الترحيل"]]);
                    ws["!cols"] = [{ wch: 30 }];
                    XLSX.utils.book_append_sheet(wb, ws, "وحدات الترحيل");
                    XLSX.writeFile(wb, "نموذج_وحدات_الترحيل.xlsx");
                  }}>
                    <Download className="w-4 h-4 ml-2" />تحميل نموذج
                  </Button>
                  <Button variant="outline" className="rounded-xl" onClick={() => transferUnitsFileRef.current?.click()}>
                    <Upload className="w-4 h-4 ml-2" />استيراد من Excel
                  </Button>
                  <input ref={transferUnitsFileRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                      try {
                        const wb = XLSX.read(evt.target?.result, { type: "binary" });
                        const ws = wb.Sheets[wb.SheetNames[0]];
                        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(ws, { defval: "" });
                        const existingNames = new Set(transferUnitOptions.map((unit) => unit.name));
                        const names = Array.from(new Set(rows.map((row) => {
                          const name = (row["اسم وحدة الترحيل"] || row["الاسم"] || Object.values(row)[0] || "").toString().trim();
                          return name;
                        }).filter(Boolean)));

                        if (names.length === 0) {
                          toast({ title: "خطأ", description: "لا توجد وحدات ترحيل صالحة في الملف", variant: "destructive" });
                          return;
                        }

                        const skipped = names.filter((name) => existingNames.has(name)).length;

                        personnelSettingsService.bulkCreateTransferUnits(names).then(async (created) => {
                          await loadTransferUnitOptions();
                          toast({ title: "تم الاستيراد", description: `تم إضافة ${created.length} وحدة${skipped > 0 ? ` (${skipped} موجودة مسبقاً)` : ""}` });
                        }).catch((error) => {
                          toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر استيراد وحدات الترحيل", variant: "destructive" });
                        });
                      } catch {
                        toast({ title: "خطأ", description: "تعذر قراءة الملف", variant: "destructive" });
                      }
                    };
                    reader.readAsBinaryString(file);
                    e.target.value = "";
                  }} />
                </div>
                {transferUnitOptions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">لا توجد وحدات ترحيل مضافة بعد</p>
                ) : (
                  <details className="group">
                    <summary className="cursor-pointer list-none flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors py-2">
                      <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                      <span>عرض وحدات الترحيل ({transferUnitOptions.length} وحدة)</span>
                    </summary>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {transferUnitOptions.map((unit) => (
                        <span key={unit.id} className="inline-flex items-center gap-1.5 bg-muted/50 border border-border rounded-lg px-3 py-1.5 text-sm text-foreground">
                          {unit.name}
                          <button onClick={() => confirm({ description: `هل أنت متأكد من حذف وحدة الترحيل "${unit.name}"؟`, onConfirm: async () => { await deleteTransferUnit(unit.id).then(() => toast({ title: "تم حذف وحدة الترحيل" })).catch((error) => toast({ title: "خطأ", description: error instanceof Error ? error.message : "تعذر حذف وحدة الترحيل", variant: "destructive" })); } })} className="text-muted-foreground hover:text-destructive transition-colors">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </div>
          </SettingsPanel>
          )}
      {/* ===== END PHASE CONFIRMATION ===== */}
      <AlertDialog open={!!endPhaseTarget} onOpenChange={() => setEndPhaseTarget(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>إنهاء المرحلة</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من إنهاء هذه المرحلة؟ بعد الإنهاء لن تتمكن من تعديل أو حذف الجنود المسجلين فيها.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2">
            <AlertDialogAction onClick={() => { if (endPhaseTarget) { endPhase(endPhaseTarget); toast({ title: "تم إنهاء المرحلة" }); setEndPhaseTarget(null); } }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              إنهاء المرحلة
            </AlertDialogAction>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PersonnelSettingsTab;
