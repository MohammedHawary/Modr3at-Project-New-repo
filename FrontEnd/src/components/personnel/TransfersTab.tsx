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

const TransfersTab = () => {
  const activeTab = "transfers";
  const { navigate, logout, soldiers, addSoldier, updateSoldier, deleteSoldier, bulkUpdateSoldiers, reloadSoldiers, attendanceTypes, addAttendanceType, updateAttendanceType, deleteAttendanceType, units, phases, activePhase, addPhase, updatePhaseExpectedCount, endPhase, selectedPhaseId, setSelectedPhaseId, isViewingArchived, toast, confirm, setActiveTab, bulkUnitFilter, setBulkUnitFilter, bulkGovFilter, setBulkGovFilter, bulkSearch, setBulkSearch, bulkSelectedIds, setBulkSelectedIds, bulkAttendance, setBulkAttendance, bulkSecondaryAttendance, setBulkSecondaryAttendance, showAddAttType, setShowAddAttType, attTypeForm, setAttTypeForm, editAttType, setEditAttType, emptyForm, form, setForm, weaponOptions, setWeaponOptions, specializationOptions, setSpecializationOptions, transferUnitOptions, setTransferUnitOptions, weaponNames, specializationNames, transferUnitNames, editSoldier, setEditSoldier, editForm, setEditForm, viewSoldier, setViewSoldier, deleteTarget, setDeleteTarget, filters, setFilters, currentPage, setCurrentPage, pageSize, setPageSize, transferUnitOpen, setTransferUnitOpen, transferRangeFrom, setTransferRangeFrom, transferRangeTo, setTransferRangeTo, transferRangeUnit, setTransferRangeUnit, transferRangeUnitOpen, setTransferRangeUnitOpen, fileInputRef, updateFileInputRef, transferUnitsFileRef, importResult, setImportResult, updateResult, setUpdateResult, handleLogout, reloadWeaponOptions, createWeapon, deleteWeapon, loadSpecializationOptions, createSpecialization, deleteSpecialization, loadTransferUnitOptions, createTransferUnit, deleteTransferUnit, downloadTemplate, handleExcelUpload, downloadErrors, downloadUpdateTemplate, handleExcelUpdate, handleSubmit, openEdit, saveEdit, phaseSoldiers, filtered, stats, getUnitName, exportFilteredSoldiers, handleBulkTransferByRange, bulkFiltered, attendanceStats, navItems, BATCHES, newBatch, setNewBatch, newPhaseYear, setNewPhaseYear, endPhaseTarget, setEndPhaseTarget, newExpectedCount, setNewExpectedCount, currentPhase, InfoRow } = usePersonnelSharedState();

  return (
    <>
          {/* ===== TRANSFERS TAB ===== */}
          {activeTab === "transfers" && (
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="font-heading text-base font-bold text-foreground mb-4 flex items-center gap-2">
                  <Archive className="w-4 h-4" /> ترحيل بنطاق أرقام السجل
                </h3>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">من سجل</label>
                    <Input value={transferRangeFrom} onChange={(e) => setTransferRangeFrom(e.target.value)} placeholder="مثال: 1" className="rounded-xl w-32" type="number" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">إلى سجل</label>
                    <Input value={transferRangeTo} onChange={(e) => setTransferRangeTo(e.target.value)} placeholder="مثال: 50" className="rounded-xl w-32" type="number" />
                  </div>
                  <div className="flex flex-col gap-1 min-w-[200px]">
                    <label className="text-xs text-muted-foreground">وحدة الترحيل</label>
                    <Popover open={transferRangeUnitOpen} onOpenChange={setTransferRangeUnitOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" className={`${selectClass} justify-between overflow-hidden ${!transferRangeUnit ? "text-muted-foreground" : ""}`}>
                          <span className="truncate">{transferRangeUnit || "اختر وحدة الترحيل"}</span>
                          <ChevronsUpDown className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[250px] p-0" align="start">
                        <Command>
                          <CommandInput placeholder="بحث عن وحدة..." className="text-right" dir="rtl" />
                          <CommandList>
                            <CommandEmpty>لا توجد نتائج</CommandEmpty>
                            <CommandGroup>
                              {transferUnitNames.map((t) => (
                                <CommandItem key={t} value={t} onSelect={() => { setTransferRangeUnit(t); setTransferRangeUnitOpen(false); }}>
                                  <Check className={`ml-2 h-4 w-4 ${transferRangeUnit === t ? "opacity-100" : "opacity-0"}`} />
                                  {t}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Button onClick={handleBulkTransferByRange} className="rounded-xl">
                    <Archive className="w-4 h-4 ml-1" /> ترحيل
                  </Button>
                  {transferRangeFrom && transferRangeTo && (() => {
                    const fromNum = parseInt(transferRangeFrom);
                    const toNum = parseInt(transferRangeTo);
                    if (!isNaN(fromNum) && !isNaN(toNum) && fromNum <= toNum) {
                      const count = phaseSoldiers.filter((s) => {
                        const regNum = parseInt(s.registryNumber);
                        return !isNaN(regNum) && regNum >= fromNum && regNum <= toNum;
                      }).length;
                      return <span className="text-sm text-muted-foreground self-center">({count} جندي في النطاق)</span>;
                    }
                    return null;
                  })()}
                </div>
              </div>

              {/* Transferred soldiers list */}
              {(() => {
                const transferred = phaseSoldiers.filter(s => s.transferUnit);
                const byUnit: Record<string, typeof transferred> = {};
                transferred.forEach(s => {
                  const key = s.transferUnit || "غير محدد";
                  if (!byUnit[key]) byUnit[key] = [];
                  byUnit[key].push(s);
                });
                return transferred.length > 0 ? (
                  <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                      <h3 className="font-heading text-lg font-bold text-foreground">الجنود المرحّلون</h3>
                      <span className="text-sm text-muted-foreground">{transferred.length} جندي</span>
                    </div>
                    <div className="divide-y divide-border">
                      {Object.entries(byUnit).map(([unit, sols]) => (
                          <details key={unit} className="group">
                            <summary className="px-6 py-4 cursor-pointer list-none flex items-center justify-between hover:bg-muted/30 transition-colors">
                              <div className="flex items-center gap-2">
                                <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-open:rotate-180" />
                                <h4 className="font-bold text-foreground">{unit}</h4>
                              </div>
                              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-lg">{sols.length} جندي</span>
                            </summary>
                            <div className="px-6 pb-4 overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="bg-muted/30 border-b border-border">
                                    <th className="text-right py-2 px-3 text-muted-foreground font-medium">الاسم</th>
                                    <th className="text-right py-2 px-3 text-muted-foreground font-medium">الرقم العسكري</th>
                                    <th className="text-right py-2 px-3 text-muted-foreground font-medium">رقم السجل</th>
                                    <th className="text-right py-2 px-3 text-muted-foreground font-medium">تاريخ الترحيل</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {sols.map(s => (
                                    <tr key={s.id} className="border-b border-border last:border-0">
                                      <td className="py-2 px-3">{s.name}</td>
                                      <td className="py-2 px-3">{s.militaryNumber}</td>
                                      <td className="py-2 px-3">{s.registryNumber}</td>
                                      <td className="py-2 px-3">{s.transferDate || "-"}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </details>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-card border border-border rounded-2xl p-12 text-center text-muted-foreground">
                    <Archive className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>لا يوجد جنود مرحّلون حالياً</p>
                  </div>
                );
              })()}
            </div>
          )}
    </>
  );
};

export default TransfersTab;
