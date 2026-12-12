import { BookOpen, Clock, Layers, Play, Radio, School } from "lucide-react";
import { useNavigate } from "react-router";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import type { ActiveSession } from "../types/session.types";
import { SESSION_STATE_META } from "./session.constants";

interface ActiveSessionCardProps {
  session: ActiveSession;
}

export function ActiveSessionCard({ session }: ActiveSessionCardProps) {
  const navigate = useNavigate();
  const stateMeta = SESSION_STATE_META[session.sessionStateEnum];
  const isPreparing = session.sessionStateEnum === "Preparing";
  const isReady = session.sessionStateEnum === "Ready";

  const handleOpenSession = () => {
    navigate(`/operator/sessions/${session.sessionId}`);
  };

  return (
    <Card className="group flex flex-col justify-between">
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <School className="size-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Classroom
              </p>
              <CardTitle className="text-base font-semibold tracking-tight">
                {session.classroomName}
              </CardTitle>
            </div>
          </div>

          <Badge variant={stateMeta.badgeVariant} className="gap-1.5">
            <span
              className={`size-1.5 rounded-full ${stateMeta.dotClassName}`}
            />
            {stateMeta.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2 rounded-lg bg-muted/40 p-3.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <BookOpen className="size-4 shrink-0 text-primary" />
            <span className="truncate">{session.lessonTitle}</span>
          </div>
          <CardDescription className="text-xs leading-relaxed">
            {stateMeta.description}
          </CardDescription>
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t pt-3.5">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Layers className="size-3.5" />
          <span>
            Chunk{" "}
            <strong className="font-semibold text-foreground">
              #{session.currentChunkOrder}
            </strong>
          </span>
        </div>

        <Button
          size="sm"
          variant={isPreparing ? "secondary" : "default"}
          disabled={isPreparing}
          onClick={handleOpenSession}
          className="gap-1.5"
        >
          {isPreparing ? (
            <>
              <Clock className="size-3.5 animate-spin" />
              Processing...
            </>
          ) : isReady ? (
            <>
              <Play className="size-3.5" />
              Start Session
            </>
          ) : (
            <>
              <Radio className="size-3.5" />
              Open Session
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
