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
import { selectClass, RELIGIONS, MARITAL, QUALIFICATIONS } from "./personnel.utils";

const RegisterTab = () => {
  const activeTab = "register";
  const { navigate, logout, soldiers, addSoldier, updateSoldier, deleteSoldier, bulkUpdateSoldiers, reloadSoldiers, attendanceTypes, addAttendanceType, updateAttendanceType, deleteAttendanceType, units, phases, activePhase, addPhase, updatePhaseExpectedCount, endPhase, selectedPhaseId, setSelectedPhaseId, isViewingArchived, toast, confirm, setActiveTab, bulkUnitFilter, setBulkUnitFilter, bulkGovFilter, setBulkGovFilter, bulkSearch, setBulkSearch, bulkSelectedIds, setBulkSelectedIds, bulkAttendance, setBulkAttendance, bulkSecondaryAttendance, setBulkSecondaryAttendance, showAddAttType, setShowAddAttType, attTypeForm, setAttTypeForm, editAttType, setEditAttType, emptyForm, form, setForm, weaponOptions, setWeaponOptions, specializationOptions, setSpecializationOptions, transferUnitOptions, setTransferUnitOptions, weaponNames, specializationNames, transferUnitNames, editSoldier, setEditSoldier, editForm, setEditForm, viewSoldier, setViewSoldier, deleteTarget, setDeleteTarget, filters, setFilters, currentPage, setCurrentPage, pageSize, setPageSize, transferUnitOpen, setTransferUnitOpen, transferRangeFrom, setTransferRangeFrom, transferRangeTo, setTransferRangeTo, transferRangeUnit, setTransferRangeUnit, transferRangeUnitOpen, setTransferRangeUnitOpen, fileInputRef, updateFileInputRef, transferUnitsFileRef, importResult, setImportResult, updateResult, setUpdateResult, handleLogout, reloadWeaponOptions, createWeapon, deleteWeapon, loadSpecializationOptions, createSpecialization, deleteSpecialization, loadTransferUnitOptions, createTransferUnit, deleteTransferUnit, downloadTemplate, handleExcelUpload, downloadErrors, downloadUpdateTemplate, handleExcelUpdate, handleSubmit, openEdit, saveEdit, phaseSoldiers, filtered, stats, getUnitName, exportFilteredSoldiers, handleBulkTransferByRange, bulkFiltered, attendanceStats, navItems, BATCHES, newBatch, setNewBatch, newPhaseYear, setNewPhaseYear, endPhaseTarget, setEndPhaseTarget, newExpectedCount, setNewExpectedCount, currentPhase, InfoRow } = usePersonnelSharedState();

  return (
    <>
          {/* ===== REGISTER ===== */}
          {activeTab === "register" && (
            <div className="max-w-3xl">
              {isViewingArchived ? (
                <div className="bg-card border border-destructive/30 rounded-2xl p-8 text-center space-y-3">
                  <Archive className="w-12 h-12 mx-auto text-destructive/50" />
                  <h3 className="font-heading text-lg font-bold text-foreground">المرحلة منتهية</h3>
                  <p className="text-muted-foreground">لا يمكن تسجيل جنود جدد في مرحلة منتهية. اختر مرحلة نشطة أو تواصل مع الأدمن لإعادة فتح المرحلة.</p>
                </div>
              ) : (
              <><div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-6">بيانات الجندي الجديد</h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">الاسم الكامل *</label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="أدخل الاسم الكامل" className="rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">الرقم العسكري *</label>
                    <Input value={form.militaryNumber} onChange={(e) => setForm({ ...form, militaryNumber: e.target.value })} placeholder="أدخل الرقم العسكري" className="rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">رقم السجل *</label>
                    <Input value={form.registryNumber} onChange={(e) => setForm({ ...form, registryNumber: e.target.value })} placeholder="أدخل رقم السجل" className="rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">الوحدة *</label>
                    <select value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} className={selectClass}>
                      <option value="">اختر الوحدة</option>
                      {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">السلاح *</label>
                    <select value={form.weapon} onChange={(e) => setForm({ ...form, weapon: e.target.value })} className={selectClass}>
                      <option value="">اختر السلاح</option>
                      {weaponOptions.map((weapon) => <option key={weapon.id} value={weapon.id}>{weapon.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">التخصص</label>
                    <select value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className={selectClass}>
                      <option value="">اختر التخصص</option>
                      {specializationOptions.map((sp) => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">الديانة *</label>
                    <select value={form.religion} onChange={(e) => setForm({ ...form, religion: e.target.value as Soldier["religion"] })} className={selectClass}>
                      {RELIGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">المحافظة *</label>
                    <select value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value })} className={selectClass}>
                      <option value="">اختر المحافظة</option>
                      {EGYPTIAN_GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">الحالة الاجتماعية *</label>
                    <select value={form.maritalStatus} onChange={(e) => setForm({ ...form, maritalStatus: e.target.value as Soldier["maritalStatus"] })} className={selectClass}>
                      {MARITAL.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground/80 mb-1.5">المؤهل *</label>
                    <select value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className={selectClass}>
                      <option value="">اختر المؤهل</option>
                      {QUALIFICATIONS.map((q) => <option key={q.value} value={q.value}>{q.label}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2 flex justify-end pt-2">
                    <Button type="submit" className="rounded-xl px-8">
                      <UserPlus className="w-4 h-4 ml-2" />تسجيل الجندي
                    </Button>
                  </div>
                </form>
              </div>

              {/* Excel Import Section */}
              <div className="bg-card border border-border rounded-2xl p-6 mt-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-primary" />
                  استيراد من ملف Excel
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  حمّل النموذج، املأ بيانات الجنود، ثم ارفع الملف لتسجيلهم دفعة واحدة.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" className="rounded-xl" onClick={downloadTemplate}>
                    <Download className="w-4 h-4 ml-2" />تحميل النموذج
                  </Button>
                  <Button className="rounded-xl" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="w-4 h-4 ml-2" />رفع ملف Excel
                  </Button>
                  <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleExcelUpload} />
                </div>

                {importResult && (
                  <div className="mt-5 space-y-3">
                    <div className="flex items-center gap-4 text-sm">
                      {importResult.added > 0 && (
                        <span className="text-primary font-medium">✅ تم تسجيل {importResult.added} جندي</span>
                      )}
                      {importResult.errors.length > 0 && (
                        <span className="text-destructive font-medium">❌ {importResult.errors.length} صف بهم أخطاء</span>
                      )}
                    </div>
                    {importResult.errors.length > 0 && (
                      <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-bold text-destructive flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4" /> الصفوف التي لم يتم تسجيلها
                          </h4>
                          <Button variant="outline" size="sm" className="rounded-lg text-xs" onClick={downloadErrors}>
                            <Download className="w-3 h-3 ml-1" />تحميل ملف الأخطاء
                          </Button>
                        </div>
                        <div className="max-h-48 overflow-y-auto space-y-2">
                          {importResult.errors.map((err, i) => (
                            <div key={i} className="text-xs bg-background rounded-lg p-2 flex items-start gap-2">
                              <span className="text-muted-foreground shrink-0">صف {err.row}:</span>
                              <span className="text-destructive">{err.reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <button onClick={() => setImportResult(null)} className="text-xs text-muted-foreground hover:underline">
                      إخفاء النتائج
                    </button>
                  </div>
                )}
              </div>

              {/* Excel Update Section */}
              <div className="bg-card border border-border rounded-2xl p-6 mt-6">
                <h3 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-primary" />
                  تحديث بيانات جماعي من Excel
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  حمّل نموذج التحديث (يحتوي بيانات الجنود الحاليين)، عدّل الحقول المطلوبة فقط واترك الباقي فارغاً، ثم ارفع الملف.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" className="rounded-xl" onClick={downloadUpdateTemplate}>
                    <Download className="w-4 h-4 ml-2" />تحميل نموذج التحديث
                  </Button>
                  <Button className="rounded-xl" onClick={() => updateFileInputRef.current?.click()}>
                    <Upload className="w-4 h-4 ml-2" />رفع ملف التحديث
                  </Button>
                  <input ref={updateFileInputRef} type="file" accept=".xlsx,.xls" className="hidden" onChange={handleExcelUpdate} />
                </div>

                {updateResult && (
                  <div className="mt-5 space-y-3">
                    <div className="flex items-center gap-4 text-sm">
                      {updateResult.updated > 0 && (
                        <span className="text-primary font-medium">✅ تم تحديث {updateResult.updated} جندي</span>
                      )}
                      {updateResult.errors.length > 0 && (
                        <span className="text-destructive font-medium">❌ {updateResult.errors.length} صف بهم أخطاء</span>
                      )}
                    </div>
                    {updateResult.errors.length > 0 && (
                      <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4">
                        <h4 className="text-sm font-bold text-destructive flex items-center gap-1 mb-3">
                          <AlertTriangle className="w-4 h-4" /> الصفوف التي لم يتم تحديثها
                        </h4>
                        <div className="max-h-48 overflow-y-auto space-y-2">
                          {updateResult.errors.map((err, i) => (
                            <div key={i} className="text-xs bg-background rounded-lg p-2 flex items-start gap-2">
                              <span className="text-muted-foreground shrink-0">صف {err.row} ({err.militaryNumber || "بدون رقم"}):</span>
                              <span className="text-destructive">{err.reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <button onClick={() => setUpdateResult(null)} className="text-xs text-muted-foreground hover:underline">
                      إخفاء النتائج
                    </button>
                  </div>
                )}
              </div>
              </>)}
            </div>
          )}
    </>
  );
};

export default RegisterTab;
