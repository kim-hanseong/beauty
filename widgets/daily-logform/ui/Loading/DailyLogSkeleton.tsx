import { MealSkeletonCard } from "../meal/MealLogSkeleton";
import { NoteAndTagSkeleton } from "../note/NoteAndTagSkeleton";
import { PhotoUploadSkeleton } from "../photo/PhotoUploadSkeleton";
import { ScoreGaugeSkeleton } from "../condition/ScoreGaugeSkeleton";
import { SleepSkeletonCard } from "../sleep/SleepSkeleton";
import { StressSkeletonCard } from "../stress/StressSkeletonCard";
import { RoutineSkeleton } from "../wash/RoutineSkeleton";

export function DailyLogSkeleton() {
  return (
    <div className="space-y-3">
      <SleepSkeletonCard />
      <StressSkeletonCard />
      <RoutineSkeleton />
      <MealSkeletonCard />
      <PhotoUploadSkeleton />
      <NoteAndTagSkeleton />
      <ScoreGaugeSkeleton />
    </div>
  );
}
