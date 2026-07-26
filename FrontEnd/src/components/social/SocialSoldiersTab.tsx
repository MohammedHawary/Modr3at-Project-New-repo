import { Eye, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import TablePagination from "@/components/TablePagination";
import type { SocialRecord, SocialStatusType } from "@/contexts/SocialContext";
import { selectClass } from "./social.shared";

type SocialSoldiersTabProps = {
  search: string;
  setSearch: (value: string) => void;
  filterStatus: string;
  setFilterStatus: (value: string) => void;
  filterReligion: string;
  setFilterReligion: (value: string) => void;
  filterGov: string;
  setFilterGov: (value: string) => void;
  page: number;
  pageSize: number;
  setPage: (value: number) => void;
  setPageSize: (value: number) => void;
  statusTypes: SocialStatusType[];
  govList: string[];
  records: SocialRecord[];
  totalItems?: number;
  unitName: (id: string) => string;
  typeName: (id: string) => string;
  openAddRecordDialog: () => void;
  openSoldierInfo: (recordId: string) => void;
  deleteRecord: (id: string) => Promise<void> | void;
  confirm: (options: { description: string; onConfirm: () => void }) => void;
};

const SocialSoldiersTab = ({
  search,
  setSearch,
  filterStatus,
  setFilterStatus,
  filterReligion,
  setFilterReligion,
  filterGov,
  setFilterGov,
  page,
  pageSize,
  setPage,
  setPageSize,
  statusTypes,
  govList,
  records,
  totalItems,
  unitName,
  typeName,
  openAddRecordDialog,
  openSoldierInfo,
  deleteRecord,
  confirm,
}: SocialSoldiersTabProps) => {
  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="grid grid-cols-2 md:grid-cols-8 gap-2">
          <div className="relative col-span-2">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="بحث بالاسم أو الرقم العسكري..."
              className="pr-9"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">الحالات</option>
            {statusTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            value={filterReligion}
            onChange={(e) => {
              setFilterReligion(e.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">الديانة</option>
            <option value="مسلم">مسلم</option>
            <option value="مسيحى">مسيحى</option>
          </select>
          <select
            value={filterGov}
            onChange={(e) => {
              setFilterGov(e.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">المحافظات</option>
            {govList.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <Button onClick={openAddRecordDialog} className="h-10 md:col-start-8">
            <Plus className="w-4 h-4 ml-2" />
            إضافة سجل جديد
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/30">
            <tr>
              <th className="text-right p-3 font-medium text-muted-foreground">
                الاسم
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                الرقم العسكري
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                الوحدة
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                الديانة
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                المحافظة
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                الموقف الاجتماعية
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                ملاحظات
              </th>
              <th className="text-right p-3 font-medium text-muted-foreground">
                إجراءات
              </th>
            </tr>
          </thead>
          <tbody>
            {records.map((rec) => {
              const soldier = rec.soldier;
              return (
                <tr
                  key={rec.id}
                  className="border-b border-border/50 hover:bg-muted/20"
                >
                  <td className="p-3 font-medium">
                    {soldier?.name || `جندي رقم ${rec.soldierId}`}
                  </td>
                  <td className="p-3">{soldier?.militaryNumber || "—"}</td>
                  <td className="p-3">
                    {soldier?.unit?.name || unitName(soldier?.unitId || "")}
                  </td>
                  <td className="p-3">{soldier?.religion || "—"}</td>
                  <td className="p-3">{soldier?.governorate || "—"}</td>
                  <td className="p-3">
                    <span className="text-xs px-2 py-1 rounded-lg bg-primary/15 text-primary">
                      {typeName(rec.statusTypeId)}
                    </span>
                  </td>
                  <td className="p-3 max-w-xs truncate" title={rec?.notes}>
                    {rec?.notes || "—"}
                  </td>
                  <td className="p-3 flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openSoldierInfo(rec.id)}
                      title="عرض بيانات الجندي"
                    >
                      <Eye className="w-4 h-4 text-primary" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        confirm({
                          description: "حذف الموقف الاجتماعية لهذا الجندي؟",
                          onConfirm: () => deleteRecord(rec.id),
                        })
                      }
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              );
            })}
            {records.length === 0 && (
              <tr>
                <td colSpan={8} className="p-8 text-center text-muted-foreground">
                  لا يوجد جنود
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <TablePagination
          currentPage={page}
          pageSize={pageSize}
          totalItems={totalItems ?? records.length}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
};

export default SocialSoldiersTab;
