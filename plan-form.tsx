import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Paperclip, Save, Send, X } from "lucide-react";
import { toast } from "sonner";

import { Panel } from "@/components/semb/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { errMsg, LocalError } from "@/lib/format";
import { statusAfterSave, type PlanStatus } from "@/lib/plans";
import { ATTACHMENTS_BUCKET } from "@/lib/queries";

const MAX_FILE_BYTES = 20 * 1024 * 1024;

export type EditablePlan = {
  id: string;
  status: PlanStatus;
  school_id: string;
  class_name: string;
  lesson_date: string;
  title: string;
  objectives: string;
  materials: string;
  activities: string;
  attachment_path: string | null;
  attachment_name: string | null;
};

export function PlanForm({
  userId,
  schoolId,
  schoolName,
  plan,
  onDone,
  onCancel,
}: {
  userId: string;
  /** The school the plan belongs to: plans are always created inside a school. */
  schoolId: string;
  schoolName: string;
  plan?: EditablePlan;
  onDone: (id: string) => void;
  onCancel: () => void;
}) {
  const queryClient = useQueryClient();
  const [className, setClassName] = useState(plan?.class_name ?? "");
  const [lessonDate, setLessonDate] = useState(plan?.lesson_date ?? "");
  const [title, setTitle] = useState(plan?.title ?? "");
  const [objectives, setObjectives] = useState(plan?.objectives ?? "");
  const [materials, setMaterials] = useState(plan?.materials ?? "");
  const [activities, setActivities] = useState(plan?.activities ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);

  const currentAttachment = removeAttachment || file ? null : (plan?.attachment_name ?? null);

  const save = useMutation({
    mutationFn: async (send: boolean) => {
      if (!className.trim()) throw new LocalError("Informe a turma.");
      if (!lessonDate) throw new LocalError("Informe a data da aula.");
      if (!title.trim()) throw new LocalError("Informe o título.");
      if (send && (!objectives.trim() || !activities.trim())) {
        throw new LocalError("Preencha objetivos e atividades antes de enviar.");
      }
      if (file && file.size > MAX_FILE_BYTES) throw new LocalError("O anexo deve ter até 20 MB.");

      const oldPath = plan?.attachment_path ?? null;
      let attachmentPath = oldPath;
      let attachmentName = plan?.attachment_name ?? null;
      if (file) {
        const safeName = file.name.normalize("NFD").replace(/[^\w.-]+/g, "_").slice(-80);
        attachmentPath = `${userId}/${crypto.randomUUID()}/${safeName}`;
        attachmentName = file.name;
        const upload = await supabase.storage.from(ATTACHMENTS_BUCKET).upload(attachmentPath, file);
        if (upload.error) throw new LocalError("Não foi possível enviar o anexo. Tente novamente.");
      } else if (removeAttachment) {
        attachmentPath = null;
        attachmentName = null;
      }

      const values = {
        school_id: schoolId,
        class_name: className.trim(),
        lesson_date: lessonDate,
        title: title.trim(),
        objectives: objectives.trim(),
        materials: materials.trim(),
        activities: activities.trim(),
        attachment_path: attachmentPath,
        attachment_name: attachmentName,
        status: statusAfterSave(plan?.status, send),
      };

      const result = plan
        ? await supabase.from("lesson_plans").update(values).eq("id", plan.id).select("id").single()
        : await supabase
            .from("lesson_plans")
            .insert({ ...values, instructor_id: userId })
            .select("id")
            .single();
      if (result.error) throw result.error;

      if (oldPath && oldPath !== attachmentPath) {
        await supabase.storage.from(ATTACHMENTS_BUCKET).remove([oldPath]);
      }
      return { id: result.data.id, send };
    },
    onSuccess: async ({ id, send }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["plans"] }),
        queryClient.invalidateQueries({ queryKey: ["plan", id] }),
        queryClient.invalidateQueries({ queryKey: ["plan-comments", id] }),
      ]);
      toast.success(send ? "Planejamento enviado para revisão." : "Planejamento salvo.");
      onDone(id);
    },
    onError: (error) => toast.error(errMsg(error, "Não foi possível salvar o planejamento.")),
  });

  return (
    <Panel>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(true);
        }}
      >
        <p className="text-sm text-muted-foreground">
          Escola: <strong className="text-foreground">{schoolName}</strong>
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="plan-class">Turma</Label>
            <Input
              id="plan-class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Ex.: 5º ano B"
              maxLength={80}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="plan-date">Data da aula</Label>
            <Input
              id="plan-date"
              type="date"
              value={lessonDate}
              onChange={(e) => setLessonDate(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="plan-title">Título</Label>
            <Input
              id="plan-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Montando o primeiro robô seguidor de linha"
              maxLength={160}
            />
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="plan-objectives">Objetivos</Label>
          <Textarea
            id="plan-objectives"
            rows={3}
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="plan-materials">Materiais</Label>
          <Textarea
            id="plan-materials"
            rows={3}
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="plan-activities">Atividades</Label>
          <Textarea
            id="plan-activities"
            rows={5}
            value={activities}
            onChange={(e) => setActivities(e.target.value)}
          />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="plan-file">Anexo (opcional)</Label>
          {currentAttachment ? (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border bg-muted/50 px-3 py-2 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <Paperclip className="size-4 shrink-0" />
                <span className="truncate">{currentAttachment}</span>
              </span>
              <Button type="button" variant="ghost" size="sm" onClick={() => setRemoveAttachment(true)}>
                <X /> Remover
              </Button>
            </div>
          ) : null}
          <Input
            id="plan-file"
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <p className="text-xs text-muted-foreground">Até 20 MB.</p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={save.isPending}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => save.mutate(false)}
            disabled={save.isPending}
          >
            <Save /> {plan?.status === "ajustes_solicitados" ? "Salvar sem enviar" : "Salvar rascunho"}
          </Button>
          <Button type="submit" disabled={save.isPending}>
            <Send /> {plan?.status === "ajustes_solicitados" ? "Reenviar para revisão" : "Enviar para revisão"}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
