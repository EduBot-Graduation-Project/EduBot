import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn.util';

interface PageHeaderProps {
    title: string;
    description?: string;
    badge?: ReactNode;
    action?: ReactNode;
    className?: string;
}

export function PageHeader({
    title,
    description,
    badge,
    action,
    className,
}: PageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
                className
            )}
        >
            <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        {title}
                    </h1>
                    {badge}
                </div>
                {description && (
                    <p className="text-sm text-muted-foreground sm:text-base">
                        {description}
                    </p>
                )}
            </div>

            {action && (
                <div className="flex shrink-0 items-center gap-2">{action}</div>
            )}
        </div>
    );
}