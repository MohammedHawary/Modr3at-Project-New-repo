import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth, changePasswordSchema } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff, KeyRound, CheckCircle2 } from "lucide-react";

type FormValues = z.infer<typeof changePasswordSchema>;

export const ChangePasswordForm = () => {
  const { changePassword, currentMilitaryId } = useAuth();
  const { toast } = useToast();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: FormValues) => {
    const ok = await changePassword(data.currentPassword, data.newPassword);
    if (!ok) {
      toast({ title: "كلمة السر الحالية غير صحيحة", variant: "destructive" });
      return;
    }
    toast({ title: "تم تغيير كلمة السر بنجاح" });
    setSuccess(true);
    reset();
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 max-w-md space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-primary/10">
          <KeyRound className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-heading text-base font-bold text-foreground">تغيير كلمة السر</h3>
          <p className="text-xs text-muted-foreground">يُنصح بتغييرها بانتظام للحفاظ على الأمان</p>
        </div>
      </div>

      {success && (
        <div className="flex items-center gap-2 bg-primary/10 text-primary rounded-xl px-4 py-3 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          تم تغيير كلمة السر بنجاح
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input
          type="text"
          name="username"
          value={currentMilitaryId || ""}
          autoComplete="username"
          readOnly
          hidden
        />
        {/* Current password */}
        <div className="space-y-1.5">
          <label className="text-sm text-muted-foreground">كلمة السر الحالية</label>
          <div className="relative">
            <Input
              {...register("currentPassword")}
              type={showCurrent ? "text" : "password"}
              placeholder="أدخل كلمة السر الحالية"
              className="pl-10"
              dir="ltr"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowCurrent(v => !v)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword.message}</p>}
        </div>

        {/* New password */}
        <div className="space-y-1.5">
          <label className="text-sm text-muted-foreground">كلمة السر الجديدة</label>
          <div className="relative">
            <Input
              {...register("newPassword")}
              type={showNew ? "text" : "password"}
              placeholder="6 أحرف على الأقل"
              className="pl-10"
              dir="ltr"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowNew(v => !v)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword.message}</p>}
        </div>

        {/* Confirm password */}
        <div className="space-y-1.5">
          <label className="text-sm text-muted-foreground">تأكيد كلمة السر الجديدة</label>
          <div className="relative">
            <Input
              {...register("confirmPassword")}
              type={showConfirm ? "text" : "password"}
              placeholder="أعد إدخال كلمة السر الجديدة"
              className="pl-10"
              dir="ltr"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(v => !v)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          تغيير كلمة السر
        </Button>
      </form>
    </div>
  );
};
