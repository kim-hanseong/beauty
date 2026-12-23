import { UseFormReturn } from "react-hook-form";
import { SkinRecordData } from "@/entities/skin-record/model";
import { ImportSelectionResult } from "@/test";
import { toast } from "sonner";
const FORM_UPDATE_OPTS = { shouldDirty: true, shouldValidate: true };

export function applyPreviousRecord(
  methods: UseFormReturn<SkinRecordData>,
  result: ImportSelectionResult,
) {
  if (result.includeRoutine && result.routine) {
    methods.setValue("routineAm", result.routine.am, FORM_UPDATE_OPTS);
    methods.setValue("routinePm", result.routine.pm, FORM_UPDATE_OPTS);
  }

  if (result.includeMeals && result.meals) {
    const [breakfast, lunch, dinner, snack] = result.meals;
    const mealEntries: Array<
      ["breakfast" | "lunch" | "dinner" | "snack", string | undefined]
    > = [
      ["breakfast", breakfast],
      ["lunch", lunch],
      ["dinner", dinner],
      ["snack", snack],
    ];

    for (const [fieldName, value] of mealEntries) {
      if (!methods.getValues(fieldName) && value) {
        methods.setValue(fieldName, value, FORM_UPDATE_OPTS);
      }
    }
  }

  toast.success("기록을 불러오는데 성공했습니다. ✨");
}
